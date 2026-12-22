import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { parseDate, today } from '@/lib/dates';
import { useChambers } from '@/lib/chambers';
import { useCultures } from '@/lib/cultures';
import type { BatchInput } from '@/lib/types';

import { DateField } from './date-field';
import { IngredientMarks, KindPicker, PlannedDays } from './ingredient-fields';
import { Button, Chip, Field, Icon, Row, T } from './ui';

const MAX_CONTAINERS = 24;

export function emptyInput(): BatchInput {
  return { name: '', kind: '', startDate: today(), containers: 1, ingredients: '', notes: '' };
}

/** The form fields of an existing batch or recipe; anything missing gets its empty value. */
export function inputFrom(src: Partial<BatchInput>): BatchInput {
  const base = emptyInput();
  return {
    name: src.name ?? base.name,
    kind: src.kind ?? base.kind,
    startDate: src.startDate ?? base.startDate,
    containers: src.containers ?? base.containers,
    ingredients: src.ingredients ?? base.ingredients,
    notes: src.notes ?? base.notes,
    plannedDays: src.plannedDays,
    saltBaseLine: src.saltBaseLine,
    saltLine: src.saltLine,
    cureBaseLine: src.cureBaseLine,
    cureLine: src.cureLine,
    cureNitritePct: src.cureNitritePct,
    cureNitratePct: src.cureNitratePct,
    cultureId: src.cultureId,
    chamberId: src.chamberId,
  };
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
  const cultures = useCultures();
  const chambers = useChambers();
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

      <PlannedDays
        kind={v.kind}
        startDate={v.startDate}
        value={v.plannedDays}
        onChange={(n) => set('plannedDays', n)}
      />

      <ContainerCount value={v.containers} onChange={(n) => set('containers', n)} />

      <LinkPicker
        label="Starter or culture used"
        options={cultures.items}
        value={v.cultureId}
        onChange={(id) => set('cultureId', id)}
      />
      <LinkPicker label="Kept in" options={chambers.items} value={v.chamberId} onChange={(id) => set('chamberId', id)} />

      <Field
        label="What's in it"
        value={v.ingredients}
        onChangeText={(x) => set('ingredients', x)}
        multiline
        placeholder={'One per line, e.g.\n1.2 kg red cabbage\n24 g salt (2%)'}
        hint="This goes on the label. Keep it short so the QR code stays easy to scan."
      />
      <IngredientMarks
        kind={v.kind}
        ingredients={v.ingredients}
        value={v}
        onChange={(patch) => setV((p) => ({ ...p, ...patch }))}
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

/** Chips to link a batch to one culture or chamber; hidden until there are any. */
function LinkPicker({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { id: string; name: string }[];
  value?: string;
  onChange: (id: string | undefined) => void;
}) {
  if (options.length === 0) return null;
  return (
    <View style={{ gap: Spacing.xs }}>
      <T variant="label" muted>
        {label}
      </T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs }}>
        <Chip label="None" selected={!value} onPress={() => onChange(undefined)} />
        {options.map((o) => (
          <Chip key={o.id} label={o.name} selected={o.id === value} onPress={() => onChange(o.id)} />
        ))}
      </View>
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
