import { router } from 'expo-router';

import { BatchForm, emptyInput } from '@/components/batch-form';
import { Screen } from '@/components/ui';
import { useStore } from '@/lib/store';

export default function NewBatchScreen() {
  const { createBatch } = useStore();
  return (
    <Screen>
      <BatchForm
        initial={emptyInput()}
        submitLabel="Save ferment"
        onSubmit={(input) => {
          const b = createBatch(input);
          router.replace(`/batch/${b.id}`);
        }}
      />
    </Screen>
  );
}
