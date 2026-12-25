import { Screen } from '@/components/Screen';
import { StateView } from '@/components/StateView';

/** Placeholder: Phase 4 lists the saved recipes here. */
export default function FavouritesScreen() {
  return (
    <Screen>
      <StateView
        type="empty"
        icon="heart"
        title="No favourites yet"
        message="Saving recipes is added in Phase 4."
      />
    </Screen>
  );
}
