import { useState } from 'react';
import { View } from 'react-native';

import { Spacing } from '@/constants/theme';
import type { RecipeInput } from '@/lib/recipes';

import { IngredientMarks, KindPicker, PlannedDays } from './ingredient-fields';
import { Button, Field, T } from './ui';

export function emptyRecipe(): RecipeInput {
  return { name: '', kind: '', ingredients: '', method: '', notes: '' };
}

export function RecipeForm({ initial, onSubmit }: { initial: RecipeInput; onSubmit: (v: RecipeInput) => void }) {
  const [v, setV] = useState<RecipeInput>(initial);
  const set = (patch: Partial<RecipeInput>) => setV((p) => ({ ...p, ...patch }));
  const canSave = v.name.trim().length > 0;

  return (
    <View style={{ gap: Spacing.lg }}>
      <Field label="Recipe name" value={v.name} onChangeText={(name) => set({ name })} placeholder="e.g. Caraway & juniper kraut" maxLength={60} />

      <View style={{ gap: Spacing.xs }}>
        <T variant="label" muted>
          Kind
        </T>
        <KindPicker value={v.kind} onChange={(kind) => set({ kind })} />
      </View>

      <PlannedDays kind={v.kind} value={v.plannedDays} onChange={(plannedDays) => set({ plannedDays })} />

      <Field
        label="Ingredients"
        value={v.ingredients}
        onChangeText={(ingredients) => set({ ingredients })}
        multiline
        placeholder={'One per line, e.g.\n1,492 g white cabbage\n30 g sea salt'}
      />
      <IngredientMarks kind={v.kind} ingredients={v.ingredients} value={v} onChange={set} />

      <Field
        label="Method"
        value={v.method}
        onChangeText={(method) => set({ method })}
        multiline
        placeholder={'One step per line, e.g.\nShred the cabbage finely\nMix in the salt and massage until wet'}
        style={{ minHeight: 160 }}
      />
      <Field label="Notes" value={v.notes} onChangeText={(notes) => set({ notes })} multiline placeholder="Tips, sources, what to watch for" />

      <Button
        title="Save recipe"
        icon="checkmark"
        disabled={!canSave}
        onPress={() => onSubmit({ ...v, name: v.name.trim(), ingredients: v.ingredients.trim(), method: v.method.trim(), notes: v.notes.trim() })}
      />
    </View>
  );
}
