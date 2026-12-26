/**
 * Web preview: expo-file-system does not work in browsers, so photos are kept
 * in memory only. After the page is refreshed, they show as missing.
 */
const photos = new Map<string, string>();

const keyFor = (userId: number, name: string) => `${userId}/${name}`;

export async function savePhoto(userId: number, pickedUri: string): Promise<string> {
  const name = `${Date.now()}-${photos.size}.jpg`;
  photos.set(keyFor(userId, name), pickedUri);
  return name;
}

export function getPhotoUri(userId: number, name: string): string | null {
  return photos.get(keyFor(userId, name)) ?? null;
}

export async function deletePhoto(userId: number, name: string): Promise<void> {
  photos.delete(keyFor(userId, name));
}
