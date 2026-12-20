import { Directory, File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';

import { makeId } from './ids';

/**
 * Lets the user take or choose a photo and copies it into the app's document
 * directory (picker results live in a cache folder the OS may clear).
 * Returns the stored URI, or null if cancelled.
 */
export async function pickPhoto(source: 'camera' | 'library'): Promise<string | null> {
  if (source === 'camera') {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) throw new Error('Camera access is needed to take a photo.');
  }
  const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.6, allowsEditing: false };
  const result =
    source === 'camera' ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
  if (result.canceled || !result.assets[0]) return null;
  const picked = result.assets[0].uri;
  if (Platform.OS === 'web') return picked;

  const dir = new Directory(Paths.document, 'photos');
  if (!dir.exists) dir.create({ intermediates: true });
  const ext = picked.split('.').pop()?.split('?')[0] || 'jpg';
  const dest = new File(dir, `${makeId(12)}.${ext}`);
  await new File(picked).copy(dest);
  return dest.uri;
}

export function deletePhoto(uri: string | undefined) {
  if (!uri || Platform.OS === 'web') return;
  try {
    const f = new File(uri);
    if (f.exists) f.delete();
  } catch {
    // Already gone; nothing to do.
  }
}
