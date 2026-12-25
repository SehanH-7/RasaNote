import { useState } from 'react';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Notice } from '@/components/Notice';
import { Screen } from '@/components/Screen';
import { ThemePicker } from '@/features/appearance/components/ThemePicker';
import { logout } from '@/features/auth/authSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

export default function ProfileScreen() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [failed, setFailed] = useState(false);

  // After a successful logout, the route guards in the root layout open Login.
  const onLogout = async () => {
    setIsLoggingOut(true);
    setFailed(false);
    const result = await dispatch(logout());
    if (logout.rejected.match(result)) {
      setFailed(true);
      setIsLoggingOut(false);
    }
  };

  if (!user) {
    return null;
  }

  return (
    <Screen edges={['bottom', 'left', 'right']}>
      <AppText variant="title">{`${user.firstName} ${user.lastName}`}</AppText>
      <AppText color="textMuted">{`Username: ${user.username}`}</AppText>
      <AppText color="textMuted">{`Email: ${user.email}`}</AppText>
      <ThemePicker />
      {failed ? <Notice type="error">Could not log out. Please try again.</Notice> : null}
      <Button label="Log out" variant="secondary" loading={isLoggingOut} onPress={onLogout} />
    </Screen>
  );
}
