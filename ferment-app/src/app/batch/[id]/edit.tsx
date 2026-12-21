import { router, useLocalSearchParams } from 'expo-router';

import { BatchForm } from '@/components/batch-form';
import { Empty, Screen } from '@/components/ui';
import { useStore } from '@/lib/store';

export default function EditBatchScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getBatch, updateBatch } = useStore();
  const batch = getBatch(id);
  if (!batch) {
    return (
      <Screen>
        <Empty icon="alert-circle-outline" title="Not found" body="This ferment isn't on this phone." />
      </Screen>
    );
  }
  const { name, kind, startDate, containers, ingredients, plannedDays, saltBaseLine, saltLine, notes } = batch;
  return (
    <Screen>
      <BatchForm
        initial={{ name, kind, startDate, containers, ingredients, plannedDays, saltBaseLine, saltLine, notes }}
        submitLabel="Save changes"
        onSubmit={(v) => {
          updateBatch(batch.id, v);
          router.back();
        }}
      />
    </Screen>
  );
}
