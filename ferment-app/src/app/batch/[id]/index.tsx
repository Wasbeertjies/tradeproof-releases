import { Link, Stack, router, useLocalSearchParams } from 'expo-router';
import { Pressable, View } from 'react-native';

import { CostsSection } from '@/components/batch/costs-section';
import { LabelSection } from '@/components/batch/label-section';
import { PhotosSection } from '@/components/batch/photos-section';
import { ReadingsSection } from '@/components/batch/readings-section';
import { ReviewSection } from '@/components/batch/review-section';
import { StatusSection } from '@/components/batch/status-section';
import { Button, Card, Empty, Icon, Section, Screen, T } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { fermentAge, formatDate } from '@/lib/dates';
import { confirmAction } from '@/lib/dialogs';
import { isEnded } from '@/lib/kinds';
import { deletePhoto } from '@/lib/photos';
import { useStore } from '@/lib/store';
import type { Batch } from '@/lib/types';

export default function BatchScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getBatch, ready } = useStore();
  const batch = getBatch(String(id));

  if (!ready) return <Screen>{null}</Screen>;
  if (!batch) {
    return (
      <Screen>
        <Empty icon="help-circle-outline" title="Not found" body="This ferment isn't on this phone." />
      </Screen>
    );
  }
  return <BatchDetail batch={batch} />;
}

function BatchDetail({ batch }: { batch: Batch }) {
  const t = useTheme();
  const { deleteBatch } = useStore();
  const ended = isEnded(batch.status);

  const remove = async () => {
    const ok = await confirmAction(
      `Delete ${batch.ref}?`,
      'Its photos, costs and review will be removed from this phone. To keep a record of a batch that went wrong, set its status to Failed or Discarded instead.',
      'Delete',
      true,
    );
    if (!ok) return;
    batch.photos.forEach(deletePhoto);
    deleteBatch(batch.id);
    router.back();
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: batch.ref,
          headerRight: () => (
            <Link href={`/batch/${batch.id}/edit`} asChild>
              <Pressable accessibilityLabel="Edit" style={{ paddingHorizontal: Spacing.sm }}>
                <Icon name="create-outline" size={24} color={t.tint} />
              </Pressable>
            </Link>
          ),
        }}
      />
      <Screen>
        <View style={{ gap: Spacing.xs }}>
          <T variant="label" color={t.tint}>
            {batch.ref} · {batch.status}
          </T>
          <T variant="title">{batch.name}</T>
          {batch.kind ? <T muted>{batch.kind}</T> : null}
        </View>

        <Card style={{ alignItems: 'center', paddingVertical: Spacing.xl }}>
          <T variant="label" muted>
            {ended ? 'Ran for' : 'Going for'}
          </T>
          <T variant="title" color={ended ? t.textSecondary : t.tint} style={{ fontSize: 34 }}>
            {fermentAge(batch.startDate, batch.endDate)}
          </T>
          <T muted>
            Started {formatDate(batch.startDate)}
            {ended ? ` · ended ${formatDate(batch.endDate)}` : ''}
          </T>
        </Card>

        <PhotosSection batch={batch} />

        {batch.ingredients ? (
          <Section title="What's in it">
            <Card>
              <T selectable>{batch.ingredients}</T>
            </Card>
          </Section>
        ) : null}
        {batch.notes ? (
          <Section title="Notes">
            <Card>
              <T selectable>{batch.notes}</T>
            </Card>
          </Section>
        ) : null}

        <StatusSection batch={batch} />
        <ReadingsSection batch={batch} />
        <LabelSection batch={batch} />
        <CostsSection batch={batch} />
        <ReviewSection batch={batch} />

        <Button title="Delete batch" icon="trash-outline" variant="danger" onPress={remove} />
      </Screen>
    </>
  );
}
