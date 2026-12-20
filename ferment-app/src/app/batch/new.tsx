import { router, useLocalSearchParams } from 'expo-router';

import { BatchForm, emptyInput } from '@/components/batch-form';
import { Screen } from '@/components/ui';
import { useStore } from '@/lib/store';

export default function NewBatchScreen() {
  const { type } = useLocalSearchParams<{ type?: string }>();
  const { createBatch } = useStore();
  return (
    <Screen>
      <BatchForm
        isNew
        initial={emptyInput(type)}
        submitLabel="Create batch"
        onSubmit={(input) => {
          const b = createBatch(input);
          router.replace(`/batch/${b.id}`);
        }}
      />
    </Screen>
  );
}
