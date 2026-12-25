import { Platform, ScrollView, StyleSheet } from 'react-native';

import { RadioChip } from '@/components/RadioChip';
import { spacing } from '@/theme';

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
      {options.map(({ label, value }) => (
        <RadioChip
          key={label}
          label={label}
          isSelected={value === selected}
          onPress={() => onSelect(value)}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: spacing.sm, paddingBottom: spacing.xs },
});
