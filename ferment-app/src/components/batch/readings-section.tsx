import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { DateField } from '@/components/date-field';
import { Button, Card, Field, Icon, Row, Section, T } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatDate, parseDate, today } from '@/lib/dates';
import { makeId } from '@/lib/ids';
import { categoryOf } from '@/lib/kinds';
import { parseAmount } from '@/lib/money';
import { estimatedAbv, formatMeasure, MEASURES, type MeasureKey, phChange, weightLossPercent } from '@/lib/readings';
import { useStore } from '@/lib/store';
import type { Batch, Reading } from '@/lib/types';

type Draft = Record<MeasureKey, string>;
const EMPTY_DRAFT: Draft = { weightG: '', ph: '', tempC: '', humidity: '', aw: '', gravity: '' };

/** Turns the typed values into a reading, or explains what is wrong. */
function toReading(date: string, draft: Draft, note: string): Reading | string {
  const reading: Reading = { id: makeId(), date };
  for (const m of MEASURES) {
    if (!draft[m.key].trim()) continue;
    const value = parseAmount(draft[m.key]);
    if (value === null || value < m.min || value > m.max) return `${m.label} must be between ${m.min} and ${m.max}.`;
    reading[m.key] = value;
  }
  if (note.trim()) reading.note = note.trim();
  const hasValue = MEASURES.some((m) => reading[m.key] !== undefined);
  return hasValue || reading.note ? reading : 'Enter at least one measurement.';
}

export function ReadingsSection({ batch }: { batch: Batch }) {
  const t = useTheme();
  const { updateBatch } = useStore();
  const [date, setDate] = useState(today());
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [note, setNote] = useState('');

  const result = parseDate(date) ? toReading(date, draft, note) : 'Enter a valid date.';
  const touched = Object.values(draft).some((x) => x.trim()) || note.trim();

  const add = () => {
    if (typeof result === 'string') return;
    const readings = [...batch.readings, result].sort((a, b) => a.date.localeCompare(b.date));
    updateBatch(batch.id, { readings });
    setDraft(EMPTY_DRAFT);
    setNote('');
  };

  const remove = (id: string) => updateBatch(batch.id, { readings: batch.readings.filter((r) => r.id !== id) });

  return (
    <Section title="Measurements">
      <Summary batch={batch} />

      {batch.readings.length > 0 ? (
        <Card>
          {[...batch.readings].reverse().map((r) => (
            <Row key={r.id} style={{ alignItems: 'flex-start' }}>
              <View style={{ flex: 1, gap: 2 }}>
                <T variant="label">{formatDate(r.date)}</T>
                <T variant="small">
                  {MEASURES.filter((m) => r[m.key] !== undefined)
                    .map((m) => `${m.label} ${formatMeasure(m.key, r[m.key]!)}`)
                    .join(' · ')}
                </T>
                {r.note ? (
                  <T variant="small" muted>
                    {r.note}
                  </T>
                ) : null}
              </View>
              <Pressable accessibilityLabel={`Remove reading of ${formatDate(r.date)}`} onPress={() => remove(r.id)} hitSlop={8}>
                <Icon name="close-circle-outline" size={20} color={t.textSecondary} />
              </Pressable>
            </Row>
          ))}
        </Card>
      ) : null}

      <Card>
        <DateField label="Date" value={date} onChange={setDate} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm }}>
          {MEASURES.map((m) => (
            <View key={m.key} style={{ width: '47%' }}>
              <Field
                label={m.unit ? `${m.label} (${m.unit})` : m.label}
                value={draft[m.key]}
                onChangeText={(x) => setDraft((d) => ({ ...d, [m.key]: x }))}
                keyboardType="decimal-pad"
              />
            </View>
          ))}
        </View>
        <Field label="Note" value={note} onChangeText={setNote} placeholder="e.g. white bloom, firm outside" />
        {touched && typeof result === 'string' ? (
          <T variant="small" color={t.danger}>
            {result}
          </T>
        ) : null}
        <Button title="Add reading" icon="add" variant="secondary" onPress={add} disabled={typeof result === 'string'} />
        <T variant="small" muted>
          Fill in only what you measured. Weigh on the same scale each time, and weigh the first time before drying
          starts: weight loss is worked out from the first weight.
        </T>
      </Card>
    </Section>
  );
}

/** Weight loss, pH change and ABV, shown once there are two readings to compare. */
function Summary({ batch }: { batch: Batch }) {
  const t = useTheme();
  const loss = weightLossPercent(batch.readings);
  const ph = phChange(batch.readings);
  const abv = estimatedAbv(batch.readings);
  if (loss === null && !ph && !abv) return null;

  return (
    <Card>
      {loss !== null ? (
        <View style={{ gap: 2 }}>
          <T variant="heading" color={t.tint}>
            Weight loss {loss.toFixed(1)}%
          </T>
          {categoryOf(batch.kind) === 'Charcuterie' ? (
            <T variant="small" muted>
              Weight loss shows how far drying has gone. On its own it does not show the meat is safe: that depends on
              the cure, salt, acidity, water activity and a tested process together.
            </T>
          ) : null}
        </View>
      ) : null}
      {ph ? (
        <T variant="heading">
          pH {ph.first.toFixed(2)} → {ph.last.toFixed(2)} ({(ph.last - ph.first).toFixed(2)})
        </T>
      ) : null}
      {abv ? (
        <View style={{ gap: 2 }}>
          <T variant="heading">About {abv.abv.toFixed(1)}% ABV</T>
          <T variant="small" muted>
            Estimate from gravity {abv.og.toFixed(3)} → {abv.fg.toFixed(3)}. Correct readings for temperature if your
            hydrometer needs it.
          </T>
        </View>
      ) : null}
    </Card>
  );
}
