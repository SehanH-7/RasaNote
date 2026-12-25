import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { colors } from '@/theme';

/** Square recipe photo. Shows an icon when there is no photo or it cannot be loaded. */
export function RecipeImage({ url }: { url: string | null }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  if (!url || url === failedUrl) {
    return (
      <View style={[styles.image, styles.placeholder]}>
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
      style={styles.image}
    />
  );
}

const styles = StyleSheet.create({
  image: { width: '100%', aspectRatio: 1, backgroundColor: colors.border },
  placeholder: { alignItems: 'center', justifyContent: 'center' },
});
