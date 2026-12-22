import AsyncStorage from '@react-native-async-storage/async-storage';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import { daysBetween, today } from './dates';
import { SCORE_KEYS } from './kinds';
import { jarsLeft } from './jars';
import { estimatedAbv, phChange, weightLossPercent } from './readings';
import type { Batch, Chamber, Culture, Recipe } from './types';

const LAST_BACKUP_KEY = 'ferment.lastBackup';

/** Everything the app keeps, apart from photo files. */
export type Register = { batches: Batch[]; recipes: Recipe[]; cultures: Culture[]; chambers: Chamber[] };

/** Version 2 added recipes, version 3 cultures and chambers; older files still restore. */
type BackupFile = { app: 'ferment-keeper'; version: 1 | 2 | 3; exportedAt: string } & Partial<Register>;

// ---------- Exporting ----------

/** The full register as JSON. Photo files are not included, only their on-phone paths. */
export async function exportBackup(register: Register) {
  const backup: BackupFile = { app: 'ferment-keeper', version: 3, exportedAt: new Date().toISOString(), ...register };
  await shareText(`ferment-backup-${today()}.json`, JSON.stringify(backup, null, 2), 'application/json');
  await AsyncStorage.setItem(LAST_BACKUP_KEY, backup.exportedAt);
}

/** One row per batch, for Google Sheets or Excel. */
export async function exportSpreadsheet(batches: Batch[]) {
  const header = [
    'Reference', 'Name', 'Kind', 'Status', 'Started', 'Ended', 'Days', 'Jars',
    'Ingredients', 'Notes', 'Total cost (R)', 'Yield', 'Yield unit', 'Cost per unit (R)',
    ...SCORE_KEYS.map((k) => `${k} (1-10)`),
    'Make again', 'What worked', "What didn't work", 'Change next time', 'Photos',
    'Diary entries', 'Jars left', 'Readings', 'Weight loss %', 'First pH', 'Latest pH', 'Estimated ABV %',
  ];
  const rows = batches.map((b) => {
    const total = b.costs.reduce((sum, c) => sum + c.rand, 0);
    const loss = weightLossPercent(b.readings);
    const ph = phChange(b.readings);
    const abv = estimatedAbv(b.readings);
    return [
      b.ref, b.name, b.kind, b.status, b.startDate, b.endDate ?? '',
      daysBetween(b.startDate, b.endDate ?? today()), b.containers,
      b.ingredients, b.notes, total.toFixed(2), b.yieldAmount ?? '', b.yieldAmount ? (b.yieldUnit ?? 'kg') : '',
      b.yieldAmount ? (total / b.yieldAmount).toFixed(2) : '',
      ...SCORE_KEYS.map((k) => b.review.scores[k] ?? ''),
      b.review.makeAgain === undefined ? '' : b.review.makeAgain ? 'Yes' : 'No',
      b.review.worked, b.review.didNotWork, b.review.changeNextTime, b.photos.length,
      b.diary.length, jarsLeft(b), b.readings.length, loss === null ? '' : loss.toFixed(1), ph?.first ?? '', ph?.last ?? '', abv ? abv.abv.toFixed(1) : '',
    ];
  });
  // The byte-order mark makes Excel read accented characters correctly.
  const csv = '\uFEFF' + [header, ...rows].map((r) => r.map(csvCell).join(',')).join('\r\n');
  await shareText(`ferment-register-${today()}.csv`, csv, 'text/csv');
}

function csvCell(value: string | number): string {
  const s = String(value);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

async function shareText(fileName: string, content: string, mimeType: string) {
  if (Platform.OS === 'web') {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([content], { type: mimeType }));
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(a.href);
    return;
  }
  const file = new File(Paths.cache, fileName);
  if (file.exists) file.delete();
  file.create();
  await file.write(content);
  await Sharing.shareAsync(file.uri, { mimeType, dialogTitle: fileName });
}

export async function lastBackupDate(): Promise<string | null> {
  return AsyncStorage.getItem(LAST_BACKUP_KEY);
}

// ---------- Restoring ----------

/**
 * Lets the user pick a backup file and returns its records, or null if they
 * cancelled. Records are checked properly by the stores when restored.
 */
export async function pickBackup(): Promise<Record<keyof Register, unknown[]> | null> {
  const text = await pickTextFile();
  if (text === null) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('That file is not a Ferment Keeper backup.');
  }
  const file = parsed as Partial<BackupFile> | null;
  if (!Array.isArray(file?.batches)) throw new Error('That file is not a Ferment Keeper backup.');
  const list = (x: unknown) => (Array.isArray(x) ? x : []);
  return {
    batches: file.batches.map(dropMissingPhotos),
    recipes: list(file.recipes),
    cultures: list(file.cultures),
    chambers: list(file.chambers),
  };
}

async function pickTextFile(): Promise<string | null> {
  if (Platform.OS === 'web') {
    return new Promise((resolve) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'application/json,.json';
      input.onchange = () => (input.files?.[0] ? input.files[0].text().then(resolve) : resolve(null));
      input.click();
    });
  }
  const picked = await File.pickFileAsync({ mimeTypes: ['application/json', 'text/plain', '*/*'] });
  return picked.canceled ? null : picked.result.text();
}

/** Photo paths from another phone point nowhere here; keep only files that exist. */
function dropMissingPhotos(record: unknown): unknown {
  const photos = (record as { photos?: unknown })?.photos;
  if (Platform.OS === 'web' || !Array.isArray(photos)) return record;
  const existing = photos.filter((uri) => typeof uri === 'string' && new File(uri).exists);
  return { ...(record as object), photos: existing };
}
