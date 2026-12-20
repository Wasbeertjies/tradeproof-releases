import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { Button, Card, Chip, Empty, Icon, Row, Screen, Section, T } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { typeName } from '@/data/guides';
import { useTheme } from '@/hooks/use-theme';
import { formatDate } from '@/lib/dates';
import { errorMessage, notify } from '@/lib/dialogs';
import { LABEL_SIZES, labelsHtml, printLabels, shareLabelsPdf, type LabelSize } from '@/lib/labels';
import { useStore } from '@/lib/store';

export default function LabelsScreen() {
  const t = useTheme();
  const { batches } = useStore();
  const sorted = useMemo(() => [...batches].sort((a, b) => b.startDate.localeCompare(a.startDate)), [batches]);
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(batches.filter((b) => b.status === 'active').map((b) => b.id)),
  );
  const [size, setSize] = useState<LabelSize>('medium');
  const [copies, setCopies] = useState(1);

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const chosen = sorted.filter((b) => selected.has(b.id));
  const run = async (fn: (html: string) => Promise<void>) => {
    try {
      await fn(labelsHtml(chosen, size, copies));
    } catch (e) {
      notify('Could not print', errorMessage(e));
    }
  };

  if (batches.length === 0) {
    return (
      <Screen>
        <Empty icon="pricetag-outline" title="No batches yet" body="Create a batch first, then print its label here." />
      </Screen>
    );
  }

  return (
    <Screen>
      <Section title="Label size">
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs }}>
          {(Object.keys(LABEL_SIZES) as LabelSize[]).map((s) => (
            <Chip key={s} label={LABEL_SIZES[s].label} selected={size === s} onPress={() => setSize(s)} />
          ))}
        </View>
      </Section>
      <Section title="Copies of each">
        <Row>
          {[1, 2, 3, 4].map((n) => (
            <Chip key={n} label={String(n)} selected={copies === n} onPress={() => setCopies(n)} />
          ))}
        </Row>
      </Section>
      <Section
        title={`Batches (${chosen.length} selected)`}
        right={
          <Row>
            <Chip label="All" onPress={() => setSelected(new Set(batches.map((b) => b.id)))} />
            <Chip label="None" onPress={() => setSelected(new Set())} />
          </Row>
        }>
        {sorted.map((b) => (
          <Card key={b.id} onPress={() => toggle(b.id)}>
            <Row>
              <Icon name={selected.has(b.id) ? 'checkbox' : 'square-outline'} color={selected.has(b.id) ? t.tint : t.textSecondary} />
              <View style={{ flex: 1 }}>
                <T style={{ fontWeight: '600' }}>{b.name}</T>
                <T variant="small" muted>
                  {typeName(b.type)} · {formatDate(b.startDate)} · {b.id}
                </T>
              </View>
            </Row>
          </Card>
        ))}
      </Section>
      <Button
        title={`Print ${chosen.length * copies} label${chosen.length * copies === 1 ? '' : 's'}`}
        icon="print-outline"
        disabled={chosen.length === 0}
        onPress={() => run(printLabels)}
      />
      <Button
        title="Save / share as PDF"
        icon="share-outline"
        variant="secondary"
        disabled={chosen.length === 0}
        onPress={() => run(shareLabelsPdf)}
      />
      <T variant="small" muted>
        Labels print on plain paper or sticker sheets with a dashed cut line. Use waterproof labels or cover them with
        tape for jars that live in the fridge. Before relying on a printed label, test that it scans.
      </T>
    </Screen>
  );
}
