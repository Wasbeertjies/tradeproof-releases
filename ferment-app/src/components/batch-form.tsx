import { useState } from 'react';
import { View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { GUIDES, OTHER_TYPE, getGuide } from '@/data/guides';
import { useTheme } from '@/hooks/use-theme';
import { round, num, saltGrams } from '@/lib/calc';
import { addDays, parseDate, today } from '@/lib/dates';
import type { BatchInput } from '@/lib/types';

import { DateField } from './date-field';
import { Button, Chip, Field, Row, T } from './ui';

export function emptyInput(type?: string): BatchInput {
  const g = getGuide(type);
  const start = today();
  return {
    name: g?.name ?? '',
    type: g?.slug ?? 'other',
    status: 'active',
    startDate: start,
    targetDate: g?.defaults.durationDays ? addDays(start, Math.max(1, Math.round(g.defaults.durationDays))) : undefined,
    ingredients: '',
    saltPercent: g?.defaults.saltPercent,
    container: g?.defaults.container ?? '',
    location: '',
    notes: '',
  };
}

export function BatchForm({
  initial,
  submitLabel,
  onSubmit,
  isNew,
}: {
  initial: BatchInput;
  submitLabel: string;
  onSubmit: (v: BatchInput) => void;
  isNew?: boolean;
}) {
  const t = useTheme();
  const [v, setV] = useState<BatchInput>(initial);
  const [weight, setWeight] = useState(initial.weightGrams?.toString() ?? '');
  const [salt, setSalt] = useState(initial.saltPercent?.toString() ?? '');
  const set = <K extends keyof BatchInput>(k: K, val: BatchInput[K]) => setV((p) => ({ ...p, [k]: val }));

  const pickType = (slug: string) => {
    const g = getGuide(slug);
    setV((p) => {
      const next = { ...p, type: slug };
      if (isNew && g) {
        const knownName = !p.name || GUIDES.some((x) => x.name === p.name);
        if (knownName) next.name = g.name;
        if (g.defaults.durationDays) next.targetDate = addDays(p.startDate, Math.max(1, Math.round(g.defaults.durationDays)));
        if (g.defaults.container && !p.container) next.container = g.defaults.container;
      }
      return next;
    });
    if (isNew && g?.defaults.saltPercent !== undefined) setSalt(String(g.defaults.saltPercent));
  };

  const w = num(weight);
  const s = num(salt);
  const startOk = !!parseDate(v.startDate);
  const targetOk = !v.targetDate || !!parseDate(v.targetDate);
  const canSave = v.name.trim().length > 0 && startOk && targetOk;

  return (
    <View style={{ gap: Spacing.lg }}>
      <View style={{ gap: Spacing.xs }}>
        <T variant="label" muted>
          Type
        </T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs }}>
          {GUIDES.map((g) => (
            <Chip key={g.slug} label={g.name} selected={v.type === g.slug} onPress={() => pickType(g.slug)} />
          ))}
          <Chip label={OTHER_TYPE.name} selected={v.type === 'other'} onPress={() => pickType('other')} />
        </View>
      </View>
      <Field label="Name" value={v.name} onChangeText={(x) => set('name', x)} placeholder="e.g. Red cabbage kraut" />
      <DateField label="Started" value={v.startDate} onChange={(x) => set('startDate', x)} />
      <DateField
        label="Target ready date"
        value={v.targetDate ?? ''}
        onChange={(x) => set('targetDate', x || undefined)}
        optional
      />
      <Field
        label="Ingredients"
        value={v.ingredients}
        onChangeText={(x) => set('ingredients', x)}
        multiline
        placeholder={'One per line, e.g.\n1.2 kg green cabbage\n1 tsp caraway'}
      />
      <Row>
        <View style={{ flex: 1 }}>
          <Field
            label="Weight (g)"
            value={weight}
            onChangeText={setWeight}
            keyboardType="decimal-pad"
            placeholder="Produce or water"
          />
        </View>
        <View style={{ flex: 1 }}>
          <Field label="Salt %" value={salt} onChangeText={setSalt} keyboardType="decimal-pad" placeholder="e.g. 2" />
        </View>
      </Row>
      {w !== null && s !== null ? (
        <T color={t.tint} style={{ fontWeight: '600' }}>
          Salt needed: {round(saltGrams(w, s), 1)} g
        </T>
      ) : null}
      <Row>
        <View style={{ flex: 1 }}>
          <Field label="Container" value={v.container} onChangeText={(x) => set('container', x)} placeholder="1 L jar" />
        </View>
        <View style={{ flex: 1 }}>
          <Field label="Location" value={v.location} onChangeText={(x) => set('location', x)} placeholder="Pantry shelf" />
        </View>
      </Row>
      <Field label="Notes" value={v.notes} onChangeText={(x) => set('notes', x)} multiline />
      <Button
        title={submitLabel}
        icon="checkmark"
        disabled={!canSave}
        onPress={() =>
          onSubmit({
            ...v,
            name: v.name.trim(),
            weightGrams: w ?? undefined,
            saltPercent: s ?? undefined,
          })
        }
      />
      {!canSave ? (
        <T variant="small" muted>
          A name and a valid start date are required.
        </T>
      ) : null}
    </View>
  );
}
