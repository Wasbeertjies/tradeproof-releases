import { Stack, router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';

import { BatchCard } from '@/components/batch-card';
import { Button, Chip, Empty, Field, Icon, Screen } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { typeName } from '@/data/guides';
import { useTheme } from '@/hooks/use-theme';
import { useStore } from '@/lib/store';
import type { BatchStatus } from '@/lib/types';

type Filter = BatchStatus | 'all';

export default function BatchesScreen() {
  const { batches, ready } = useStore();
  const t = useTheme();
  const [filter, setFilter] = useState<Filter>('active');
  const [query, setQuery] = useState('');

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return batches
      .filter((b) => filter === 'all' || b.status === filter)
      .filter(
        (b) =>
          !q ||
          b.name.toLowerCase().includes(q) ||
          b.id.toLowerCase().includes(q) ||
          typeName(b.type).toLowerCase().includes(q) ||
          b.ingredients.toLowerCase().includes(q),
      )
      .sort((a, b) => b.startDate.localeCompare(a.startDate));
  }, [batches, filter, query]);

  const counts = useMemo(() => {
    const c = { active: 0, done: 0, discarded: 0 };
    batches.forEach((b) => c[b.status]++);
    return c;
  }, [batches]);

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable
              accessibilityLabel="New batch"
              onPress={() => router.push('/batch/new')}
              style={{ paddingHorizontal: Spacing.lg }}>
              <Icon name="add-circle" size={28} color={t.tint} />
            </Pressable>
          ),
        }}
      />
      <Screen>
        {!ready ? (
          <ActivityIndicator />
        ) : batches.length === 0 ? (
          <Empty
            icon="flask-outline"
            title="No ferments yet"
            body="Start a batch to track it, log tastings and print a QR label for the jar. Scanning the label brings you straight back here.">
            <Button title="Start a batch" icon="add" onPress={() => router.push('/batch/new')} />
          </Empty>
        ) : (
          <>
            <Field
              label="Search"
              value={query}
              onChangeText={setQuery}
              placeholder="Name, type, ingredient or label code"
              autoCorrect={false}
            />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm }}>
              <Chip label={`Active (${counts.active})`} selected={filter === 'active'} onPress={() => setFilter('active')} />
              <Chip label={`Finished (${counts.done})`} selected={filter === 'done'} onPress={() => setFilter('done')} />
              <Chip
                label={`Discarded (${counts.discarded})`}
                selected={filter === 'discarded'}
                onPress={() => setFilter('discarded')}
              />
              <Chip label="All" selected={filter === 'all'} onPress={() => setFilter('all')} />
            </View>
            {shown.length === 0 ? (
              <Empty icon="search-outline" title="Nothing here" body="No batches match this filter." />
            ) : (
              shown.map((b) => <BatchCard key={b.id} batch={b} />)
            )}
            <Button title="Start a batch" icon="add" onPress={() => router.push('/batch/new')} />
          </>
        )}
      </Screen>
    </>
  );
}
