import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { Button, Card, Screen, T } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { exportBackup, exportSpreadsheet, lastBackupDate, pickBackup } from '@/lib/backup';
import { daysBetween, formatDate, toDateString, today } from '@/lib/dates';
import { errorMessage, notify } from '@/lib/dialogs';
import { useChambers } from '@/lib/chambers';
import { useCultures } from '@/lib/cultures';
import { useRecipes } from '@/lib/recipes';
import { useStore, type RestoreResult } from '@/lib/store';

export default function BackupScreen() {
  const t = useTheme();
  const { batches, restore } = useStore();
  const recipes = useRecipes();
  const cultures = useCultures();
  const chambers = useChambers();
  const extras = recipes.items.length + cultures.items.length + chambers.items.length;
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
      await exportBackup({ batches, recipes: recipes.items, cultures: cultures.items, chambers: chambers.items });
      refreshLastBackup();
    });

  const restoreFromFile = () =>
    run(async () => {
      const backup = await pickBackup();
      if (!backup) return;
      const others = recipes.restore(backup.recipes) + cultures.restore(backup.cultures) + chambers.restore(backup.chambers);
      notify('Restore finished', restoreSummary(restore(backup.batches), others));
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
          title={`Save backup (${batches.length} batch${batches.length === 1 ? '' : 'es'} + ${extras} other)`}
          icon="cloud-upload-outline"
          disabled={batches.length + extras === 0}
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

/** `others`: recipes, cultures and chambers added or updated. */
function restoreSummary({ added, updated, clashes }: RestoreResult, others: number): string {
  const lines = [`Batches: ${added} added, ${updated} updated. Recipes, cultures and chambers: ${others} added or updated.`];
  if (added === 0 && updated === 0 && others === 0) lines[0] = 'Nothing new: this phone already has everything in that backup.';
  if (clashes.length) {
    lines.push(
      `Check these references, which now belong to two different batches: ${clashes.join(', ')}. Search for them in your list.`,
    );
  }
  return lines.join('\n\n');
}
