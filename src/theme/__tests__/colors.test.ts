import { darkColors, lightColors, type ColorName, type ThemeColors } from '../colors';

/** Contrast ratio from the WCAG accessibility guidelines, from 1 (same) to 21. */
function contrast(first: string, second: string) {
  const luminance = (hex: string) => {
    const [red, green, blue] = [1, 3, 5]
      .map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
      .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  };
  const [darker, lighter] = [luminance(first), luminance(second)].sort((a, b) => a - b);
  return (lighter + 0.05) / (darker + 0.05);
}

const palettes: [string, ThemeColors][] = [
  ['light', lightColors],
  ['dark', darkColors],
];

const textPairs: [ColorName, ColorName][] = [
  ['text', 'background'],
  ['text', 'surface'],
  ['textMuted', 'background'],
  ['textMuted', 'surface'],
  ['primary', 'background'],
  ['primary', 'surface'],
  ['error', 'background'],
  ['error', 'surface'],
  ['onPrimary', 'primary'],
  ['onError', 'error'],
];

const iconPairs: [ColorName, ColorName][] = [
  ['accent', 'background'],
  ['onAccent', 'accent'],
  ['textMuted', 'border'],
];

describe.each(palettes)('%s colours', (_name, colors) => {
  it.each(textPairs)('%s is readable on %s', (text, background) => {
    expect(contrast(colors[text], colors[background])).toBeGreaterThanOrEqual(4.5);
  });

  it.each(iconPairs)('%s icons are visible on %s', (icon, background) => {
    expect(contrast(colors[icon], colors[background])).toBeGreaterThanOrEqual(3);
  });
});
