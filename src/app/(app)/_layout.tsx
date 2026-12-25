import { Stack } from 'expo-router';

import { colors } from '@/theme';

// Opening a recipe link directly still puts the tabs underneath, so "back" works.
export const unstable_settings = {
  anchor: '(tabs)',
};

/** Details sits above the tabs, so Home and Favourites can both open it. */
export default function AppLayout() {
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
