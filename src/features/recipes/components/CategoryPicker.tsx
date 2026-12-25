import { Platform, Pressable, ScrollView, StyleSheet } from 'react-native';

import { AppText } from '@/components/AppText';
import { colors, MIN_TOUCH_TARGET, radius, spacing } from '@/theme';

import type { RecipeCategory } from '../types';

type CategoryPickerProps = {
  categories: RecipeCategory[];
  /** Null means "All". */
  selected: string | null;
  onSelect: (category: string | null) => void;
};

/** A sideways-scrolling row of categories where one is always chosen. */
export function CategoryPicker({ categories, selected, onSelect }: CategoryPickerProps) {
  const options = [
    { label: 'All', value: null },
    ...categories.map(({ name }) => ({ label: name, value: name })),
  ];

  return (
    <ScrollView
      horizontal
      // A mouse needs the scroll bar. On a phone you swipe.
      showsHorizontalScrollIndicator={Platform.OS === 'web'}
      keyboardShouldPersistTaps="handled"
      role="radiogroup"
      aria-label="Recipe category"
      contentContainerStyle={styles.row}
    >
      {options.map(({ label, value }) => {
        const isSelected = value === selected;
        return (
          <Pressable
            key={label}
            role="radio"
            aria-checked={isSelected}
            aria-label={label}
            onPress={() => onSelect(value)}
            style={({ pressed }) => [
              styles.option,
              isSelected && styles.selected,
              pressed && styles.pressed,
            ]}
          >
            <AppText variant="label" color={isSelected ? 'onPrimary' : 'primary'}>
              {label}
            </AppText>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: spacing.sm, paddingBottom: spacing.xs },
  option: {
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
});
