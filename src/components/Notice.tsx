import type { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/theme';

import { AppText } from './AppText';
import { Icon } from './Icon';

type NoticeProps = PropsWithChildren<{ type?: 'info' | 'error' }>;

/** Boxed message for information or a form-level error. */
export function Notice({ type = 'info', children }: NoticeProps) {
  const isError = type === 'error';
  const color = isError ? 'error' : 'primary';

  return (
    <View
      style={[styles.box, { borderColor: colors[color] }]}
      accessibilityRole={isError ? 'alert' : undefined}
      accessibilityLiveRegion="polite"
    >
      <Icon name={isError ? 'alert-circle' : 'info'} size={20} color={colors[color]} />
      <AppText variant="caption" color={isError ? 'error' : 'text'} style={styles.text}>
        {children}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.md,
    borderWidth: 1,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
  },
  text: { flex: 1 },
});
