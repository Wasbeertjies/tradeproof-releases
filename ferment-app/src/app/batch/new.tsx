import { router } from 'expo-router';

import { BatchForm, emptyInput } from '@/components/batch-form';
import { Screen } from '@/components/ui';
import { nextRef } from '@/lib/kinds';
import { useStore } from '@/lib/store';

export default function NewBatchScreen() {
  const { batches, createBatch } = useStore();
  const existingRefs = batches.map((b) => b.ref);
  return (
    <Screen>
      <BatchForm
        initial={emptyInput()}
        submitLabel="Save ferment"
        refPreview={(kind) => nextRef(kind, existingRefs)}
        onSubmit={(input) => {
          const b = createBatch(input);
          router.replace(`/batch/${b.id}`);
        }}
      />
    </Screen>
  );
}
