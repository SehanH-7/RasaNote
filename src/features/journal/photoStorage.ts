import { Directory, File, Paths } from 'expo-file-system';

/**
 * Keeps our own copy of each photo in the app's document folder. The file from
 * the camera or gallery picker is only temporary, and the phone may delete it.
 */
const folderFor = (userId: number) =>
  new Directory(Paths.document, 'journal-photos', String(userId));

const fileFor = (userId: number, name: string) => new File(folderFor(userId), name);

/** Copies a picked photo and returns the new file name. The original is never changed. */
export async function savePhoto(userId: number, pickedUri: string): Promise<string> {
  const extension = /\.(\w+)$/.exec(pickedUri)?.[1] ?? 'jpg';
  const random = Math.random().toString(36).slice(2, 8);
  const name = `${Date.now()}-${random}.${extension}`;

  folderFor(userId).create({ intermediates: true, idempotent: true });
  try {
    await new File(pickedUri).copy(fileFor(userId, name));
  } catch (error) {
    // For example, a full phone can leave half a file behind.
    await deletePhoto(userId, name);
    throw error;
  }
  return name;
}

/** The address to show the photo from, or null if the file is missing. */
export function getPhotoUri(userId: number, name: string): string | null {
  const file = fileFor(userId, name);
  return file.exists ? file.uri : null;
}

/**
 * Deletes only our copy, never the photo in the gallery. A file that cannot be
 * deleted is left behind, because the journal no longer uses it.
 */
export async function deletePhoto(userId: number, name: string): Promise<void> {
  try {
    const file = fileFor(userId, name);
    if (file.exists) {
      file.delete();
    }
  } catch {
    // Nothing the user can do about it.
  }
}
