import { router, useLocalSearchParams } from 'expo-router';

import { emptyRecipe, RecipeForm } from '@/components/recipe-form';
import { Screen } from '@/components/ui';
import { useRecipes } from '@/lib/recipes';
import { useStore } from '@/lib/store';

/** New recipe; with ?from=<batch id> it starts as a copy of that batch ("Save as recipe"). */
export default function NewRecipeScreen() {
  const { from } = useLocalSearchParams<{ from?: string }>();
  const { getBatch } = useStore();
  const { createRecipe } = useRecipes();
  const batch = from ? getBatch(from) : undefined;

  const initial = batch
    ? {
        ...emptyRecipe(),
        name: batch.name,
        kind: batch.kind,
        ingredients: batch.ingredients,
        plannedDays: batch.plannedDays,
        saltBaseLine: batch.saltBaseLine,
        saltLine: batch.saltLine,
        cureBaseLine: batch.cureBaseLine,
        cureLine: batch.cureLine,
        cureNitritePct: batch.cureNitritePct,
        cureNitratePct: batch.cureNitratePct,
        notes: batch.review.changeNextTime ? `Change next time (from ${batch.ref}): ${batch.review.changeNextTime}` : '',
        fromRef: batch.ref,
      }
    : emptyRecipe();

  return (
    <Screen>
      <RecipeForm
        initial={initial}
        onSubmit={(input) => {
          const r = createRecipe(input);
          router.replace(`/recipe/${r.id}`);
        }}
      />
    </Screen>
  );
}
