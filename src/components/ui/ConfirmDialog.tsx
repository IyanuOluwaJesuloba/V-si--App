/**
 * Confirmation dialog component
 * Used for destructive actions like delete
 */
import React from 'react';
import {
  Modal,
  View,
  StyleSheet,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { VText } from './Text';
import { VButton } from './Button';
import { Colors, Spacing, Radii, Shadows } from '../../constants/theme';

type ConfirmDialogProps = {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
  destructive?: boolean;
  isLoading?: boolean;
};

export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
  destructive = false,
  isLoading = false,
}: ConfirmDialogProps) {
  const { colors } = useTheme();

  const handleConfirm = async () => {
    await onConfirm();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.container}>
        {/* Backdrop */}
        <Pressable style={styles.backdrop} onPress={onCancel} />

        {/* Dialog */}
        <View
          style={[
            styles.dialog,
            { backgroundColor: colors.surface },
            Shadows.lg,
          ]}
        >
          <VText variant="h3" weight="semibold" style={styles.title}>
            {title}
          </VText>

          <VText variant="body" color={colors.textSecondary} style={styles.message}>
            {message}
          </VText>

          <View style={styles.actions}>
            <VButton
              label={cancelLabel}
              variant="ghost"
              onPress={onCancel}
              disabled={isLoading}
              style={{ flex: 1 }}
            />
            <VButton
              label={isLoading ? 'Deleting...' : confirmLabel}
              variant={destructive ? 'secondary' : 'primary'}
              onPress={handleConfirm}
              disabled={isLoading}
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.screen,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  dialog: {
    borderRadius: Radii.xl,
    padding: Spacing.xl,
    width: '100%',
    maxWidth: 400,
    gap: Spacing.md,
  },
  title: {
    textAlign: 'center',
  },
  message: {
    textAlign: 'center',
    lineHeight: 24,
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.sm,
  },
});
