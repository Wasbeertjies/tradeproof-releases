import { View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { addDays, formatDate, parseDate, today } from '@/lib/dates';

import { Chip, Field, T } from './ui';

/** yyyy-mm-dd text input with quick-adjust chips (no native date picker needed). */
export function DateField({
  label,
  value,
  onChange,
  optional,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  optional?: boolean;
}) {
  const valid = !value || parseDate(value);
  return (
    <View style={{ gap: Spacing.xs }}>
      <Field
        label={label}
        value={value}
        onChangeText={onChange}
        placeholder={optional ? 'yyyy-mm-dd (optional)' : 'yyyy-mm-dd'}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="numbers-and-punctuation"
      />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs, alignItems: 'center' }}>
        <Chip label="−1 day" onPress={() => onChange(addDays(value || today(), -1))} />
        <Chip label="+1 day" onPress={() => onChange(addDays(value || today(), 1))} />
        <Chip label="+1 week" onPress={() => onChange(addDays(value || today(), 7))} />
        <Chip label="Today" onPress={() => onChange(today())} />
        {optional && value ? <Chip label="Clear" onPress={() => onChange('')} /> : null}
        <T variant="small" muted>
          {valid ? (value ? formatDate(value) : '') : 'Use the format 2026-12-20'}
        </T>
      </View>
    </View>
  );
}
