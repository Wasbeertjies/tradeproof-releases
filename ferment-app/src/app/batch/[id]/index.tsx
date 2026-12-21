import { Image } from 'expo-image';
import { Link, Stack, router, useLocalSearchParams } from 'expo-router';
import { Pressable, View } from 'react-native';

import { QrCode } from '@/components/qr-code';
import { Button, Card, Empty, Icon, InfoRow, Row, Screen, Section, T } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { fermentAge, formatDate, today } from '@/lib/dates';
import { confirmAction, errorMessage, notify } from '@/lib/dialogs';
import { printLabel, shareLabel } from '@/lib/labels';
import { deletePhoto, pickPhoto } from '@/lib/photos';
import { labelText } from '@/lib/qr';
import { useStore } from '@/lib/store';
import type { Batch } from '@/lib/types';

export default function BatchScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getBatch, ready } = useStore();
  const batch = getBatch(String(id).toUpperCase());

  if (!ready) return <Screen>{null}</Screen>;
  if (!batch) {
    return (
      <Screen>
        <Empty icon="help-circle-outline" title="Not found" body={`No ferment with code ${id} on this phone.`} />
      </Screen>
    );
  }
  return <BatchDetail batch={batch} />;
}

function BatchDetail({ batch }: { batch: Batch }) {
  const t = useTheme();
  const { updateBatch, deleteBatch } = useStore();
  const done = !!batch.endDate;

  const remove = async () => {
    if (!(await confirmAction('Delete this ferment?', 'Its photos and notes will be removed from this phone.', 'Delete', true))) return;
    batch.photos.forEach(deletePhoto);
    deleteBatch(batch.id);
    router.back();
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: batch.name,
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
          <T variant="title">{batch.name}</T>
          {batch.kind ? <T muted>{batch.kind}</T> : null}
        </View>

        <Card style={{ alignItems: 'center', paddingVertical: Spacing.xl }}>
          <T variant="label" muted>
            {done ? 'Fermented for' : 'Fermenting for'}
          </T>
          <T variant="title" color={done ? t.textSecondary : t.tint} style={{ fontSize: 34 }}>
            {fermentAge(batch.startDate, batch.endDate)}
          </T>
          <T muted>
            Started {formatDate(batch.startDate)}
            {done ? ` · finished ${formatDate(batch.endDate)}` : ''}
          </T>
        </Card>

        <Photos batch={batch} />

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

        <Label batch={batch} />

        <Section title={done ? 'Finished' : 'When it’s done'}>
          {done ? (
            <Button title="Still fermenting" icon="refresh" variant="secondary" onPress={() => updateBatch(batch.id, { endDate: undefined })} />
          ) : (
            <Button title="Mark finished today" icon="checkmark-done" onPress={() => updateBatch(batch.id, { endDate: today() })} />
          )}
          <Button title="Delete" icon="trash-outline" variant="danger" onPress={remove} />
        </Section>
      </Screen>
    </>
  );
}

function Photos({ batch }: { batch: Batch }) {
  const t = useTheme();
  const { updateBatch } = useStore();

  const add = async (source: 'camera' | 'library') => {
    try {
      const uri = await pickPhoto(source);
      if (uri) updateBatch(batch.id, { photos: [uri, ...batch.photos] });
    } catch (e) {
      notify('Photo', errorMessage(e));
    }
  };

  const remove = async (uri: string) => {
    if (!(await confirmAction('Delete photo?', 'This removes it from the app.', 'Delete', true))) return;
    deletePhoto(uri);
    updateBatch(batch.id, { photos: batch.photos.filter((p) => p !== uri) });
  };

  return (
    <Section title={`Photos${batch.photos.length ? ` (${batch.photos.length})` : ''}`}>
      {batch.photos.length ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm }}>
          {batch.photos.map((uri, i) => (
            <Pressable
              key={uri}
              onLongPress={() => remove(uri)}
              accessibilityHint="Long-press to delete"
              style={{ width: i === 0 ? '100%' : '31.5%', aspectRatio: i === 0 ? 4 / 3 : 1 }}>
              <Image source={{ uri }} style={{ flex: 1, borderRadius: Radius.sm, backgroundColor: t.chip }} contentFit="cover" />
            </Pressable>
          ))}
        </View>
      ) : null}
      <Row>
        <Button title="Take photo" icon="camera-outline" onPress={() => add('camera')} style={{ flex: 1 }} />
        <Button title="Gallery" icon="images-outline" variant="secondary" onPress={() => add('library')} style={{ flex: 1 }} />
      </Row>
      {batch.photos.length ? (
        <T variant="small" muted>
          Long-press a photo to delete it. Photos stay on this phone; they are not in the QR code.
        </T>
      ) : null}
    </Section>
  );
}

function Label({ batch }: { batch: Batch }) {
  const text = labelText(batch);
  const run = async (fn: () => Promise<void>) => {
    try {
      await fn();
    } catch (e) {
      notify('Label', errorMessage(e));
    }
  };
  return (
    <Section title="Jar label">
      <Card style={{ alignItems: 'center' }}>
        <View style={{ backgroundColor: '#fff', padding: Spacing.sm, borderRadius: Radius.sm }}>
          <QrCode value={text} size={220} />
        </View>
        <T variant="small" muted style={{ textAlign: 'center' }}>
          Any phone camera shows this when scanned:
        </T>
        <Card style={{ alignSelf: 'stretch' }}>
          <T variant="small" selectable>
            {text}
          </T>
        </Card>
        <Row style={{ flexWrap: 'wrap', justifyContent: 'center' }}>
          <Button title="Print" icon="print-outline" onPress={() => run(() => printLabel(batch))} />
          <Button title="Share PDF" icon="share-outline" variant="secondary" onPress={() => run(() => shareLabel(batch))} />
        </Row>
        <T variant="small" muted style={{ textAlign: 'center' }}>
          If you change the name, date or ingredients, print a new label.
        </T>
      </Card>
      <InfoRow label="Code" value={batch.id} />
    </Section>
  );
}
