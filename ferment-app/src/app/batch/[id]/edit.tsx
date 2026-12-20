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
        <Empty icon="alert-circle-outline" title="Batch not found" body={`No batch with code ${id} on this phone.`} />
      </Screen>
    );
  }
  const { id: _id, log: _log, reminders: _r, createdAt: _c, updatedAt: _u, ...input } = batch;
  return (
    <Screen>
      <BatchForm
        initial={input}
        submitLabel="Save changes"
        onSubmit={(v) => {
          updateBatch(batch.id, v);
          router.back();
        }}
      />
    </Screen>
  );
}
