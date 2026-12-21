import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { DateField } from '@/components/date-field';
import { Button, Card, Chip, Field, Icon, Row, Section, T } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatDate, parseDate, today } from '@/lib/dates';
import { makeId } from '@/lib/ids';
import { categoryOf } from '@/lib/kinds';
import { useStore } from '@/lib/store';
import type { Batch } from '@/lib/types';

/** One-tap entries for the usual jobs, by category. Tapping fills the box; it can still be edited. */
const QUICK: Record<string, string[]> = {
  Charcuterie: ['Turned', 'Wiped mould off', 'Moved in chamber', 'Weighed', 'Vacuum sealed'],
  'Cheese & dairy': ['Turned', 'Brushed rind', 'Washed rind', 'Waxed', 'Vacuum sealed'],
  Drinks: ['Racked', 'Added fruit', 'Bottled', 'Burped bottles', 'Moved to fridge'],
  Bread: ['Fed starter', 'Mixed dough', 'Stretch and fold', 'Shaped', 'Baked'],
};
const DEFAULT_QUICK = ['Burped jar', 'Pressed down', 'Topped up brine', 'Skimmed surface', 'Moved to fridge'];
const OBSERVATIONS = ['White film seen', 'Mould seen', 'Off smell noted', 'Bubbling'];

export function DiarySection({ batch }: { batch: Batch }) {
  const t = useTheme();
  const { updateBatch } = useStore();
  const [date, setDate] = useState(today());
  const [text, setText] = useState('');

  const quick = QUICK[categoryOf(batch.kind) ?? ''] ?? DEFAULT_QUICK;
  const canAdd = !!parseDate(date) && text.trim().length > 0;

  const add = () => {
    if (!canAdd) return;
    const diary = [...batch.diary, { id: makeId(), date, text: text.trim() }].sort((a, b) => a.date.localeCompare(b.date));
    updateBatch(batch.id, { diary });
    setText('');
  };
  const remove = (id: string) => updateBatch(batch.id, { diary: batch.diary.filter((e) => e.id !== id) });

  return (
    <Section title="Diary">
      {batch.diary.length > 0 ? (
        <Card>
          {[...batch.diary].reverse().map((e) => (
            <Row key={e.id} style={{ alignItems: 'flex-start' }}>
              <T variant="small" muted style={{ width: 110 }}>
                {formatDate(e.date)}
              </T>
              <T style={{ flex: 1 }} selectable>
                {e.text}
              </T>
              <Pressable accessibilityLabel={`Remove diary entry ${e.text}`} onPress={() => remove(e.id)} hitSlop={8}>
                <Icon name="close-circle-outline" size={20} color={t.textSecondary} />
              </Pressable>
            </Row>
          ))}
        </Card>
      ) : null}

      <Card>
        <DateField label="Date" value={date} onChange={setDate} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs }}>
          {[...quick, ...OBSERVATIONS].map((q) => (
            <Chip key={q} label={q} onPress={() => setText(q)} />
          ))}
        </View>
        <Field label="What was done or seen" value={text} onChangeText={setText} multiline placeholder="e.g. Topped up brine, 50 ml at 2%" />
        <Button title="Add to diary" icon="add" variant="secondary" onPress={add} disabled={!canAdd} />
        <T variant="small" muted>
          Record what you see and do. If you’re unsure whether something you’ve seen is safe, describe it and ask in
          chat; don’t taste to find out.
        </T>
      </Card>
    </Section>
  );
}
