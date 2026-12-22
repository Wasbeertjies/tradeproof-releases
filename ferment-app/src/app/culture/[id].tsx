import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { BatchCard } from '@/components/batch-card';
import { DateField } from '@/components/date-field';
import { NumberField } from '@/components/ingredient-fields';
import { Button, Card, Chip, Empty, Field, Icon, Row, Screen, Section, T } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { CULTURE_TYPES, useCultures } from '@/lib/cultures';
import { feedingStatus } from '@/lib/cultures-status';
import { formatDate, parseDate, today } from '@/lib/dates';
import { confirmAction } from '@/lib/dialogs';
import { makeId } from '@/lib/ids';
import { useStore } from '@/lib/store';

const QUICK_FEEDS = ['Fed 1:1:1', 'Fed 1:2:2', 'Fed 1:5:5', 'Discarded half', 'Moved to fridge', 'Refreshed SCOBY in fresh tea'];

export default function CultureScreen() {
  const t = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { get, update, remove, ready } = useCultures();
  const { batches } = useStore();
  const [date, setDate] = useState(today());
  const [text, setText] = useState('');
  const culture = get(String(id));

  if (!ready) return <Screen>{null}</Screen>;
  if (!culture) {
    return (
      <Screen>
        <Empty icon="help-circle-outline" title="Not found" body="This culture isn't on this phone." />
      </Screen>
    );
  }

  const status = feedingStatus(culture);
  const used = batches.filter((b) => b.cultureId === culture.id);
  const canAdd = !!parseDate(date) && text.trim().length > 0;

  const addFeeding = () => {
    if (!canAdd) return;
    const feedings = [...culture.feedings, { id: makeId(), date, text: text.trim() }].sort((a, b) => a.date.localeCompare(b.date));
    update(culture.id, { feedings });
    setText('');
  };
  const removeFeeding = (fid: string) => update(culture.id, { feedings: culture.feedings.filter((f) => f.id !== fid) });

  const deleteCulture = async () => {
    if (!(await confirmAction(`Delete ${culture.name}?`, 'Batches that used it are kept.', 'Delete', true))) return;
    remove(culture.id);
    router.back();
  };

  return (
    <Screen>
      <Card>
        <Field label="Name" value={culture.name} onChangeText={(name) => update(culture.id, { name })} placeholder="e.g. Bertha" />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs }}>
          {CULTURE_TYPES.map((type) => (
            <Chip key={type} label={type} selected={culture.type === type} onPress={() => update(culture.id, { type })} />
          ))}
        </View>
        <NumberField
          label="Feed every (days)"
          value={culture.feedEveryDays}
          onChange={(feedEveryDays) => update(culture.id, { feedEveryDays })}
          placeholder="optional, e.g. 1 or 7"
        />
        <Field label="Notes" value={culture.notes} onChangeText={(notes) => update(culture.id, { notes })} multiline placeholder="Flour used, where it came from, how it behaves" />
      </Card>

      <T variant="heading" color={status.overdue ? t.danger : t.tint}>
        {status.text}
      </T>

      <Section title="Feedings">
        <Card>
          <DateField label="Date" value={date} onChange={setDate} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs }}>
            {QUICK_FEEDS.map((q) => (
              <Chip key={q} label={q} onPress={() => setText(q)} />
            ))}
          </View>
          <Field label="What you did" value={text} onChangeText={setText} placeholder="e.g. 20 g starter, 50 g flour, 50 g water" />
          <Button title="Add feeding" icon="add" variant="secondary" onPress={addFeeding} disabled={!canAdd} />
        </Card>
        {culture.feedings.length > 0 ? (
          <Card>
            {[...culture.feedings].reverse().map((f) => (
              <Row key={f.id} style={{ alignItems: 'flex-start' }}>
                <T variant="small" muted style={{ width: 110 }}>
                  {formatDate(f.date)}
                </T>
                <T style={{ flex: 1 }}>{f.text}</T>
                <Pressable accessibilityLabel={`Remove feeding ${f.text}`} onPress={() => removeFeeding(f.id)} hitSlop={8}>
                  <Icon name="close-circle-outline" size={20} color={t.textSecondary} />
                </Pressable>
              </Row>
            ))}
          </Card>
        ) : null}
      </Section>

      <Section title={`Batches made with it (${used.length})`}>
        {used.length ? (
          used.map((b) => <BatchCard key={b.id} batch={b} />)
        ) : (
          <T muted>None yet. Choose this culture on a batch’s form to link it.</T>
        )}
      </Section>

      <Button title="Delete culture" icon="trash-outline" variant="danger" onPress={deleteCulture} />
    </Screen>
  );
}
