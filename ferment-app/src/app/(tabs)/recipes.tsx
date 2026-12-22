import { router } from 'expo-router';

import { Button, Card, Empty, Screen, T } from '@/components/ui';
import { useRecipes } from '@/lib/recipes';

export default function RecipesScreen() {
  const { items: recipes, ready } = useRecipes();
  if (!ready) return <Screen>{null}</Screen>;

  return (
    <Screen>
      {recipes.length === 0 ? (
        <Empty
          icon="book-outline"
          title="No recipes yet"
          body="Save a batch that worked as a recipe (button at the bottom of the batch), or write one here. Start new batches from it in one tap."
        />
      ) : (
        recipes.map((r) => (
          <Card key={r.id} onPress={() => router.push(`/recipe/${r.id}`)}>
            <T variant="heading">{r.name}</T>
            <T muted>{[r.kind || 'Other', r.fromRef ? `from ${r.fromRef}` : ''].filter(Boolean).join(' · ')}</T>
          </Card>
        ))
      )}
      <Button title="New recipe" icon="add" onPress={() => router.push('/recipe/new')} />
    </Screen>
  );
}
