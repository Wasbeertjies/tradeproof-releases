import { Stack, router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';

import { BatchCard } from '@/components/batch-card';
import { Button, Chip, Empty, Field, Icon, Screen } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { isEnded } from '@/lib/kinds';
import { byDue } from '@/lib/plan';
import { useStore } from '@/lib/store';

export default function FermentsScreen() {
  const { batches, ready } = useStore();
  const t = useTheme();
  const [showDone, setShowDone] = useState(false);
  const [query, setQuery] = useState('');

  const active = batches.filter((b) => !isEnded(b.status)).length;
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return batches
      .filter((b) => isEnded(b.status) === showDone)
      .filter((b) => !q || [b.name, b.kind, b.ingredients, b.ref].some((s) => s.toLowerCase().includes(q)))
      .sort(showDone ? (a, b) => b.startDate.localeCompare(a.startDate) : byDue);
  }, [batches, showDone, query]);

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable accessibilityLabel="New ferment" onPress={() => router.push('/batch/new')} style={{ paddingHorizontal: Spacing.lg }}>
              <Icon name="add-circle" size={30} color={t.tint} />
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
            body="Add one, take a photo, and print its QR label. Any phone can scan the label to see what's in the jar and when it started.">
            <Button title="New ferment" icon="add" onPress={() => router.push('/batch/new')} />
          </Empty>
        ) : (
          <>
            <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
              <Chip label={`In progress (${active})`} selected={!showDone} onPress={() => setShowDone(false)} />
              <Chip label={`Finished (${batches.length - active})`} selected={showDone} onPress={() => setShowDone(true)} />
            </View>
            {batches.length > 5 ? <Field label="Search" value={query} onChangeText={setQuery} placeholder="Name, kind, ingredient or reference" /> : null}
            {shown.length === 0 ? (
              <Empty icon="search-outline" title="Nothing here" body={showDone ? 'No finished ferments yet.' : 'Nothing in progress right now.'} />
            ) : (
              shown.map((b) => <BatchCard key={b.id} batch={b} />)
            )}
            <Button title="New ferment" icon="add" onPress={() => router.push('/batch/new')} />
          </>
        )}
      </Screen>
    </>
  );
}
