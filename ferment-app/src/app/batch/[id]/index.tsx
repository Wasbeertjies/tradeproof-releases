import { Link, Stack, router, useLocalSearchParams } from 'expo-router';
import { Pressable, View } from 'react-native';

import { CostsSection } from '@/components/batch/costs-section';
import { DiarySection } from '@/components/batch/diary-section';
import { JarsSection } from '@/components/batch/jars-section';
import { LabelSection } from '@/components/batch/label-section';
import { PhotosSection } from '@/components/batch/photos-section';
import { ReadingsSection } from '@/components/batch/readings-section';
import { ReviewSection } from '@/components/batch/review-section';
import { StatusSection } from '@/components/batch/status-section';
import { Timeline } from '@/components/batch/timeline';
import { Button, Card, Empty, Icon, Section, Screen, T } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { confirmAction } from '@/lib/dialogs';
import { deletePhoto } from '@/lib/photos';
import { useChambers } from '@/lib/chambers';
import { useCultures } from '@/lib/cultures';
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
          <Links batch={batch} />
        </View>

        <Timeline batch={batch} />

        <PhotosSection batch={batch} />

        {batch.notes ? (
          <Section title="Notes">
            <Card>
              <T selectable>{batch.notes}</T>
            </Card>
          </Section>
        ) : null}

        <StatusSection batch={batch} />
        <DiarySection batch={batch} />
        <ReadingsSection batch={batch} />
        <LabelSection batch={batch} />
        <JarsSection batch={batch} />
        <CostsSection batch={batch} />
        <ReviewSection batch={batch} />

        <Button title="Make again" icon="repeat" variant="secondary" onPress={() => router.push(`/batch/new?from=${batch.id}`)} />
        <Button title="Save as recipe" icon="book-outline" variant="secondary" onPress={() => router.push(`/recipe/new?from=${batch.id}`)} />

        <Button title="Delete batch" icon="trash-outline" variant="danger" onPress={remove} />
      </Screen>
    </>
  );
}

/** The culture used and the chamber the batch is kept in, each opening its own page. */
function Links({ batch }: { batch: Batch }) {
  const t = useTheme();
  const culture = useCultures().get(batch.cultureId ?? '');
  const chamber = useChambers().get(batch.chamberId ?? '');
  return (
    <>
      {culture ? (
        <Pressable accessibilityRole="link" onPress={() => router.push(`/culture/${culture.id}`)}>
          <T color={t.tint}>
            Made with {culture.name} ({culture.type})
          </T>
        </Pressable>
      ) : null}
      {chamber ? (
        <Pressable accessibilityRole="link" onPress={() => router.push(`/chamber/${chamber.id}`)}>
          <T color={t.tint}>Kept in {chamber.name}</T>
        </Pressable>
      ) : null}
    </>
  );
}
