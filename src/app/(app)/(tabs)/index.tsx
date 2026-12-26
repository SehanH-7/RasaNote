import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { SearchField } from '@/components/SearchField';
import { StateView } from '@/components/StateView';
import { CategoryPicker } from '@/features/recipes/components/CategoryPicker';
import { RecipeGrid } from '@/features/recipes/components/RecipeGrid';
import { describeNoResults, describeResults } from '@/features/recipes/recipeBrowsing';
import { useRecipeBrowser } from '@/features/recipes/useRecipeBrowser';
import { spacing } from '@/theme';

export default function HomeScreen() {
  const browser = useRecipeBrowser();
  const { filter, recipes, errorMessage } = browser;

  const header = (
    <View style={styles.header}>
      <SearchField
        label="Search recipes by name"
        value={browser.inputText}
        onChangeText={browser.setInputText}
      />
      <CategoryPicker
        categories={browser.categories}
        selected={filter.category}
        onSelect={browser.setCategory}
      />
      {/* When the recipes fail too, the main "Try again" button reloads both. */}
      {browser.categoriesFailed && !errorMessage ? (
        <View style={styles.categoryError}>
          <AppText variant="caption" color="error">
            Could not load the categories.
          </AppText>
          <Button label="Reload categories" variant="secondary" onPress={browser.retryCategories} />
        </View>
      ) : null}
      {recipes?.length ? (
        <AppText color="textMuted" accessibilityLiveRegion="polite">
          {describeResults(recipes.length, filter)}
        </AppText>
      ) : null}
    </View>
  );

  let placeholder = <StateView type="loading" message="Loading recipes…" />;
  if (errorMessage) {
    placeholder = <StateView type="error" message={errorMessage} onRetry={browser.retry} />;
  } else if (recipes) {
    placeholder = (
      <StateView
        type="empty"
        icon="search"
        title="No recipes found"
        message={describeNoResults(filter)}
      />
    );
  }

  return (
    <Screen scrollable={false}>
      <RecipeGrid recipes={recipes ?? []} header={header} placeholder={placeholder} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { padding: spacing.sm, gap: spacing.md },
  categoryError: { gap: spacing.sm },
});
