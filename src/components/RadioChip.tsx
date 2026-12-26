import { Pressable, StyleSheet } from 'react-native';

import { createThemedStyles, MIN_TOUCH_TARGET, radius, spacing, useTheme } from '@/theme';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

type RadioChipProps = {
  label: string;
  icon?: IconName;
  isSelected: boolean;
  onPress: () => void;
};

/** One choice in a group where exactly one is chosen. The parent needs `role="radiogroup"`. */
export function RadioChip({ label, icon, isSelected, onPress }: RadioChipProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const color = isSelected ? 'onPrimary' : 'primary';

  return (
    <Pressable
      role="radio"
      aria-checked={isSelected}
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        isSelected && styles.selected,
        pressed && styles.pressed,
      ]}
    >
      {icon ? <Icon name={icon} size={20} color={colors[color]} /> : null}
      <AppText variant="label" color={color}>
        {label}
      </AppText>
    </Pressable>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    chip: {
      flexDirection: 'row',
      gap: spacing.sm,
      minWidth: MIN_TOUCH_TARGET,
      minHeight: MIN_TOUCH_TARGET,
      paddingHorizontal: spacing.md,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: colors.primary,
      borderRadius: radius.md,
      backgroundColor: colors.surface,
    },
    selected: { backgroundColor: colors.primary },
    pressed: { opacity: 0.8 },
  }),
);
