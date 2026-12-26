import { Platform, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Notice } from '@/components/Notice';
import { selectIsFavourite } from '@/features/favourites/favouritesSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { spacing } from '@/theme';

import { loadJournal, selectJournalStatus } from '../journalSlice';
import { RecipeNote } from './RecipeNote';
import { RecipePhoto } from './RecipePhoto';

const STORAGE_INFO =
  Platform.OS === 'web'
    ? 'Browser preview: photos are lost when the page is refreshed.'
    : 'Saved on this phone. RasaNote does not back it up or sync it.';

/** The user's own note and photo for a recipe. Only favourites can have them. */
export function JournalSection({ recipeId }: { recipeId: string }) {
  const dispatch = useAppDispatch();
  const isFavourite = useAppSelector((state) => selectIsFavourite(state, recipeId));
  const status = useAppSelector(selectJournalStatus);
  const userId = useAppSelector((state) => state.auth.user?.id);

  const retry = () => {
    if (userId !== undefined) {
      dispatch(loadJournal(userId));
    }
  };

  let content = <AppText color="textMuted">Loading your journal…</AppText>;
  if (!isFavourite) {
    content = (
      <AppText color="textMuted">
        Tap the heart to save this recipe and add your own note and photo.
      </AppText>
    );
  } else if (status === 'failed') {
    content = (
      <>
        <Notice type="error">Could not read your journal. It has not been deleted.</Notice>
        <Button label="Try again" variant="secondary" onPress={retry} />
      </>
    );
  } else if (status === 'ready' && userId !== undefined) {
    content = (
      <>
        <RecipePhoto recipeId={recipeId} userId={userId} />
        <RecipeNote recipeId={recipeId} />
        <AppText variant="caption" color="textMuted">
          {STORAGE_INFO}
        </AppText>
      </>
    );
  }

  return (
    <View style={styles.section}>
      <AppText variant="heading">My journal</AppText>
      {content}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.md, marginTop: spacing.sm },
});
