import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Provider } from 'react-redux';

import { Screen } from '@/components/Screen';
import { StateView } from '@/components/StateView';
import { restoreSession } from '@/features/auth/authSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { store } from '@/store/store';

export default function RootLayout() {
  return (
    <Provider store={store}>
      <StatusBar style="dark" />
      <RootNavigator />
    </Provider>
  );
}

/**
 * Chooses between the auth and app areas. When the status changes after login
 * or logout, the guards move the user to the right area automatically.
 */
function RootNavigator() {
  const dispatch = useAppDispatch();
  const status = useAppSelector((state) => state.auth.status);

  useEffect(() => {
    dispatch(restoreSession());
  }, [dispatch]);

  if (status === 'restoring') {
    return (
      <Screen>
        <StateView type="loading" message="Opening RasaNote…" />
      </Screen>
    );
  }

  const isSignedIn = status === 'signedIn';

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={isSignedIn} redirectTo="(auth)">
        <Stack.Screen name="(app)" />
      </Stack.Protected>
      <Stack.Protected guard={!isSignedIn} redirectTo="(app)">
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
    </Stack>
  );
}
