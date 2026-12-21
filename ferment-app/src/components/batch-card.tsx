import { Image } from 'expo-image';
import { router } from 'expo-router';
import { View } from 'react-native';

import { Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { fermentAge, formatDate } from '@/lib/dates';
import { isEnded } from '@/lib/kinds';
import type { Batch } from '@/lib/types';

import { Card, Icon, Row, T } from './ui';

export function BatchCard({ batch }: { batch: Batch }) {
  const t = useTheme();
  const ended = isEnded(batch.status);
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
            {batch.ref} · started {formatDate(batch.startDate)}
          </T>
          <T variant="small" color={ended ? t.textSecondary : t.tint} style={{ fontWeight: '600' }}>
            {batch.status} · {fermentAge(batch.startDate, batch.endDate)}
          </T>
        </View>
        <Icon name="chevron-forward" size={18} color={t.textSecondary} />
      </Row>
    </Card>
  );
}
