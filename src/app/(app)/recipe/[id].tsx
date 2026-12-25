import { useLocalSearchParams } from 'expo-router';
import { useHeaderHeight } from 'expo-router/react-navigation';

import { Screen } from '@/components/Screen';
import { StateView } from '@/components/StateView';
import { RecipeDetails } from '@/features/recipes/components/RecipeDetails';
import { getRecipeErrorMessage, useGetRecipeQuery } from '@/services/recipesApi';

/** Receives only the recipe ID and loads the recipe itself. */
export default function RecipeDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const headerHeight = useHeaderHeight();
  const { currentData: recipe, error, isFetching, refetch } = useGetRecipeQuery(id);

  let content = <StateView type="loading" message="Loading recipe…" />;
  if (recipe) {
    content = <RecipeDetails recipe={recipe} />;
  } else if (recipe === null) {
    // The request worked, but TheMealDB has no recipe with this ID.
    content = (
      <StateView
        type="empty"
        icon="search"
        title="Recipe not found"
        message="It may have been removed. Go back and choose another recipe."
      />
    );
  } else if (error && !isFetching) {
    content = (
      <StateView type="error" message={getRecipeErrorMessage(error)} onRetry={refetch} />
    );
  }

  return (
    <Screen edges={['bottom', 'left', 'right']} avoidKeyboard headerHeight={headerHeight}>
      {content}
    </Screen>
  );
}
