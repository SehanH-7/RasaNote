import { useState } from 'react';
import { Image, Modal, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { createThemedStyles, radius, spacing, useTheme } from '@/theme';

/** Photo that opens in full when tapped. `uri` is null when the file is missing. */
export function PhotoPreview({ uri }: { uri: string | null }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const [failedUri, setFailedUri] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  if (!uri || uri === failedUri) {
    return (
      <View style={[styles.photo, styles.missing]}>
        <Icon name="image" size={32} color={colors.textMuted} />
        <AppText color="textMuted" style={styles.centered}>
          The photo file is missing. You can change or remove it.
        </AppText>
      </View>
    );
  }

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="My photo of this recipe, open full size"
        onPress={() => setIsOpen(true)}
        style={({ pressed }) => pressed && styles.pressed}
      >
        <Image
          source={{ uri }}
          resizeMode="cover"
          onError={() => setFailedUri(uri)}
          style={styles.photo}
        />
      </Pressable>

      <Modal visible={isOpen} animationType="fade" onRequestClose={() => setIsOpen(false)}>
        <Screen edges={['top', 'bottom', 'left', 'right']} scrollable={false}>
          <View style={styles.viewer}>
            <Image
              source={{ uri }}
              accessible
              accessibilityLabel="My photo of this recipe"
              resizeMode="contain"
              style={styles.fullPhoto}
            />
            <Button label="Close photo" onPress={() => setIsOpen(false)} />
          </View>
        </Screen>
      </Modal>
    </>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    photo: {
      width: '100%',
      aspectRatio: 4 / 3,
      borderRadius: radius.md,
      backgroundColor: colors.border,
    },
    missing: {
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.sm,
      padding: spacing.md,
    },
    centered: { textAlign: 'center' },
    pressed: { opacity: 0.8 },
    viewer: { flex: 1, padding: spacing.md, gap: spacing.md },
    fullPhoto: { flex: 1, width: '100%' },
  }),
);
