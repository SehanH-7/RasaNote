import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import type { ColorScheme } from '@/theme';

import * as appearanceStorage from './appearanceStorage';
import type { ThemePreference } from './appearanceStorage';

type AppearanceState = {
  preference: ThemePreference;
  /** False until the saved choice has been read, so the app never flashes the wrong theme. */
  isLoaded: boolean;
};

const initialState: AppearanceState = { preference: 'system', isLoaded: false };

export const loadTheme = createAsyncThunk('appearance/load', () =>
  appearanceStorage.loadThemePreference(),
);

/** The theme changes at once. If this is rejected, it only lasts until the app closes. */
export const chooseTheme = createAsyncThunk('appearance/choose', (preference: ThemePreference) =>
  appearanceStorage.saveThemePreference(preference),
);

const appearanceSlice = createSlice({
  name: 'appearance',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadTheme.fulfilled, (_state, { payload }) => ({
        preference: payload,
        isLoaded: true,
      }))
      // A theme that cannot be read must not stop the app, so it follows the phone.
      .addCase(loadTheme.rejected, (state) => {
        state.isLoaded = true;
      })
      .addCase(chooseTheme.pending, (state, { meta }) => {
        state.preference = meta.arg;
      });
  },
  selectors: {
    selectThemePreference: (state) => state.preference,
    selectIsThemeLoaded: (state) => state.isLoaded,
  },
});

/** Turns the user's choice into the theme to show. */
export function resolveScheme(
  preference: ThemePreference,
  systemScheme: string | null | undefined,
): ColorScheme {
  if (preference !== 'system') {
    return preference;
  }
  return systemScheme === 'dark' ? 'dark' : 'light';
}

export const { selectThemePreference, selectIsThemeLoaded } = appearanceSlice.selectors;
export const appearanceReducer = appearanceSlice.reducer;
