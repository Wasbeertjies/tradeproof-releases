import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { Button, Card, Screen, T } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { exportBackup, exportSpreadsheet, lastBackupDate, pickBackup } from '@/lib/backup';
import { daysBetween, formatDate, toDateString, today } from '@/lib/dates';
import { errorMessage, notify } from '@/lib/dialogs';
import { useRecipes } from '@/lib/recipes';
import { useStore, type RestoreResult } from '@/lib/store';

export default function BackupScreen() {
  const t = useTheme();
  const { batches, restore } = useStore();
  const { recipes, restoreRecipes } = useRecipes();
  const [lastBackup, setLastBackup] = useState<string | null>(null);

  const refreshLastBackup = useCallback(() => {
    lastBackupDate().then(setLastBackup);
  }, []);
  useFocusEffect(refreshLastBackup);

  const run = async (fn: () => Promise<void>) => {
    try {
      await fn();
    } catch (e) {
      notify('Backup', errorMessage(e));
    }
  };

  const backUp = () =>
    run(async () => {
      await exportBackup(batches, recipes);
      refreshLastBackup();
    });

  const restoreFromFile = () =>
    run(async () => {
      const backup = await pickBackup();
      if (!backup) return;
      const recipeCount = restoreRecipes(backup.recipes);
      notify('Restore finished', restoreSummary(restore(backup.batches), recipeCount));
    });

  const lastDay = lastBackup ? toDateString(new Date(lastBackup)) : null;
  const daysSince = lastDay ? daysBetween(lastDay, today()) : null;
  const overdue = daysSince === null || daysSince > 7;

  return (
    <Screen>
      <Card>
        <T variant="heading">Back up</T>
        <T color={overdue ? t.accent : t.textSecondary}>
          {lastDay ? `Last backup: ${formatDate(lastDay)} (${daysSince === 0 ? 'today' : `${daysSince} days ago`})` : 'Not backed up yet'}
        </T>
        <T muted>
          Everything lives only on this phone. Save a backup file somewhere safe, such as Google Drive or an email to
          yourself, so a lost or reset phone doesn’t lose your register.
        </T>
        <Button
          title={`Save backup (${batches.length} batch${batches.length === 1 ? '' : 'es'}, ${recipes.length} recipe${recipes.length === 1 ? '' : 's'})`}
          icon="cloud-upload-outline"
          disabled={batches.length + recipes.length === 0}
          onPress={backUp}
        />
        <T variant="small" muted>
          Photos are not included; they are too large for the file. Keep important photos in your gallery too.
        </T>
      </Card>

      <Card>
        <T variant="heading">Spreadsheet</T>
        <T muted>Your whole register, one row per batch, for Google Sheets or Excel.</T>
        <Button title="Export spreadsheet" icon="grid-outline" variant="secondary" disabled={batches.length === 0} onPress={() => run(() => exportSpreadsheet(batches))} />
      </Card>

      <Card>
        <T variant="heading">Restore</T>
        <T muted>
          Adds the batches from a backup file. Nothing on this phone is deleted; where a batch is in both, the newer
          version is kept.
        </T>
        <Button title="Restore from backup file" icon="cloud-download-outline" variant="secondary" onPress={restoreFromFile} />
      </Card>
    </Screen>
  );
}

function restoreSummary({ added, updated, clashes }: RestoreResult, recipes: number): string {
  const lines = [`Batches: ${added} added, ${updated} updated. Recipes: ${recipes} added or updated.`];
  if (added === 0 && updated === 0 && recipes === 0) lines[0] = 'Nothing new: this phone already has everything in that backup.';
  if (clashes.length) {
    lines.push(
      `Check these references, which now belong to two different batches: ${clashes.join(', ')}. Search for them in your list.`,
    );
  }
  return lines.join('\n\n');
}
