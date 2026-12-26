import { router } from 'expo-router';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { FavouriteButton } from '@/features/favourites/components/FavouriteButton';
import { createThemedStyles, radius, spacing } from '@/theme';

import { getRecipeSubtitle } from '../recipeBrowsing';
import type { RecipeSummary } from '../types';
import { RecipeImage } from './RecipeImage';

/** Opens Details with only the recipe ID. `memo` stops every card redrawing while typing. */
export const RecipeCard = memo(function RecipeCard({ recipe }: { recipe: RecipeSummary }) {
  const styles = useStyles();
  const subtitle = getRecipeSubtitle(recipe);

  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={[recipe.title, subtitle].filter(Boolean).join(', ')}
        accessibilityHint="Opens the recipe"
        onPress={() => router.push({ pathname: '/recipe/[id]', params: { id: recipe.id } })}
        style={({ pressed }) => [styles.link, pressed && styles.pressed]}
      >
        <RecipeImage url={recipe.imageUrl} />
        <View style={styles.text}>
          <AppText variant="label" numberOfLines={2}>
            {recipe.title}
          </AppText>
          {subtitle ? (
            <AppText variant="caption" color="textMuted" numberOfLines={2}>
              {subtitle}
            </AppText>
          ) : null}
        </View>
      </Pressable>
      {/* Beside the link, not inside it, so tapping the heart never opens the recipe. */}
      <View style={styles.favourite}>
        <FavouriteButton recipe={recipe} />
      </View>
    </View>
  );
});

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    card: {
      flex: 1,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.md,
      backgroundColor: colors.surface,
    },
    link: { flex: 1 },
    pressed: { opacity: 0.8 },
    favourite: { position: 'absolute', top: 0, right: 0 },
    text: { padding: spacing.sm, gap: spacing.xs },
  }),
);
