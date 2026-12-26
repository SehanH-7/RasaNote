import type { PropsWithChildren } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { createThemedStyles, MAX_CONTENT_WIDTH, spacing } from '@/theme';

type ScreenProps = PropsWithChildren<{
  /** Sides that need space for a notch or system bar. Headers and tab bars add their own. */
  edges?: Edge[];
  /** Keeps inputs visible above the keyboard. */
  avoidKeyboard?: boolean;
  /** Height of the header above this screen, if there is one. */
  headerHeight?: number;
  /** Turn off when the content is a list that scrolls and sets its own padding. */
  scrollable?: boolean;
}>;

/** Page with the app background, padding and a readable maximum width. */
export function Screen({
  children,
  edges = ['left', 'right'],
  avoidKeyboard = false,
  headerHeight = 0,
  scrollable = true,
}: ScreenProps) {
  const styles = useStyles();

  return (
    <SafeAreaView style={styles.safeArea} edges={edges}>
      <KeyboardAvoidingView
        behavior="padding"
        enabled={avoidKeyboard}
        keyboardVerticalOffset={headerHeight}
        style={styles.fill}
      >
        {scrollable ? (
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            {children}
          </ScrollView>
        ) : (
          children
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: colors.background },
    fill: { flex: 1 },
    content: {
      flexGrow: 1,
      width: '100%',
      maxWidth: MAX_CONTENT_WIDTH,
      alignSelf: 'center',
      padding: spacing.md,
      gap: spacing.md,
    },
  }),
);
