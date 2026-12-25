export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
} as const;

/** The brief asks for at least 44 pt (iOS) / 48 dp (Android). 48 covers both. */
export const MIN_TOUCH_TARGET = 48;

/** Stops content stretching too wide on tablets and in the browser. */
export const MAX_CONTENT_WIDTH = 720;
