import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';

import { MIN_TOUCH_TARGET, radius, spacing, useTheme, type ColorName } from '@/theme';

import { AppText } from './AppText';

export type ButtonVariant = 'primary' | 'secondary' | 'danger';

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
};

const variantColors: Record<
  ButtonVariant,
  { background: ColorName; border: ColorName; text: ColorName }
> = {
  primary: { background: 'primary', border: 'primary', text: 'onPrimary' },
  secondary: { background: 'surface', border: 'primary', text: 'primary' },
  danger: { background: 'error', border: 'error', text: 'onError' },
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
}: ButtonProps) {
  const { colors } = useTheme();
  const isDisabled = disabled || loading;
  const { background, border, text } = variantColors[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      aria-disabled={isDisabled}
      aria-busy={loading}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: colors[background], borderColor: colors[border] },
        pressed && styles.pressed,
        isDisabled && styles.disabled,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors[text]} />
      ) : (
        <AppText variant="label" color={text} style={styles.label}>
          {label}
        </AppText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { textAlign: 'center' },
  pressed: { opacity: 0.8 },
  disabled: { opacity: 0.5 },
});
