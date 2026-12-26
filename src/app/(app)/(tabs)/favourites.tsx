import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Screen } from '@/components/Screen';
import { StateView } from '@/components/StateView';
import {
  loadFavourites,
  selectFavourites,
  selectFavouritesStatus,
} from '@/features/favourites/favouritesSlice';
import { RecipeGrid } from '@/features/recipes/components/RecipeGrid';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { spacing } from '@/theme';

/** Shows the saved card details, so the list also opens without internet. */
export default function FavouritesScreen() {
  const dispatch = useAppDispatch();
  const favourites = useAppSelector(selectFavourites);
  const status = useAppSelector(selectFavouritesStatus);
  const userId = useAppSelector((state) => state.auth.user?.id);

  const retry = () => {
    if (userId !== undefined) {
      dispatch(loadFavourites(userId));
    }
  };

  let placeholder = <StateView type="loading" message="Loading favourites…" />;
  if (status === 'failed') {
    placeholder = (
      <StateView
        type="error"
        message="Could not read your saved favourites. They have not been deleted."
        onRetry={retry}
      />
    );
  } else if (status === 'ready') {
    placeholder = (
      <StateView
        type="empty"
        icon="heart"
        title="No favourites yet"
        message="Tap the heart on a recipe to save it here."
      />
    );
  }

  const header =
    favourites.length > 0 ? (
      <View style={styles.header}>
        <AppText color="textMuted" accessibilityLiveRegion="polite">
          {favourites.length === 1 ? '1 saved recipe' : `${favourites.length} saved recipes`}
        </AppText>
      </View>
    ) : undefined;

  return (
    <Screen scrollable={false}>
      <RecipeGrid recipes={favourites} header={header} placeholder={placeholder} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { padding: spacing.sm },
});
