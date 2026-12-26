import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider as NavigationThemeProvider,
} from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, type PropsWithChildren } from 'react';
import { useColorScheme } from 'react-native';

import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { darkColors, lightColors, ThemeProvider, type ThemeColors } from '@/theme';

import {
  loadTheme,
  resolveScheme,
  selectIsThemeLoaded,
  selectThemePreference,
} from '../appearanceSlice';
import { applyToPlatform } from '../applyToPlatform';

/** Navigators draw their own backgrounds, so they need our colours too. */
function navigationTheme(base: typeof DefaultTheme, colors: ThemeColors): typeof DefaultTheme {
  const { primary, background, surface, text, border } = colors;
  return { ...base, colors: { ...base.colors, primary, background, card: surface, text, border } };
}

const navigationThemes = {
  light: navigationTheme(DefaultTheme, lightColors),
  dark: navigationTheme(DarkTheme, darkColors),
};

/** Gives the whole app, its navigators and the status bar the chosen theme. */
export function AppearanceProvider({ children }: PropsWithChildren) {
  const dispatch = useAppDispatch();
  const preference = useAppSelector(selectThemePreference);
  const isLoaded = useAppSelector(selectIsThemeLoaded);
  const scheme = resolveScheme(preference, useColorScheme());

  useEffect(() => {
    dispatch(loadTheme());
  }, [dispatch]);

  useEffect(() => {
    if (isLoaded) {
      applyToPlatform(preference, scheme);
    }
  }, [isLoaded, preference, scheme]);

  // Reading the choice takes a moment. Waiting avoids a flash of the wrong theme.
  if (!isLoaded) {
    return null;
  }

  return (
    <ThemeProvider scheme={scheme}>
      <NavigationThemeProvider value={navigationThemes[scheme]}>
        <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
        {children}
      </NavigationThemeProvider>
    </ThemeProvider>
  );
}
