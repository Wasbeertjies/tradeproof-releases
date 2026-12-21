import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { parseDate, today } from '@/lib/dates';
import { categoryOf, KIND_GROUPS } from '@/lib/kinds';
import type { BatchInput } from '@/lib/types';

import { DateField } from './date-field';
import { Button, Chip, Field, Icon, Row, T } from './ui';

const MAX_CONTAINERS = 24;

export function emptyInput(): BatchInput {
  return { name: '', kind: '', startDate: today(), containers: 1, ingredients: '', notes: '' };
}

export function BatchForm({
  initial,
  submitLabel,
  onSubmit,
  refPreview,
}: {
  initial: BatchInput;
  submitLabel: string;
  onSubmit: (v: BatchInput) => void;
  /** For new batches: shows which reference the chosen kind will get. */
  refPreview?: (kind: string) => string;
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
        placeholder="e.g. Red cabbage kraut"
        maxLength={60}
      />

      <View style={{ gap: Spacing.xs }}>
        <T variant="label" muted>
          Kind
        </T>
        <KindPicker value={v.kind} onChange={(k) => set('kind', k)} />
        {refPreview ? (
          <T variant="small" muted>
            Batch reference: {refPreview(v.kind)}
          </T>
        ) : null}
      </View>

      <DateField label="Started" value={v.startDate} onChange={(x) => set('startDate', x)} />

      <ContainerCount value={v.containers} onChange={(n) => set('containers', n)} />

      <Field
        label="What's in it"
        value={v.ingredients}
        onChangeText={(x) => set('ingredients', x)}
        multiline
        placeholder={'One per line, e.g.\n1.2 kg red cabbage\n24 g salt (2%)'}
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

/** Pick a category first, then a kind within it, so 65 kinds stay tidy. */
function KindPicker({ value, onChange }: { value: string; onChange: (kind: string) => void }) {
  const [category, setCategory] = useState(categoryOf(value) ?? KIND_GROUPS[0].category);
  const group = KIND_GROUPS.find((g) => g.category === category) ?? KIND_GROUPS[0];
  const wrap = { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs } as const;

  return (
    <View style={{ gap: Spacing.sm }}>
      <View style={wrap}>
        {KIND_GROUPS.map((g) => (
          <Chip key={g.category} label={g.category} selected={g.category === category} onPress={() => setCategory(g.category)} />
        ))}
      </View>
      <View style={wrap}>
        {group.kinds.map((k) => (
          <Chip key={k.name} label={k.name} selected={value === k.name} onPress={() => onChange(k.name)} />
        ))}
        <Chip label="Other" selected={value === ''} onPress={() => onChange('')} />
      </View>
      {value ? (
        <T variant="small" muted>
          Chosen: {value}
        </T>
      ) : null}
    </View>
  );
}

function ContainerCount({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const t = useTheme();
  const step = (delta: number) => onChange(Math.min(MAX_CONTAINERS, Math.max(1, value + delta)));
  return (
    <View style={{ gap: Spacing.xs }}>
      <T variant="label" muted>
        Jars / bottles
      </T>
      <Row>
        <Pressable accessibilityLabel="One fewer" onPress={() => step(-1)} hitSlop={8}>
          <Icon name="remove-circle-outline" size={32} color={t.tint} />
        </Pressable>
        <T variant="heading" style={{ minWidth: 32, textAlign: 'center' }}>
          {value}
        </T>
        <Pressable accessibilityLabel="One more" onPress={() => step(1)} hitSlop={8}>
          <Icon name="add-circle-outline" size={32} color={t.tint} />
        </Pressable>
      </Row>
      <T variant="small" muted>
        {value > 1 ? 'Each one gets its own label, e.g. SAU-001-J01, SAU-001-J02.' : 'One label for the batch.'}
      </T>
    </View>
  );
}
