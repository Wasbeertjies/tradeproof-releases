import { router, useLocalSearchParams } from 'expo-router';

import { BatchForm, inputFrom } from '@/components/batch-form';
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
  return (
    <Screen>
      <BatchForm
        initial={inputFrom(batch)}
        submitLabel="Save changes"
        onSubmit={(v) => {
          updateBatch(batch.id, v);
          router.back();
        }}
      />
    </Screen>
  );
}
