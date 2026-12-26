import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { createThemedStyles, useTheme } from '@/theme';

type RecipeImageProps = {
  url: string | null;
  /** Width divided by height. Square unless set. */
  aspectRatio?: number;
};

/** Recipe photo. Shows an icon when there is no photo or it cannot be loaded. */
export function RecipeImage({ url, aspectRatio = 1 }: RecipeImageProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  if (!url || url === failedUrl) {
    return (
      <View style={[styles.image, styles.placeholder, { aspectRatio }]}>
        <Icon name="image" size={32} color={colors.textMuted} />
      </View>
    );
  }

  return (
    <Image
      source={{ uri: url }}
      alt=""
      resizeMode="cover"
      onError={() => setFailedUrl(url)}
      style={[styles.image, { aspectRatio }]}
    />
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    image: { width: '100%', backgroundColor: colors.border },
    placeholder: { alignItems: 'center', justifyContent: 'center' },
  }),
);
