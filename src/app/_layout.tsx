import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Provider } from 'react-redux';

import { store } from '@/store/store';

export const unstable_settings = {
  anchor: '(app)',
};

/** Wraps every screen with the Redux store and separates the auth and app areas. */
export default function RootLayout() {
  return (
    <Provider store={store}>
      <StatusBar style="dark" />
      {/* Phase 2 protects these two groups with Stack.Protected. */}
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(app)" />
        <Stack.Screen name="(auth)" />
      </Stack>
    </Provider>
  );
}
