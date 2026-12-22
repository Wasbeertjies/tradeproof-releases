import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { BatchCard } from '@/components/batch-card';
import { DateField } from '@/components/date-field';
import { NumberField } from '@/components/ingredient-fields';
import { Button, Card, Chip, Empty, Field, Icon, Row, Screen, Section, T } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { CHAMBER_TYPES, readingText, useChambers } from '@/lib/chambers';
import { formatDate, parseDate, today } from '@/lib/dates';
import { confirmAction } from '@/lib/dialogs';
import { makeId } from '@/lib/ids';
import { isEnded } from '@/lib/kinds';
import { parseAmount } from '@/lib/money';
import { useStore } from '@/lib/store';
import type { ChamberReading } from '@/lib/types';

export default function ChamberScreen() {
  const t = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { get, update, remove, ready } = useChambers();
  const { batches } = useStore();
  const [date, setDate] = useState(today());
  const [temp, setTemp] = useState('');
  const [humidity, setHumidity] = useState('');
  const [note, setNote] = useState('');
  const chamber = get(String(id));

  if (!ready) return <Screen>{null}</Screen>;
  if (!chamber) {
    return (
      <Screen>
        <Empty icon="help-circle-outline" title="Not found" body="This chamber isn't on this phone." />
      </Screen>
    );
  }

  const tempC = parseAmount(temp) ?? undefined;
  const rh = parseAmount(humidity) ?? undefined;
  const rhValid = rh === undefined || (rh >= 0 && rh <= 100);
  const canAdd = !!parseDate(date) && rhValid && (tempC !== undefined || rh !== undefined || note.trim().length > 0);
  const inside = batches.filter((b) => b.chamberId === chamber.id && !isEnded(b.status));

  const addReading = () => {
    if (!canAdd) return;
    const reading: ChamberReading = { id: makeId(), date, tempC, humidity: rh, note: note.trim() || undefined };
    update(chamber.id, { readings: [...chamber.readings, reading].sort((a, b) => a.date.localeCompare(b.date)) });
    setTemp('');
    setHumidity('');
    setNote('');
  };
  const removeReading = (rid: string) => update(chamber.id, { readings: chamber.readings.filter((r) => r.id !== rid) });

  const deleteChamber = async () => {
    if (!(await confirmAction(`Delete ${chamber.name}?`, 'Its readings are removed. Batches kept in it are kept.', 'Delete', true))) return;
    remove(chamber.id);
    router.back();
  };

  return (
    <Screen>
      <Card>
        <Field label="Name" value={chamber.name} onChangeText={(name) => update(chamber.id, { name })} placeholder="e.g. Garage curing fridge" />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs }}>
          {CHAMBER_TYPES.map((type) => (
            <Chip key={type} label={type} selected={chamber.type === type} onPress={() => update(chamber.id, { type })} />
          ))}
        </View>
        <Row>
          <View style={{ flex: 1 }}>
            <NumberField label="Target °C" value={chamber.targetTempC} onChange={(targetTempC) => update(chamber.id, { targetTempC })} decimals placeholder="optional" />
          </View>
          <View style={{ flex: 1 }}>
            <NumberField label="Target % RH" value={chamber.targetHumidity} onChange={(targetHumidity) => update(chamber.id, { targetHumidity })} decimals placeholder="optional" />
          </View>
        </Row>
        <Field label="Notes" value={chamber.notes} onChangeText={(notes) => update(chamber.id, { notes })} multiline placeholder="Controller, humidifier, where the probe sits" />
      </Card>

      <Section title="Readings">
        <Card>
          <DateField label="Date" value={date} onChange={setDate} />
          <Row>
            <View style={{ flex: 1 }}>
              <Field label="Temperature (°C)" value={temp} onChangeText={setTemp} keyboardType="decimal-pad" />
            </View>
            <View style={{ flex: 1 }}>
              <Field label="Humidity (% RH)" value={humidity} onChangeText={setHumidity} keyboardType="decimal-pad" />
            </View>
          </Row>
          <Field label="Note" value={note} onChangeText={setNote} placeholder="e.g. topped up humidifier" />
          {!rhValid ? (
            <T variant="small" color={t.danger}>
              Humidity must be between 0 and 100.
            </T>
          ) : null}
          <Button title="Add reading" icon="add" variant="secondary" onPress={addReading} disabled={!canAdd} />
        </Card>
        {chamber.readings.length > 0 ? (
          <Card>
            {[...chamber.readings].reverse().map((r) => (
              <Row key={r.id} style={{ alignItems: 'flex-start' }}>
                <T variant="small" muted style={{ width: 110 }}>
                  {formatDate(r.date)}
                </T>
                <View style={{ flex: 1 }}>
                  <T>{readingText(r, chamber)}</T>
                  {r.note ? (
                    <T variant="small" muted>
                      {r.note}
                    </T>
                  ) : null}
                </View>
                <Pressable accessibilityLabel={`Remove reading of ${formatDate(r.date)}`} onPress={() => removeReading(r.id)} hitSlop={8}>
                  <Icon name="close-circle-outline" size={20} color={t.textSecondary} />
                </Pressable>
              </Row>
            ))}
          </Card>
        ) : null}
      </Section>

      <Section title={`In it now (${inside.length})`}>
        {inside.length ? (
          inside.map((b) => <BatchCard key={b.id} batch={b} />)
        ) : (
          <T muted>Nothing. Choose this chamber on a batch’s form under “Kept in”.</T>
        )}
      </Section>

      <Button title="Delete chamber" icon="trash-outline" variant="danger" onPress={deleteChamber} />
    </Screen>
  );
}
