import { Modal, StyleSheet, View } from 'react-native';

import { createThemedStyles, radius, spacing } from '@/theme';

import { AppText } from './AppText';
import { Button, type ButtonVariant } from './Button';

type ConfirmDialogProps = {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  /** Red unless set, because most confirmations delete something. */
  confirmVariant?: ButtonVariant;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
};

/**
 * Asks the user to confirm or cancel. We use this instead of React Native's
 * Alert because Alert does nothing in the browser.
 */
export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  confirmVariant = 'danger',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const styles = useStyles();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.overlay}>
        <View style={styles.dialog} accessibilityViewIsModal>
          <AppText variant="heading">{title}</AppText>
          <AppText>{message}</AppText>
          <Button label={confirmLabel} variant={confirmVariant} onPress={onConfirm} />
          <Button label={cancelLabel} variant="secondary" onPress={onCancel} />
        </View>
      </View>
    </Modal>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: spacing.lg,
      backgroundColor: colors.overlay,
    },
    dialog: {
      width: '100%',
      maxWidth: 400,
      padding: spacing.lg,
      gap: spacing.md,
      borderRadius: radius.md,
      backgroundColor: colors.surface,
    },
  }),
);
