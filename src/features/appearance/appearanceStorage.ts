import AsyncStorage from '@react-native-async-storage/async-storage';
import { z } from 'zod';

const themePreferenceSchema = z.enum(['system', 'light', 'dark']);

export type ThemePreference = z.infer<typeof themePreferenceSchema>;

/** One key for the whole phone, not one per account, so Login has the right theme too. */
const KEY = 'rasanote.theme';

/** Nothing saved, or an unknown value, means "follow the phone". */
export async function loadThemePreference(): Promise<ThemePreference> {
  const result = themePreferenceSchema.safeParse(await AsyncStorage.getItem(KEY));
  return result.success ? result.data : 'system';
}

export function saveThemePreference(preference: ThemePreference): Promise<void> {
  return AsyncStorage.setItem(KEY, preference);
}
