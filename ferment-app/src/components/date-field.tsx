import { useState } from 'react';
import { View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { addDays, formatDate, fromInputDate, toInputDate, today } from '@/lib/dates';

import { Chip, Field, T } from './ui';

/**
 * Date typed as dd/mm/yyyy, with quick-adjust chips (no native date picker needed).
 * `value` and `onChange` use yyyy-mm-dd; an incomplete or invalid date is passed on as ''.
 */
export function DateField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const [text, setText] = useState(toInputDate(value));
  const [shown, setShown] = useState(value);

  // The parent changed the date itself: show the new one.
  if (value !== shown) {
    setShown(value);
    setText(toInputDate(value));
  }

  const type = (input: string) => {
    const iso = fromInputDate(input) ?? '';
    setText(input);
    setShown(iso);
    onChange(iso);
  };
  const jump = (days: number) => onChange(addDays(value || today(), days));

  return (
    <View style={{ gap: Spacing.xs }}>
      <Field
        label={label}
        value={text}
        onChangeText={type}
        placeholder="dd/mm/yyyy"
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="numbers-and-punctuation"
      />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs, alignItems: 'center' }}>
        <Chip label="−1 day" onPress={() => jump(-1)} />
        <Chip label="+1 day" onPress={() => jump(1)} />
        <Chip label="+1 week" onPress={() => jump(7)} />
        <Chip label="Today" onPress={() => onChange(today())} />
        <T variant="small" muted>
          {value ? formatDate(value) : 'Type the date as dd/mm/yyyy, e.g. 05/12/2026'}
        </T>
      </View>
    </View>
  );
}
