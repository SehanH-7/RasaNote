import { router } from 'expo-router';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { colors, radius, spacing } from '@/theme';

import { getRecipeSubtitle } from '../recipeBrowsing';
import type { RecipeSummary } from '../types';
import { RecipeImage } from './RecipeImage';

/** Opens Details with only the recipe ID. `memo` stops every card redrawing while typing. */
export const RecipeCard = memo(function RecipeCard({ recipe }: { recipe: RecipeSummary }) {
  const subtitle = getRecipeSubtitle(recipe);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[recipe.title, subtitle].filter(Boolean).join(', ')}
      accessibilityHint="Opens the recipe"
      onPress={() => router.push({ pathname: '/recipe/[id]', params: { id: recipe.id } })}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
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
  );
});

const styles = StyleSheet.create({
  card: {
    flex: 1,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  pressed: { opacity: 0.8 },
  text: { padding: spacing.sm, gap: spacing.xs },
});
