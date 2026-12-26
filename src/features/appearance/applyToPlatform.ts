import { Appearance } from 'react-native';

import type { ColorScheme } from '@/theme';

import type { ThemePreference } from './appearanceStorage';

/** Also themes the parts drawn by the phone, such as the keyboard and navigation buttons. */
export function applyToPlatform(preference: ThemePreference, _scheme: ColorScheme) {
  Appearance.setColorScheme(preference === 'system' ? 'auto' : preference);
}
