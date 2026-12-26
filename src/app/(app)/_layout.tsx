import { Stack } from 'expo-router';
import { useEffect } from 'react';

import { loadFavourites } from '@/features/favourites/favouritesSlice';
import { loadJournal } from '@/features/journal/journalSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useTheme } from '@/theme';

// Opening a recipe link directly still puts the tabs underneath, so "back" works.
export const unstable_settings = {
  anchor: '(tabs)',
};

/** Details sits above the tabs, so Home and Favourites can both open it. */
export default function AppLayout() {
  const { colors } = useTheme();
  const dispatch = useAppDispatch();
  const userId = useAppSelector((state) => state.auth.user?.id);

  // This layout only opens for a signed-in user, after login or a restored session.
  useEffect(() => {
    if (userId !== undefined) {
      dispatch(loadFavourites(userId));
      dispatch(loadJournal(userId));
    }
  }, [dispatch, userId]);

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.primary,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="(tabs)" options={{ title: 'RasaNote', headerShown: false }} />
      <Stack.Screen name="recipe/[id]" options={{ title: 'Recipe' }} />
      <Stack.Screen name="profile" options={{ title: 'Profile' }} />
    </Stack>
  );
}
