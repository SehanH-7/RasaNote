import { darkColors, lightColors, type ColorScheme } from '@/theme';

import type { ThemePreference } from './appearanceStorage';

const focusStyle = document.createElement('style');
document.head.append(focusStyle);

/** Also themes the parts drawn by the browser, such as scroll bars and autofilled fields. */
export function applyToPlatform(_preference: ThemePreference, scheme: ColorScheme) {
  const { text } = scheme === 'dark' ? darkColors : lightColors;
  document.documentElement.style.colorScheme = scheme;
  // The browser's own keyboard focus outline is black, which cannot be seen in dark mode.
  focusStyle.textContent = `:focus-visible { outline-color: ${text}; }`;
}
