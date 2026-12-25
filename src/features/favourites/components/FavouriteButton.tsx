import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Icon } from '@/components/Icon';
import type { RecipeSummary } from '@/features/recipes/types';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { colors, MIN_TOUCH_TARGET } from '@/theme';

import { addFavourite, removeFavourite, selectIsFavourite } from '../favouritesSlice';

const CIRCLE_SIZE = 36;

/**
 * Heart that adds or removes a favourite. It changes only after the change is
 * saved, and offers to try again if saving fails.
 */
export function FavouriteButton({ recipe }: { recipe: RecipeSummary }) {
  const dispatch = useAppDispatch();
  const isFavourite = useAppSelector((state) => selectIsFavourite(state, recipe.id));
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const toggle = async () => {
    setErrorMessage(null);
    setIsSaving(true);
    const result = isFavourite
      ? await dispatch(removeFavourite(recipe.id))
      : await dispatch(addFavourite(recipe));
    setIsSaving(false);
    if (result.meta.requestStatus === 'rejected') {
      setErrorMessage(
        typeof result.payload === 'string' ? result.payload : 'Something went wrong.',
      );
    }
  };

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          isFavourite
            ? `Remove ${recipe.title} from favourites`
            : `Add ${recipe.title} to favourites`
        }
        aria-busy={isSaving}
        disabled={isSaving}
        onPress={toggle}
        style={({ pressed }) => [styles.touchArea, pressed && styles.pressed]}
      >
        {/* Feather has no filled heart, so the circle is filled instead. */}
        <View style={[styles.circle, isFavourite && styles.selected]}>
          <Icon name="heart" size={20} color={isFavourite ? colors.surface : colors.primary} />
        </View>
      </Pressable>
      {errorMessage ? (
        <ConfirmDialog
          visible
          title="Favourites not updated"
          message={errorMessage}
          confirmLabel="Try again"
          confirmVariant="primary"
          onConfirm={toggle}
          onCancel={() => setErrorMessage(null)}
        />
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  touchArea: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.6 },
  circle: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: CIRCLE_SIZE / 2,
    backgroundColor: colors.surface,
  },
  selected: { borderColor: colors.accent, backgroundColor: colors.accent },
});
