import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Icon } from '@/components/Icon';
import { selectEntry, selectJournalStatus } from '@/features/journal/journalSlice';
import type { RecipeSummary } from '@/features/recipes/types';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { createThemedStyles, MIN_TOUCH_TARGET, useTheme } from '@/theme';

import { addFavourite, removeFavourite, selectIsFavourite } from '../favouritesSlice';

const CIRCLE_SIZE = 36;

/**
 * Heart that adds or removes a favourite. It changes only after the change is
 * saved, and offers to try again if saving fails. Removing also deletes the
 * recipe's note and photo, so it asks first when there are any.
 */
export function FavouriteButton({ recipe }: { recipe: RecipeSummary }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const dispatch = useAppDispatch();
  const isFavourite = useAppSelector((state) => selectIsFavourite(state, recipe.id));
  const entry = useAppSelector((state) => selectEntry(state, recipe.id));
  const isJournalReady = useAppSelector(selectJournalStatus) === 'ready';
  const [isConfirming, setIsConfirming] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Also ask when the journal is not loaded, because we cannot know if it has a note.
  const needsConfirm = isFavourite && (entry !== undefined || !isJournalReady);
  const journalContent = entry
    ? `Your ${[entry.noteText && 'note', entry.photoName && 'photo'].filter(Boolean).join(' and ')}`
    : 'Any note or photo you added';

  const toggle = async () => {
    setIsConfirming(false);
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
        onPress={needsConfirm ? () => setIsConfirming(true) : toggle}
        style={({ pressed }) => [styles.touchArea, pressed && styles.pressed]}
      >
        {/* Feather has no filled heart, so the circle is filled instead. */}
        <View style={[styles.circle, isFavourite && styles.selected]}>
          <Icon name="heart" size={20} color={isFavourite ? colors.onAccent : colors.primary} />
        </View>
      </Pressable>
      {isConfirming ? (
        <ConfirmDialog
          visible
          title="Remove from favourites?"
          message={`${journalContent} for ${recipe.title} will also be deleted. This cannot be undone.`}
          confirmLabel="Remove"
          onConfirm={toggle}
          onCancel={() => setIsConfirming(false)}
        />
      ) : null}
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

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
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
  }),
);
