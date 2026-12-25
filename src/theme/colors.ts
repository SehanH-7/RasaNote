/**
 * App colours. Screens use these names instead of raw hex values, so the look
 * of the app can be changed in one place. Read them with `useTheme` or
 * `createThemedStyles`, which return the colours of the theme in use.
 */
export const lightColors = {
  background: '#FFF8EC',
  surface: '#FFFFFF',
  border: '#E6DCCB',

  primary: '#0F5C5C',
  onPrimary: '#FFFFFF',

  /** Too light for normal-sized text on cream; use for icons and highlights. */
  accent: '#E8694A',
  onAccent: '#FFFFFF',

  text: '#2B2622',
  textMuted: '#6B625A',

  error: '#B3261E',
  onError: '#FFFFFF',

  /** Dark layer behind dialogs. */
  overlay: 'rgba(43, 38, 34, 0.5)',
} as const;

export type ColorName = keyof typeof lightColors;
export type ThemeColors = Readonly<Record<ColorName, string>>;

/** Same warm brown, teal and coral. The teal and coral are lighter, to stand out on dark. */
export const darkColors: ThemeColors = {
  background: '#1A1613',
  surface: '#28221D',
  border: '#4D433A',

  primary: '#7CC9C4',
  onPrimary: '#0A2E2E',

  accent: '#F28B6D',
  onAccent: '#28221D',

  text: '#F6EEE3',
  textMuted: '#C2B6A9',

  error: '#FFB4AB',
  onError: '#5F0F0A',

  overlay: 'rgba(0, 0, 0, 0.65)',
};

/** Light only. Screens still use this until they are moved to the themed colours. */
export const colors = lightColors;
