import { createContext, use, type PropsWithChildren } from 'react';

import { darkColors, lightColors, type ThemeColors } from './colors';

/** The theme on screen. "System" is a user preference, and always becomes one of these. */
export type ColorScheme = 'light' | 'dark';

type Theme = { scheme: ColorScheme; colors: ThemeColors };

const themes: Record<ColorScheme, Theme> = {
  light: { scheme: 'light', colors: lightColors },
  dark: { scheme: 'dark', colors: darkColors },
};

const ThemeContext = createContext<Theme>(themes.light);

export function ThemeProvider({ scheme, children }: PropsWithChildren<{ scheme: ColorScheme }>) {
  return <ThemeContext value={themes[scheme]}>{children}</ThemeContext>;
}

/** Colours for props such as an icon's `color`. */
export const useTheme = () => use(ThemeContext);

/**
 * For styles that need theme colours. It makes one style sheet for each theme and
 * returns a hook, so a component redraws when the theme changes:
 *
 *   const useStyles = createThemedStyles((colors) => StyleSheet.create({ ... }));
 */
export function createThemedStyles<T>(build: (colors: ThemeColors) => T): () => T {
  const styles: Record<ColorScheme, T> = { light: build(lightColors), dark: build(darkColors) };

  return function useThemedStyles() {
    return styles[useTheme().scheme];
  };
}
