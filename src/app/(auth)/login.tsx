import { router } from 'expo-router';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { StateView } from '@/components/StateView';

/** Placeholder: Phase 2 adds the login form. */
export default function LoginScreen() {
  return (
    <Screen edges={['top', 'bottom', 'left', 'right']}>
      <StateView
        type="empty"
        icon="log-in"
        title="Welcome to RasaNote"
        message="The login form is added in Phase 2."
      />
      <Button label="Go to Home" onPress={() => router.replace('/')} />
      <Button
        label="Create an account"
        variant="secondary"
        onPress={() => router.push('/register')}
      />
    </Screen>
  );
}
