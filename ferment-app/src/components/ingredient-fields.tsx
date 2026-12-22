import { useState } from 'react';
import { View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { addDays, formatDate, parseDate } from '@/lib/dates';
import { cureFigures, gramsIn, ingredientLines, saltPercent } from '@/lib/ingredients';
import { categoryOf, KIND_GROUPS, stageFor } from '@/lib/kinds';
import { parseAmount } from '@/lib/money';
import type { BatchInput, RecipeLines } from '@/lib/types';

import { Chip, Field, T } from './ui';

const WRAP = { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs } as const;

/** Pick a category first, then a kind within it, so 65 kinds stay tidy. */
export function KindPicker({ value, onChange }: { value: string; onChange: (kind: string) => void }) {
  const [category, setCategory] = useState(categoryOf(value) ?? KIND_GROUPS[0].category);
  const group = KIND_GROUPS.find((g) => g.category === category) ?? KIND_GROUPS[0];

  return (
    <View style={{ gap: Spacing.sm }}>
      <View style={WRAP}>
        {KIND_GROUPS.map((g) => (
          <Chip key={g.category} label={g.category} selected={g.category === category} onPress={() => setCategory(g.category)} />
        ))}
      </View>
      <View style={WRAP}>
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

/** A positive number typed into a box; empty or 0 means not set. */
export function NumberField({
  label,
  value,
  onChange,
  placeholder,
  decimals,
}: {
  label: string;
  value?: number;
  onChange: (n: number | undefined) => void;
  placeholder?: string;
  decimals?: boolean;
}) {
  const [text, setText] = useState(value?.toString() ?? '');
  const type = (input: string) => {
    setText(input);
    const n = parseAmount(input);
    onChange(n !== null && n > 0 ? (decimals ? n : Math.round(n)) : undefined);
  };
  return (
    <Field
      label={label}
      value={text}
      onChangeText={type}
      keyboardType={decimals ? 'decimal-pad' : 'number-pad'}
      placeholder={placeholder}
    />
  );
}

/** Days until the planned refrigeration / end of drying etc. Optional. */
export function PlannedDays({
  kind,
  startDate,
  value,
  onChange,
}: {
  kind: string;
  /** Leave out for recipes, which have no start date. */
  startDate?: string;
  value?: number;
  onChange: (n: number | undefined) => void;
}) {
  const stage = stageFor(kind);
  return (
    <View style={{ gap: Spacing.xs }}>
      <NumberField label={`Planned ${stage.period} (days)`} value={value} onChange={onChange} placeholder="e.g. 22 (optional)" />
      {value && startDate && parseDate(startDate) ? (
        <T variant="small" muted>
          {stage.label} {formatDate(addDays(startDate, value))}
        </T>
      ) : null}
    </View>
  );
}

type Lines = Pick<BatchInput, RecipeLines>;

/**
 * Salt % for every batch, and the curing-salt figures for charcuterie, from
 * ingredient lines the user taps. Only lines with a weight (g or kg) can be chosen.
 */
export function IngredientMarks({
  kind,
  ingredients,
  value,
  onChange,
}: {
  kind: string;
  ingredients: string;
  value: Lines;
  onChange: (patch: Partial<Lines>) => void;
}) {
  const weighed = ingredientLines(ingredients).filter((l) => gramsIn(l) !== null);
  if (weighed.length < 2) return null;

  const salt = saltPercent(ingredients, value.saltBaseLine, value.saltLine);
  const isCharcuterie = categoryOf(kind) === 'Charcuterie';

  return (
    <View style={{ gap: Spacing.sm }}>
      <LinePair
        lines={weighed}
        baseLabel="Salt % — main ingredient"
        partLabel="Salt"
        base={value.saltBaseLine}
        part={value.saltLine}
        onChange={(saltBaseLine, saltLine) => onChange({ saltBaseLine, saltLine })}
      />
      <T variant="small" muted>
        {salt !== null
          ? `Salt is ${salt.toFixed(2)}% of the main ingredient's weight.`
          : 'Tap the main ingredient and the salt to have the salt % worked out.'}
      </T>
      {isCharcuterie ? <CureMarks ingredients={ingredients} lines={weighed} value={value} onChange={onChange} /> : null}
    </View>
  );
}

function CureMarks({
  ingredients,
  lines,
  value,
  onChange,
}: {
  ingredients: string;
  lines: string[];
  value: Lines;
  onChange: (patch: Partial<Lines>) => void;
}) {
  const t = useTheme();
  const cure = cureFigures(ingredients, value.cureBaseLine, value.cureLine, value.cureNitritePct, value.cureNitratePct);

  return (
    <View style={{ gap: Spacing.sm, marginTop: Spacing.sm }}>
      <LinePair
        lines={lines}
        baseLabel="Cure — meat"
        partLabel="Curing salt"
        base={value.cureBaseLine}
        part={value.cureLine}
        onChange={(cureBaseLine, cureLine) => onChange({ cureBaseLine, cureLine })}
      />
      <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
        <View style={{ flex: 1 }}>
          <NumberField
            label="Nitrite % on packet"
            value={value.cureNitritePct}
            onChange={(n) => onChange({ cureNitritePct: n })}
            placeholder="e.g. 6.25"
            decimals
          />
        </View>
        <View style={{ flex: 1 }}>
          <NumberField
            label="Nitrate % (Cure #2)"
            value={value.cureNitratePct}
            onChange={(n) => onChange({ cureNitratePct: n })}
            placeholder="blank if none"
            decimals
          />
        </View>
      </View>
      {cure ? (
        <T color={t.tint} style={{ fontWeight: '600' }}>
          {cureSummary(cure, value.cureNitritePct, value.cureNitratePct)}
        </T>
      ) : null}
      <T variant="small" muted>
        Copy the nitrite and nitrate % from your curing salt’s packet; strengths differ between brands. The figures are
        worked out from what you entered. Check them against a tested recipe: too much nitrite is poisonous, too little
        does not protect the meat.
      </T>
    </View>
  );
}

export function cureSummary(
  cure: { gPerKg: number; nitritePpm: number; nitratePpm: number },
  nitritePct?: number,
  nitratePct?: number,
): string {
  const parts = [`${cure.gPerKg.toFixed(2)} g cure per kg meat`];
  if (nitritePct) parts.push(`${Math.round(cure.nitritePpm)} ppm nitrite`);
  if (nitratePct) parts.push(`${Math.round(cure.nitratePpm)} ppm nitrate`);
  return parts.join(' · ');
}

function LinePair({
  lines,
  baseLabel,
  partLabel,
  base,
  part,
  onChange,
}: {
  lines: string[];
  baseLabel: string;
  partLabel: string;
  base?: string;
  part?: string;
  onChange: (base?: string, part?: string) => void;
}) {
  return (
    <View style={{ gap: Spacing.xs }}>
      <T variant="label" muted>
        {baseLabel}
      </T>
      <View style={WRAP}>
        {lines.map((l) => (
          <Chip key={l} label={l} selected={l === base} onPress={() => onChange(l === base ? undefined : l, part)} />
        ))}
      </View>
      <T variant="label" muted>
        {partLabel}
      </T>
      <View style={WRAP}>
        {lines.map((l) => (
          <Chip key={l} label={l} selected={l === part} onPress={() => onChange(base, l === part ? undefined : l)} />
        ))}
      </View>
    </View>
  );
}
