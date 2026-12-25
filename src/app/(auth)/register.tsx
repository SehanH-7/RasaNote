import { router } from 'expo-router';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { StateView } from '@/components/StateView';

/** Placeholder: Phase 2 adds the registration form. */
export default function RegisterScreen() {
  return (
    <Screen edges={['top', 'bottom', 'left', 'right']}>
      <StateView
        type="empty"
        icon="user-plus"
        title="Create an account"
        message="The registration form is added in Phase 2."
      />
      <Button label="Back to login" onPress={() => router.dismissTo('/login')} />
    </Screen>
  );
}
