import { useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Notice } from '@/components/Notice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { spacing } from '@/theme';

import { removePhoto, savePhoto, selectEntry } from '../journalSlice';
import { pickPhoto, type PhotoSource } from '../photoPicker';
import { getPhotoUri } from '../photoStorage';
import { PhotoPreview } from './PhotoPreview';

type Problem = { message: string; canOpenSettings?: boolean };

/** Shows the user's photo, and lets them add, change or remove it. */
export function RecipePhoto({ recipeId, userId }: { recipeId: string; userId: number }) {
  const dispatch = useAppDispatch();
  const photoName = useAppSelector((state) => selectEntry(state, recipeId)?.photoName ?? null);
  const [isChanging, setIsChanging] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [busyWith, setBusyWith] = useState<PhotoSource | 'remove' | null>(null);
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
    if (savePhoto.rejected.match(result)) {
      return { message: result.payload ?? 'Something went wrong.' };
    }
    setIsChanging(false);
    return null;
  };

  const remove = async (): Promise<Problem | null> => {
    setIsConfirming(false);
    const result = await dispatch(removePhoto(recipeId));
    return removePhoto.rejected.match(result)
      ? { message: result.payload ?? 'Something went wrong.' }
      : null;
  };

  const run = async (action: PhotoSource | 'remove') => {
    setProblem(null);
    setBusyWith(action);
    setProblem(action === 'remove' ? await remove() : await add(action));
    setBusyWith(null);
  };

  const cancelChange = () => {
    setProblem(null);
    setIsChanging(false);
  };

  const isBusy = busyWith !== null;

  return (
    <>
      {photoName ? <PhotoPreview uri={getPhotoUri(userId, photoName)} /> : null}

      {photoName && !isChanging ? (
        <View style={styles.actions}>
          <View style={styles.action}>
            <Button
              label="Remove photo"
              variant="secondary"
              loading={busyWith === 'remove'}
              onPress={() => setIsConfirming(true)}
            />
          </View>
          <View style={styles.action}>
            <Button
              label="Change photo"
              variant="secondary"
              disabled={isBusy}
              onPress={() => setIsChanging(true)}
            />
          </View>
        </View>
      ) : (
        <View style={styles.actions}>
          <View style={styles.action}>
            <Button
              label="Take photo"
              variant="secondary"
              loading={busyWith === 'camera'}
              disabled={isBusy}
              onPress={() => run('camera')}
            />
          </View>
          <View style={styles.action}>
            <Button
              label="Choose photo"
              variant="secondary"
              loading={busyWith === 'gallery'}
              disabled={isBusy}
              onPress={() => run('gallery')}
            />
          </View>
        </View>
      )}

      {problem ? <Notice type="error">{problem.message}</Notice> : null}
      {problem?.canOpenSettings ? (
        <Button label="Open settings" variant="secondary" onPress={() => Linking.openSettings()} />
      ) : null}
      {photoName && isChanging ? (
        <Button label="Cancel" variant="secondary" disabled={isBusy} onPress={cancelChange} />
      ) : null}

      <ConfirmDialog
        visible={isConfirming}
        title="Remove this photo?"
        message="It will be deleted from RasaNote. A photo in your gallery is not affected."
        confirmLabel="Remove"
        onConfirm={() => run('remove')}
        onCancel={() => setIsConfirming(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', gap: spacing.md },
  action: { flex: 1 },
});
