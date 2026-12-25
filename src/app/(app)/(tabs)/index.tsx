import { router } from 'expo-router';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { StateView } from '@/components/StateView';

/** Placeholder: Phase 3 replaces this with the recipe list and search. */
export default function HomeScreen() {
  return (
    <Screen>
      <StateView
        type="empty"
        icon="book-open"
        title="Discover recipes"
        message="Recipes from TheMealDB are added in Phase 3."
      />
      <Button
        label="Open sample recipe"
        onPress={() => router.push({ pathname: '/recipe/[id]', params: { id: '52772' } })}
      />
      <Button label="Go to login" variant="secondary" onPress={() => router.push('/login')} />
    </Screen>
  );
}
