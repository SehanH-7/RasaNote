import * as ImagePicker from 'expo-image-picker';

export type PhotoSource = 'camera' | 'gallery';

export type PickedPhoto =
  | { type: 'picked'; uri: string }
  | { type: 'cancelled' }
  /** The phone stops asking after a few refusals. Then only its settings can change it. */
  | { type: 'denied'; canAskAgain: boolean };

const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.7 };

/**
 * Opens the camera or gallery. Only the camera needs permission, because the
 * phone's own photo picker shares nothing except the chosen photo. Fails if the
 * camera or gallery cannot be opened, for example on a phone without a camera.
 */
export async function pickPhoto(source: PhotoSource): Promise<PickedPhoto> {
  if (source === 'camera') {
    const { granted, canAskAgain } = await ImagePicker.requestCameraPermissionsAsync();
    if (!granted) {
      return { type: 'denied', canAskAgain };
    }
  }

  const result =
    source === 'camera'
      ? await ImagePicker.launchCameraAsync(options)
      : await ImagePicker.launchImageLibraryAsync(options);

  const photo = result.assets?.[0];
  return photo ? { type: 'picked', uri: photo.uri } : { type: 'cancelled' };
}
