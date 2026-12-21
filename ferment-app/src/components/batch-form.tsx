import { useState } from 'react';
import { View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { parseDate, today } from '@/lib/dates';
import type { BatchInput } from '@/lib/types';

import { DateField } from './date-field';
import { Button, Chip, Field, T } from './ui';

export const KINDS = ['Sourdough', 'Sauerkraut', 'Kimchi', 'Pickles', 'Hot sauce', 'Kombucha', 'Kefir', 'Ginger beer', 'Mead', 'Other'];

export function emptyInput(): BatchInput {
  return { name: '', kind: '', startDate: today(), ingredients: '', notes: '' };
}

export function BatchForm({
  initial,
  submitLabel,
  onSubmit,
}: {
  initial: BatchInput;
  submitLabel: string;
  onSubmit: (v: BatchInput) => void;
}) {
  const [v, setV] = useState<BatchInput>(initial);
  const set = <K extends keyof BatchInput>(k: K, val: BatchInput[K]) => setV((p) => ({ ...p, [k]: val }));
  const canSave = v.name.trim().length > 0 && !!parseDate(v.startDate);

  return (
    <View style={{ gap: Spacing.lg }}>
      <Field
        label="Name"
        value={v.name}
        onChangeText={(x) => set('name', x)}
        placeholder="e.g. Rye sourdough starter"
        maxLength={60}
      />
      <View style={{ gap: Spacing.xs }}>
        <T variant="label" muted>
          Kind
        </T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs }}>
          {KINDS.map((k) => (
            <Chip key={k} label={k} selected={v.kind === k} onPress={() => set('kind', v.kind === k ? '' : k)} />
          ))}
        </View>
      </View>
      <DateField label="Started" value={v.startDate} onChange={(x) => set('startDate', x)} />
      <Field
        label="What's in it"
        value={v.ingredients}
        onChangeText={(x) => set('ingredients', x)}
        multiline
        placeholder={'One per line, e.g.\nRye flour\nWater'}
        hint="This goes on the label. Keep it short so the QR code stays easy to scan."
      />
      <Field label="Notes (only on your phone)" value={v.notes} onChangeText={(x) => set('notes', x)} multiline />
      <Button
        title={submitLabel}
        icon="checkmark"
        disabled={!canSave}
        onPress={() => onSubmit({ ...v, name: v.name.trim(), ingredients: v.ingredients.trim(), notes: v.notes.trim() })}
      />
      {!canSave ? (
        <T variant="small" muted>
          Give it a name and a valid start date.
        </T>
      ) : null}
    </View>
  );
}
