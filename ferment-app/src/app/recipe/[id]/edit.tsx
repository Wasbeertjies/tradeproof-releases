import { router, useLocalSearchParams } from 'expo-router';

import { RecipeForm } from '@/components/recipe-form';
import { Empty, Screen } from '@/components/ui';
import { useRecipes } from '@/lib/recipes';

export default function EditRecipeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getRecipe, updateRecipe } = useRecipes();
  const recipe = getRecipe(id);
  if (!recipe) {
    return (
      <Screen>
        <Empty icon="alert-circle-outline" title="Not found" body="This recipe isn't on this phone." />
      </Screen>
    );
  }
  const { id: _id, createdAt: _c, updatedAt: _u, ...input } = recipe;
  return (
    <Screen>
      <RecipeForm
        initial={input}
        onSubmit={(v) => {
          updateRecipe(recipe.id, v);
          router.back();
        }}
      />
    </Screen>
  );
}
