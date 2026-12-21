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
import { daysBetween, fermentAge, formatDate, today } from '@/lib/dates';
import { ingredientLines, saltPercent } from '@/lib/ingredients';
import { confirmAction } from '@/lib/dialogs';
import { isEnded } from '@/lib/kinds';
import { deletePhoto } from '@/lib/photos';
import { planFor } from '@/lib/plan';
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
        <ReadingsSection batch={batch} />
        <LabelSection batch={batch} />
        <CostsSection batch={batch} />
        <ReviewSection batch={batch} />

        <Button title="Delete batch" icon="trash-outline" variant="danger" onPress={remove} />
      </Screen>
    </>
  );
}

const BOLD = { fontWeight: '600' } as const;

/** Dates, countdown and the original ingredients, laid out as a batch record. */
function Timeline({ batch }: { batch: Batch }) {
  const t = useTheme();
  const ended = isEnded(batch.status);
  const plan = !ended && batch.plannedDays ? planFor(batch.startDate, batch.plannedDays) : null;
  const percent = saltPercent(batch.ingredients, batch.saltBaseLine, batch.saltLine);
  const day = daysBetween(batch.startDate, today());

  return (
    <Card>
      <DateLine label="Started" date={batch.startDate} />
      {ended ? (
        <>
          <DateLine label="Ended" date={batch.endDate} />
          <T muted>Ran for {fermentAge(batch.startDate, batch.endDate)}.</T>
        </>
      ) : (
        <>
          <T>
            <T style={BOLD}>Today </T>
            {formatDate(today())}
            {day > 0 ? ` (day ${day})` : ''}
          </T>
          {plan ? (
            <>
              <DateLine label="Proposed refrigeration" date={plan.refrigerationDate} />
              <T variant="heading" color={plan.remaining < 0 ? t.danger : t.tint}>
                {plan.countdown}
              </T>
            </>
          ) : (
            <T variant="small" muted>
              Add a planned fermentation period (Edit) to see the proposed refrigeration date.
            </T>
          )}
        </>
      )}

      {batch.ingredients ? (
        <View style={{ gap: 2, marginTop: Spacing.sm }}>
          <T style={BOLD}>Original ingredients</T>
          {ingredientLines(batch.ingredients).map((line, i) => (
            <T key={i} selectable>
              {line}
              {percent !== null && line === batch.saltLine ? ` (${percent.toFixed(2)}%)` : ''}
            </T>
          ))}
        </View>
      ) : null}

      {plan ? <T style={{ marginTop: Spacing.sm }}>{plan.advice}</T> : null}
    </Card>
  );
}

function DateLine({ label, date }: { label: string; date?: string }) {
  return (
    <T>
      <T style={BOLD}>{label} </T>
      {formatDate(date)}
    </T>
  );
}
