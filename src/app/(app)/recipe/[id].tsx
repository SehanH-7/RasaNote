import { useLocalSearchParams } from 'expo-router';

import { Screen } from '@/components/Screen';
import { StateView } from '@/components/StateView';

/** Placeholder: Phase 3 loads the recipe with this ID from TheMealDB. */
export default function RecipeDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <Screen edges={['bottom', 'left', 'right']}>
      <StateView
        type="empty"
        icon="file-text"
        title={`Recipe ${id}`}
        message="Ingredients and instructions are added in Phase 3."
      />
    </Screen>
  );
}
