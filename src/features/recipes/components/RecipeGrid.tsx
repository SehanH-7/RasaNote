import type { ReactElement } from 'react';
import { FlatList, StyleSheet, useWindowDimensions, View } from 'react-native';

import { MAX_CONTENT_WIDTH, spacing } from '@/theme';

import type { RecipeSummary } from '../types';
import { RecipeCard } from './RecipeCard';

const WIDE_SCREEN = 600;

type RecipeGridProps = {
  recipes: RecipeSummary[];
  header?: ReactElement;
  /** Shown under the header when there are no recipes: loading, error or empty. */
  placeholder: ReactElement;
};

/** Scrolling grid of recipe cards: two columns on phones and three on wider screens. */
export function RecipeGrid({ recipes, header, placeholder }: RecipeGridProps) {
  const { width } = useWindowDimensions();
  const columns = width >= WIDE_SCREEN ? 3 : 2;

  return (
    <FlatList
      // FlatList cannot change its column count, so a new key makes a new list.
      key={columns}
      data={recipes}
      numColumns={columns}
      keyExtractor={(recipe) => recipe.id}
      renderItem={({ item }) => (
        <View style={[styles.cell, { width: `${100 / columns}%` }]}>
          <RecipeCard recipe={item} />
        </View>
      )}
      ListHeaderComponent={header}
      ListEmptyComponent={placeholder}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
    />
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: 'center',
    // Together with the cell padding this gives the usual screen padding.
    padding: spacing.md - spacing.sm,
  },
  cell: { padding: spacing.sm },
});
