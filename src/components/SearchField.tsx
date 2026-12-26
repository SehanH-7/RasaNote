import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import {
  createThemedStyles,
  MIN_TOUCH_TARGET,
  radius,
  spacing,
  typography,
  useTheme,
} from '@/theme';

import { Icon } from './Icon';

type SearchFieldProps = {
  /** Read by screen readers, and shown as the placeholder. */
  label: string;
  value: string;
  onChangeText: (text: string) => void;
};

/** Search box with a button to clear it. */
export function SearchField({ label, value, onChangeText }: SearchFieldProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={[styles.box, isFocused && styles.focused]}>
      <Icon name="search" size={20} color={colors.textMuted} />
      <TextInput
        accessibilityLabel={label}
        placeholder={label}
        placeholderTextColor={colors.textMuted}
        value={value}
        onChangeText={onChangeText}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        autoCapitalize="none"
        autoCorrect={false}
        enterKeyHint="search"
        maxLength={60}
        style={styles.input}
      />
      {value ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          onPress={() => onChangeText('')}
          style={({ pressed }) => [styles.clear, pressed && styles.pressed]}
        >
          <Icon name="x" size={20} color={colors.textMuted} />
        </Pressable>
      ) : null}
    </View>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    box: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingLeft: spacing.md,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.sm,
      backgroundColor: colors.surface,
    },
    focused: {
      borderColor: colors.primary,
      outlineColor: colors.primary,
      outlineStyle: 'solid',
      outlineWidth: 1,
    },
    input: {
      ...typography.body,
      flex: 1,
      // Lets the box shrink on narrow screens in the browser.
      minWidth: 0,
      minHeight: MIN_TOUCH_TARGET,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.sm,
      color: colors.text,
      // The browser would outline only the text area. The whole box shows focus instead.
      // Browsers ignore the width unless a style is set too.
      outlineStyle: 'solid',
      outlineWidth: 0,
    },
    clear: {
      width: MIN_TOUCH_TARGET,
      height: MIN_TOUCH_TARGET,
      alignItems: 'center',
      justifyContent: 'center',
    },
    pressed: { opacity: 0.6 },
  }),
);
