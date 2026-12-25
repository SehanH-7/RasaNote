import type { ComponentProps } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import {
  createThemedStyles,
  MIN_TOUCH_TARGET,
  radius,
  spacing,
  typography,
  useTheme,
} from '@/theme';

import { AppText } from './AppText';

export type TextFieldProps = ComponentProps<typeof TextInput> & {
  label: string;
  error?: string;
};

/** Text input with a visible label and an optional validation message. */
export function TextField({ label, error, style, ...props }: TextFieldProps) {
  const styles = useStyles();
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      <AppText variant="label">{label}</AppText>
      <TextInput
        accessibilityLabel={label}
        accessibilityHint={error}
        placeholderTextColor={colors.textMuted}
        style={[styles.input, error ? styles.inputError : null, style]}
        {...props}
      />
      {error ? (
        <AppText variant="caption" color="error" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    container: { gap: spacing.xs },
    input: {
      ...typography.body,
      minHeight: MIN_TOUCH_TARGET,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.sm,
      backgroundColor: colors.surface,
      color: colors.text,
    },
    inputError: { borderColor: colors.error },
  }),
);
