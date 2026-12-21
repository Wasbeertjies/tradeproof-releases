import { Image } from 'expo-image';
import { router } from 'expo-router';
import { View } from 'react-native';

import { Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { fermentAge, formatDate } from '@/lib/dates';
import type { Batch } from '@/lib/types';

import { Card, Icon, Row, T } from './ui';

export function BatchCard({ batch }: { batch: Batch }) {
  const t = useTheme();
  const done = !!batch.endDate;
  const cover = batch.photos[0];
  return (
    <Card onPress={() => router.push(`/batch/${batch.id}`)}>
      <Row>
        {cover ? (
          <Image source={{ uri: cover }} style={{ width: 60, height: 60, borderRadius: Radius.sm }} />
        ) : (
          <View
            style={{ width: 60, height: 60, borderRadius: Radius.sm, backgroundColor: t.chip, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="flask-outline" size={26} color={t.textSecondary} />
          </View>
        )}
        <View style={{ flex: 1, gap: 2 }}>
          <T variant="heading" numberOfLines={1}>
            {batch.name}
          </T>
          <T muted numberOfLines={1}>
            {[batch.kind, `started ${formatDate(batch.startDate)}`].filter(Boolean).join(' · ')}
          </T>
          <T variant="small" color={done ? t.textSecondary : t.tint} style={{ fontWeight: '600' }}>
            {done ? `Finished · fermented ${fermentAge(batch.startDate, batch.endDate)}` : `Fermenting · ${fermentAge(batch.startDate)}`}
          </T>
        </View>
        <Icon name="chevron-forward" size={18} color={t.textSecondary} />
      </Row>
    </Card>
  );
}
