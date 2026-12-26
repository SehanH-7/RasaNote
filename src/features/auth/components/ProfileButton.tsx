import { router } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/AppText';
import { Icon } from '@/components/Icon';
import { useAppSelector } from '@/store/hooks';
import { MIN_TOUCH_TARGET, spacing, useTheme } from '@/theme';

/** Shows the user's name in the header and opens their profile. */
export function ProfileButton() {
  const { colors } = useTheme();
  const user = useAppSelector((state) => state.auth.user);

  if (!user) {
    return null;
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${user.firstName}, open profile`}
      onPress={() => router.push('/profile')}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <AppText variant="label" color="primary" numberOfLines={1} style={styles.name}>
        {user.firstName}
      </AppText>
      <Icon name="user" color={colors.primary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: MIN_TOUCH_TARGET,
    minWidth: MIN_TOUCH_TARGET,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  pressed: { opacity: 0.6 },
  name: { maxWidth: 160 },
});
