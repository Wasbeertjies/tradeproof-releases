import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Button, Card, Chip, Field, Icon, Row, Section, T } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { makeId } from '@/lib/ids';
import { formatRand, parseAmount } from '@/lib/money';
import { useStore } from '@/lib/store';
import type { Batch } from '@/lib/types';

const YIELD_UNITS = ['kg', 'L', 'jars', 'bottles'];

/** "per kg", "per jar" … */
function perLabel(unit: string): string {
  return unit === 'jars' ? 'jar' : unit === 'bottles' ? 'bottle' : unit;
}

export function CostsSection({ batch }: { batch: Batch }) {
  const t = useTheme();
  const { updateBatch } = useStore();
  const [item, setItem] = useState('');
  const [rand, setRand] = useState('');
  const [yieldText, setYieldText] = useState(batch.yieldAmount?.toString() ?? '');

  const total = batch.costs.reduce((sum, c) => sum + c.rand, 0);
  const amount = parseAmount(rand);

  const addCost = () => {
    if (!item.trim() || amount === null || amount < 0) return;
    updateBatch(batch.id, { costs: [...batch.costs, { id: makeId(), item: item.trim(), rand: amount }] });
    setItem('');
    setRand('');
  };

  const removeCost = (id: string) => updateBatch(batch.id, { costs: batch.costs.filter((c) => c.id !== id) });

  const saveYield = (text: string) => {
    setYieldText(text);
    const value = parseAmount(text);
    updateBatch(batch.id, { yieldAmount: value !== null && value > 0 ? value : undefined });
  };

  const unit = batch.yieldUnit ?? 'kg';
  const perUnit = batch.yieldAmount ? total / batch.yieldAmount : null;

  return (
    <Section title="Costs">
      <Card>
        {batch.costs.map((c) => (
          <Row key={c.id}>
            <T style={{ flex: 1 }}>{c.item}</T>
            <T>{formatRand(c.rand)}</T>
            <Pressable accessibilityLabel={`Remove ${c.item}`} onPress={() => removeCost(c.id)} hitSlop={8}>
              <Icon name="close-circle-outline" size={20} color={t.textSecondary} />
            </Pressable>
          </Row>
        ))}
        <Row>
          <View style={{ flex: 2 }}>
            <Field label="Item" value={item} onChangeText={setItem} placeholder="e.g. Cabbage 2 kg" />
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Rand" value={rand} onChangeText={setRand} keyboardType="decimal-pad" placeholder="0.00" />
          </View>
        </Row>
        <Button title="Add cost" icon="add" variant="secondary" onPress={addCost} disabled={!item.trim() || amount === null} />

        <Row style={{ marginTop: Spacing.sm }}>
          <T variant="heading" style={{ flex: 1 }}>
            Total
          </T>
          <T variant="heading">{formatRand(total)}</T>
        </Row>
      </Card>

      <Card>
        <Field label="Finished yield" value={yieldText} onChangeText={saveYield} keyboardType="decimal-pad" placeholder="e.g. 2.4" />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs }}>
          {YIELD_UNITS.map((u) => (
            <Chip key={u} label={u} selected={unit === u} onPress={() => updateBatch(batch.id, { yieldUnit: u })} />
          ))}
        </View>
        {perUnit !== null ? (
          <T variant="heading" color={t.tint}>
            {formatRand(perUnit)} per {perLabel(unit)}
          </T>
        ) : (
          <T variant="small" muted>
            Enter the finished yield to see the cost per {perLabel(unit)}.
          </T>
        )}
      </Card>
    </Section>
  );
}
