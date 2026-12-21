import { Image } from 'expo-image';
import { Pressable, View } from 'react-native';

import { Button, Row, Section, T } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { confirmAction, errorMessage, notify } from '@/lib/dialogs';
import { deletePhoto, pickPhoto } from '@/lib/photos';
import { useStore } from '@/lib/store';
import type { Batch } from '@/lib/types';

export function PhotosSection({ batch }: { batch: Batch }) {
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
