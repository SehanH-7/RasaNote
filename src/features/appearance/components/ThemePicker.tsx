import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import type { IconName } from '@/components/Icon';
import { Notice } from '@/components/Notice';
import { RadioChip } from '@/components/RadioChip';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { spacing } from '@/theme';

import { chooseTheme, selectThemePreference } from '../appearanceSlice';
import type { ThemePreference } from '../appearanceStorage';

const OPTIONS: { value: ThemePreference; label: string; icon: IconName }[] = [
  { value: 'system', label: 'System', icon: 'smartphone' },
  { value: 'light', label: 'Light', icon: 'sun' },
  { value: 'dark', label: 'Dark', icon: 'moon' },
];

/** Lets the user choose the theme. The change is shown at once and remembered. */
export function ThemePicker() {
  const dispatch = useAppDispatch();
  const preference = useAppSelector(selectThemePreference);
  const [failed, setFailed] = useState(false);

  const choose = async (value: ThemePreference) => {
    setFailed(false);
    setFailed(chooseTheme.rejected.match(await dispatch(chooseTheme(value))));
  };

  return (
    <View style={styles.section}>
      <AppText variant="heading">Appearance</AppText>
      <View style={styles.options} role="radiogroup" aria-label="Theme">
        {OPTIONS.map(({ value, label, icon }) => (
          <RadioChip
            key={value}
            label={label}
            icon={icon}
            isSelected={value === preference}
            onPress={() => choose(value)}
          />
        ))}
      </View>
      <AppText variant="caption" color="textMuted">
        System follows your device’s light or dark setting.
      </AppText>
      {failed ? (
        <Notice type="error">
          The theme changed but could not be saved, so it will reset when the app closes.
        </Notice>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.md, marginVertical: spacing.sm },
  // Wraps when large text makes the three options too wide for one row.
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
