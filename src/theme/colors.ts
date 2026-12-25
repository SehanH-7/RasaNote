/**
 * App colours. Screens use these names instead of raw hex values, so the look
 * of the app can be changed in one place.
 */
export const colors = {
  background: '#FFF8EC',
  surface: '#FFFFFF',
  border: '#E6DCCB',

  primary: '#0F5C5C',
  onPrimary: '#FFFFFF',

  /** Too light for normal-sized text on cream; use for icons and highlights. */
  accent: '#E8694A',

  text: '#2B2622',
  textMuted: '#6B625A',

  error: '#B3261E',
  onError: '#FFFFFF',

  /** Dark layer behind dialogs. */
  overlay: 'rgba(43, 38, 34, 0.5)',
} as const;

export type ColorName = keyof typeof colors;
