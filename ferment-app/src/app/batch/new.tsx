import { router, useLocalSearchParams } from 'expo-router';

import { BatchForm, emptyInput, inputFrom } from '@/components/batch-form';
import { Screen } from '@/components/ui';
import { today } from '@/lib/dates';
import { nextRef } from '@/lib/kinds';
import { useRecipes } from '@/lib/recipes';
import { useStore } from '@/lib/store';

/**
 * New batch. With ?from=<batch id> it starts as a copy of that batch ("Make again");
 * with ?recipe=<recipe id> it starts from a recipe. Either way it starts today.
 */
export default function NewBatchScreen() {
  const { from, recipe } = useLocalSearchParams<{ from?: string; recipe?: string }>();
  const { batches, getBatch, createBatch } = useStore();
  const { getRecipe } = useRecipes();
  const source = (from && getBatch(from)) || (recipe && getRecipe(recipe)) || undefined;
  const existingRefs = batches.map((b) => b.ref);

  return (
    <Screen>
      <BatchForm
        initial={source ? { ...inputFrom(source), startDate: today(), notes: '' } : emptyInput()}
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
