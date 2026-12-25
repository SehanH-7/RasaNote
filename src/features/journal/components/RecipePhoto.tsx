import { useState } from 'react';
import { Image, Linking, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Notice } from '@/components/Notice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { colors, radius, spacing } from '@/theme';

import { savePhoto, selectEntry } from '../journalSlice';
import { pickPhoto, type PhotoSource } from '../photoPicker';
import { getPhotoUri } from '../photoStorage';

type Problem = { message: string; canOpenSettings?: boolean };

/** Shows the user's photo, or lets them take or choose one. */
export function RecipePhoto({ recipeId, userId }: { recipeId: string; userId: number }) {
  const dispatch = useAppDispatch();
  const photoName = useAppSelector((state) => selectEntry(state, recipeId)?.photoName ?? null);
  const [busyWith, setBusyWith] = useState<PhotoSource | null>(null);
  const [problem, setProblem] = useState<Problem | null>(null);

  /** Returns what went wrong, or null if the photo was saved or the user cancelled. */
  const add = async (source: PhotoSource): Promise<Problem | null> => {
    const picked = await pickPhoto(source).catch(() => null);
    if (!picked) {
      return {
        message:
          source === 'camera'
            ? 'Could not open the camera. You can choose a photo from your gallery instead.'
            : 'Could not open your photos. Please try again.',
      };
    }
    if (picked.type === 'denied') {
      return {
        message: picked.canAskAgain
          ? 'RasaNote needs your permission to use the camera. You can also choose a photo from your gallery.'
          : 'The camera is turned off for RasaNote. Allow it in your phone’s settings, or choose a photo from your gallery.',
        canOpenSettings: !picked.canAskAgain,
      };
    }
    if (picked.type === 'cancelled') {
      return null;
    }
    const result = await dispatch(savePhoto({ recipeId, pickedUri: picked.uri }));
    return savePhoto.fulfilled.match(result)
      ? null
      : { message: result.payload ?? 'Something went wrong.' };
  };

  const start = async (source: PhotoSource) => {
    setProblem(null);
    setBusyWith(source);
    setProblem(await add(source));
    setBusyWith(null);
  };

  const uri = photoName ? getPhotoUri(userId, photoName) : null;

  if (uri) {
    return (
      <Image
        source={{ uri }}
        accessible
        accessibilityLabel="My photo of this recipe"
        resizeMode="cover"
        style={styles.photo}
      />
    );
  }

  return (
    <>
      <View style={styles.actions}>
        <View style={styles.action}>
          <Button
            label="Take photo"
            variant="secondary"
            loading={busyWith === 'camera'}
            disabled={busyWith !== null}
            onPress={() => start('camera')}
          />
        </View>
        <View style={styles.action}>
          <Button
            label="Choose photo"
            variant="secondary"
            loading={busyWith === 'gallery'}
            disabled={busyWith !== null}
            onPress={() => start('gallery')}
          />
        </View>
      </View>
      {problem ? <Notice type="error">{problem.message}</Notice> : null}
      {problem?.canOpenSettings ? (
        <Button label="Open settings" variant="secondary" onPress={() => Linking.openSettings()} />
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  photo: {
    width: '100%',
    aspectRatio: 4 / 3,
    borderRadius: radius.md,
    backgroundColor: colors.border,
  },
  actions: { flexDirection: 'row', gap: spacing.md },
  action: { flex: 1 },
});
