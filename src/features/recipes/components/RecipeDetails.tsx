import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { FavouriteButton } from '@/features/favourites/components/FavouriteButton';
import { JournalSection } from '@/features/journal/components/JournalSection';
import { createThemedStyles, radius, spacing } from '@/theme';

import { getRecipeSubtitle } from '../recipeBrowsing';
import type { Recipe } from '../types';
import { RecipeImage } from './RecipeImage';

/** Sections without any content are left out completely. */
export function RecipeDetails({ recipe }: { recipe: Recipe }) {
  const styles = useStyles();
  const { title, imageUrl, ingredients, instructions } = recipe;
  const subtitle = getRecipeSubtitle(recipe);

  return (
    <>
      <View style={styles.photo}>
        <RecipeImage url={imageUrl} aspectRatio={4 / 3} />
        <View style={styles.favourite}>
          <FavouriteButton recipe={recipe} />
        </View>
      </View>

      <View style={styles.titles}>
        <AppText variant="title">{title}</AppText>
        {subtitle ? <AppText color="textMuted">{subtitle}</AppText> : null}
      </View>

      <JournalSection recipeId={recipe.id} />

      {ingredients.length > 0 ? (
        <View style={styles.section}>
          <AppText variant="heading">Ingredients</AppText>
          <View style={styles.ingredients}>
            {/* An ingredient can appear twice, so the position is the key. */}
            {ingredients.map(({ name, measure }, index) => (
              <View key={index} style={[styles.ingredient, index > 0 && styles.divider]}>
                <AppText style={styles.fill}>{name}</AppText>
                {measure ? (
                  <AppText color="textMuted" style={styles.measure}>
                    {measure}
                  </AppText>
                ) : null}
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {instructions.length > 0 ? (
        <View style={styles.section}>
          <AppText variant="heading">Preparation</AppText>
          {instructions.map(({ text, number }, index) =>
            number === null ? (
              <AppText key={index} variant="label" accessibilityRole="header">
                {text}
              </AppText>
            ) : (
              <View key={index} style={styles.step}>
                <AppText variant="label" color="primary" style={styles.number}>
                  {`${number}.`}
                </AppText>
                <AppText style={styles.fill}>{text}</AppText>
              </View>
            ),
          )}
        </View>
      ) : null}
    </>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    photo: { overflow: 'hidden', borderRadius: radius.md },
    favourite: { position: 'absolute', top: spacing.xs, right: spacing.xs },
    titles: { gap: spacing.xs },
    section: { gap: spacing.md, marginTop: spacing.sm },
    ingredients: {
      paddingHorizontal: spacing.md,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.md,
      backgroundColor: colors.surface,
    },
    ingredient: { flexDirection: 'row', gap: spacing.md, paddingVertical: spacing.sm },
    divider: { borderTopWidth: 1, borderTopColor: colors.border },
    fill: { flex: 1 },
    measure: { flex: 1, textAlign: 'right' },
    step: { flexDirection: 'row', gap: spacing.sm },
    number: { minWidth: spacing.lg },
  }),
);
