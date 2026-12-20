import { Image } from 'expo-image';
import { router } from 'expo-router';
import { View } from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import { typeName } from '@/data/guides';
import { useTheme } from '@/hooks/use-theme';
import { batchDay, daysBetween, formatDate, today } from '@/lib/dates';
import type { Batch } from '@/lib/types';

import { Card, Icon, Row, T } from './ui';

export function statusText(b: Batch): { text: string; tone: 'tint' | 'accent' | 'muted' } {
  if (b.status === 'done') return { text: `Finished ${formatDate(b.endDate)}`, tone: 'muted' };
  if (b.status === 'discarded') return { text: 'Discarded', tone: 'muted' };
  const day = batchDay(b.startDate);
  if (b.targetDate) {
    const left = daysBetween(today(), b.targetDate);
    if (left > 0) return { text: `Day ${day} · ${left} day${left === 1 ? '' : 's'} to go`, tone: 'tint' };
    if (left === 0) return { text: `Day ${day} · ready today`, tone: 'accent' };
    return { text: `Day ${day} · ${-left} day${left === -1 ? '' : 's'} past target`, tone: 'accent' };
  }
  return { text: `Day ${day}`, tone: 'tint' };
}

export function BatchCard({ batch }: { batch: Batch }) {
  const t = useTheme();
  const status = statusText(batch);
  const color = status.tone === 'tint' ? t.tint : status.tone === 'accent' ? t.accent : t.textSecondary;
  return (
    <Card onPress={() => router.push(`/batch/${batch.id}`)}>
      <Row style={{ alignItems: 'flex-start' }}>
        {batch.coverPhotoUri ? (
          <Image source={{ uri: batch.coverPhotoUri }} style={{ width: 56, height: 56, borderRadius: Radius.sm }} />
        ) : (
          <View
            style={{
              width: 56,
              height: 56,
              borderRadius: Radius.sm,
              backgroundColor: t.chip,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <Icon name="flask-outline" size={26} color={t.textSecondary} />
          </View>
        )}
        <View style={{ flex: 1, gap: 2 }}>
          <T variant="heading" numberOfLines={1}>
            {batch.name}
          </T>
          <T muted numberOfLines={1}>
            {typeName(batch.type)} · started {formatDate(batch.startDate)}
          </T>
          <T variant="small" color={color} style={{ fontWeight: '600' }}>
            {status.text}
          </T>
        </View>
        <View style={{ alignItems: 'flex-end', gap: Spacing.xs }}>
          <T variant="small" muted style={{ fontFamily: 'monospace' }}>
            {batch.id}
          </T>
          <Icon name="chevron-forward" size={18} color={t.textSecondary} />
        </View>
      </Row>
    </Card>
  );
}
