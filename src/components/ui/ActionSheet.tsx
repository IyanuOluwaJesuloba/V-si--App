/**
 * Action sheet component for context menus
 */
import React from 'react';
import {
  Modal,
  View,
  StyleSheet,
  Pressable,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';
import { VText } from './Text';
import { Colors, Spacing, Radii, Shadows } from '../../constants/theme';

export type ActionSheetOption = {
  label: string;
  onPress: () => void;
  destructive?: boolean;
  icon?: string;
};

type ActionSheetProps = {
  visible: boolean;
  onClose: () => void;
  title?: string;
  options: ActionSheetOption[];
};

export function ActionSheet({ visible, onClose, title, options }: ActionSheetProps) {
  const { colors } = useTheme();

  const handleOptionPress = (option: ActionSheetOption) => {
    onClose();
    // Small delay to let the sheet close before action
    setTimeout(() => option.onPress(), 150);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* Backdrop */}
        <Pressable style={styles.backdrop} onPress={onClose} />

        {/* Sheet */}
        <View
          style={[
            styles.sheet,
            { backgroundColor: colors.background },
            Shadows.lg,
          ]}
        >
          {/* Handle */}
          <View style={styles.handleContainer}>
            <View style={[styles.handle, { backgroundColor: colors.border }]} />
          </View>

          {/* Title */}
          {title && (
            <View style={styles.header}>
              <VText variant="h4" weight="semibold" align="center">
                {title}
              </VText>
            </View>
          )}

          {/* Options */}
          <ScrollView
            style={styles.options}
            contentContainerStyle={styles.optionsContent}
            showsVerticalScrollIndicator={false}
          >
            {options.map((option, index) => (
              <Pressable
                key={index}
                style={[
                  styles.option,
                  {
                    backgroundColor: colors.surface,
                    borderBottomColor: colors.border,
                    borderBottomWidth: index < options.length - 1 ? 1 : 0,
                  },
                ]}
                onPress={() => handleOptionPress(option)}
              >
                {option.icon && (
                  <VText variant="h3" style={styles.icon}>
                    {option.icon}
                  </VText>
                )}
                <VText
                  variant="body"
                  weight="medium"
                  color={option.destructive ? Colors.error : colors.text}
                  style={styles.optionLabel}
                >
                  {option.label}
                </VText>
              </Pressable>
            ))}
          </ScrollView>

          {/* Cancel button */}
          <Pressable
            style={[
              styles.cancelButton,
              { backgroundColor: colors.surface },
              Shadows.sm,
            ]}
            onPress={onClose}
          >
            <VText variant="body" weight="semibold" align="center">
              Cancel
            </VText>
          </Pressable>

          {/* Bottom safe area */}
          <SafeAreaView edges={['bottom']} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  sheet: {
    borderTopLeftRadius: Radii.xl,
    borderTopRightRadius: Radii.xl,
    paddingHorizontal: Spacing.screen,
    maxHeight: '80%',
  },
  handleContainer: {
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
  },
  header: {
    paddingBottom: Spacing.md,
  },
  options: {
    maxHeight: 400,
  },
  optionsContent: {
    gap: 0,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  icon: {
    width: 24,
  },
  optionLabel: {
    flex: 1,
  },
  cancelButton: {
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
    paddingVertical: Spacing.md,
    borderRadius: Radii.lg,
  },
});
