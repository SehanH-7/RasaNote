import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { spacing, useTheme } from '@/theme';

import { AppText } from './AppText';
import { Button } from './Button';
import { Icon, type IconName } from './Icon';

type StateViewProps =
  | { type: 'loading'; message?: string }
  | { type: 'empty'; title: string; message?: string; icon?: IconName }
  | { type: 'error'; message: string; onRetry: () => void };

/** One consistent look for the loading, empty and error states of every screen. */
export function StateView(props: StateViewProps) {
  const { colors } = useTheme();

  if (props.type === 'loading') {
    const message = props.message ?? 'Loading…';
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={colors.primary} accessibilityLabel={message} />
        <AppText color="textMuted">{message}</AppText>
      </View>
    );
  }

  if (props.type === 'error') {
    return (
      <View style={styles.container}>
        <Icon name="alert-circle" size={48} color={colors.error} />
        <AppText variant="heading">Something went wrong</AppText>
        <AppText color="textMuted" style={styles.centered}>
          {props.message}
        </AppText>
        <Button label="Try again" onPress={props.onRetry} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Icon name={props.icon ?? 'inbox'} size={48} color={colors.accent} />
      <AppText variant="heading" style={styles.centered}>
        {props.title}
      </AppText>
      {props.message ? (
        <AppText color="textMuted" style={styles.centered}>
          {props.message}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    gap: spacing.md,
  },
  centered: { textAlign: 'center' },
});
