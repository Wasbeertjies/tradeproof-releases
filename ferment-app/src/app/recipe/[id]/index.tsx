import { Link, Stack, router, useLocalSearchParams } from 'expo-router';
import { Pressable, View } from 'react-native';

import { IngredientList } from '@/components/batch/timeline';
import { Button, Card, Empty, Icon, Screen, Section, T } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { confirmAction } from '@/lib/dialogs';
import { stageFor } from '@/lib/kinds';
import { useRecipes } from '@/lib/recipes';

export default function RecipeScreen() {
  const t = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getRecipe, deleteRecipe, ready } = useRecipes();
  const recipe = getRecipe(String(id));

  if (!ready) return <Screen>{null}</Screen>;
  if (!recipe) {
    return (
      <Screen>
        <Empty icon="help-circle-outline" title="Not found" body="This recipe isn't on this phone." />
      </Screen>
    );
  }

  const steps = recipe.method.split('\n').map((s) => s.trim()).filter(Boolean);

  const remove = async () => {
    if (!(await confirmAction(`Delete ${recipe.name}?`, 'Batches made from it are kept.', 'Delete', true))) return;
    deleteRecipe(recipe.id);
    router.back();
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Recipe',
          headerRight: () => (
            <Link href={`/recipe/${recipe.id}/edit`} asChild>
              <Pressable accessibilityLabel="Edit" style={{ paddingHorizontal: Spacing.sm }}>
                <Icon name="create-outline" size={24} color={t.tint} />
              </Pressable>
            </Link>
          ),
        }}
      />
      <Screen>
        <View style={{ gap: Spacing.xs }}>
          <T variant="title">{recipe.name}</T>
          <T muted>
            {[
              recipe.kind,
              recipe.plannedDays ? `${recipe.plannedDays}-day ${stageFor(recipe.kind).period}` : '',
              recipe.fromRef ? `from ${recipe.fromRef}` : '',
            ]
              .filter(Boolean)
              .join(' · ')}
          </T>
        </View>

        <Button title="Start a batch from this recipe" icon="flask-outline" onPress={() => router.push(`/batch/new?recipe=${recipe.id}`)} />

        {recipe.ingredients ? (
          <Card>
            <IngredientList title="Ingredients" src={recipe} />
          </Card>
        ) : null}

        {steps.length ? (
          <Section title="Method">
            <Card>
              {steps.map((step, i) => (
                <T key={i} selectable>
                  {i + 1}. {step}
                </T>
              ))}
            </Card>
          </Section>
        ) : null}

        {recipe.notes ? (
          <Section title="Notes">
            <Card>
              <T selectable>{recipe.notes}</T>
            </Card>
          </Section>
        ) : null}

        <Button title="Delete recipe" icon="trash-outline" variant="danger" onPress={remove} />
      </Screen>
    </>
  );
}
