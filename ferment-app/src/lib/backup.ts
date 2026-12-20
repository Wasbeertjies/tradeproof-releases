import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import { today } from './dates';
import { isBatch } from './store';
import type { Batch } from './types';

type BackupFile = { app: 'ferment'; version: 1; exportedAt: string; batches: Batch[] };

/** Writes all batches to a JSON file and opens the share sheet. Photos are not included. */
export async function exportBackup(batches: Batch[]) {
  const payload: BackupFile = { app: 'ferment', version: 1, exportedAt: new Date().toISOString(), batches };
  const json = JSON.stringify(payload, null, 2);
  const name = `ferment-backup-${today()}.json`;

  if (Platform.OS === 'web') {
    const blob = new Blob([json], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    URL.revokeObjectURL(a.href);
    return;
  }
  const file = new File(Paths.cache, name);
  if (file.exists) file.delete();
  file.create();
  await file.write(json);
  await Sharing.shareAsync(file.uri, { mimeType: 'application/json', dialogTitle: 'Save ferment backup' });
}

/** Lets the user pick a backup file and returns its batches, or null if cancelled. */
export async function readBackup(): Promise<Batch[] | null> {
  const res = await DocumentPicker.getDocumentAsync({ type: ['application/json', 'text/*', '*/*'], copyToCacheDirectory: true });
  if (res.canceled || !res.assets[0]) return null;
  const asset = res.assets[0];
  const text = Platform.OS === 'web' && asset.file ? await asset.file.text() : await new File(asset.uri).text();
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('That file is not a valid backup (not JSON).');
  }
  const list = Array.isArray(parsed) ? parsed : (parsed as Partial<BackupFile>)?.batches;
  if (!Array.isArray(list)) throw new Error('That file does not contain any batches.');
  return list.filter(isBatch);
}
