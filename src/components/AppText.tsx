import { Text, type TextProps } from 'react-native';

import { typography, useTheme, type ColorName, type TypographyVariant } from '@/theme';

type AppTextProps = TextProps & {
  variant?: TypographyVariant;
  color?: ColorName;
};

/** Text that always uses the theme's fonts and colours. */
export function AppText({ variant = 'body', color = 'text', style, ...props }: AppTextProps) {
  const { colors } = useTheme();
  const isHeading = variant === 'title' || variant === 'heading';

  return (
    <Text
      accessibilityRole={isHeading ? 'header' : undefined}
      style={[typography[variant], { color: colors[color] }, style]}
      {...props}
    />
  );
}
