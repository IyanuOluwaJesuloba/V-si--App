/**
 * Vīsiō Button — three variants: primary, secondary, ghost
 * Premium feel: generous padding, elegant typography, no harsh borders.
 */
import React from 'react';
import {
  Pressable,
  ActivityIndicator,
  type PressableProps,
  type ViewStyle,
  type TextStyle,
  StyleSheet,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../context/ThemeContext';
import { Colors, Spacing, Radii, Typography, Motion } from '../../constants/theme';
import { VText } from './Text';

type Variant = 'primary' | 'secondary' | 'ghost' | 'gold';
type Size = 'sm' | 'md' | 'lg';

type Props = PressableProps & {
  label: string;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: React.ReactNode;
  fullWidth?: boolean;
};

export function VButton({
  label,
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  fullWidth = false,
  disabled,
  onPress,
  style,
  ...rest
}: Props) {
  const { colors, isDark } = useTheme();

  const handlePress = async (e: Parameters<NonNullable<PressableProps['onPress']>>[0]) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress?.(e);
  };

  const isDisabled = disabled || loading;

  const containerStyle: ViewStyle = {
    ...(fullWidth ? { width: '100%' } : {}),
    opacity: isDisabled ? 0.5 : 1,
  };

  const getButtonStyle = (pressed: boolean): ViewStyle => {
    const base: ViewStyle = {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: Spacing.sm,
      borderRadius: Radii.full,
      transform: [{ scale: pressed ? 0.97 : 1 }],
    };

    // Size
    const sizeStyle: ViewStyle =
      size === 'sm' ? { paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs + 2 }
      : size === 'lg' ? { paddingHorizontal: Spacing.xxxl, paddingVertical: Spacing.md }
      : { paddingHorizontal: Spacing.xl, paddingVertical: Spacing.sm + 4 };

    // Variant
    const variantStyle: ViewStyle =
      variant === 'primary'
        ? { backgroundColor: colors.text }
        : variant === 'gold'
        ? { backgroundColor: Colors.gold }
        : variant === 'secondary'
        ? {
            backgroundColor: colors.transparent,
            borderWidth: 1,
            borderColor: colors.border,
          }
        : { backgroundColor: colors.transparent };

    return { ...base, ...sizeStyle, ...variantStyle };
  };

  const getTextColor = (): string => {
    if (variant === 'primary') return colors.background;
    if (variant === 'gold') return Colors.navy;
    return colors.text;
  };

  const textSize: TextStyle =
    size === 'sm' ? { fontSize: Typography.bodySmall }
    : size === 'lg' ? { fontSize: Typography.h4 }
    : { fontSize: Typography.body };

  return (
    <View style={containerStyle}>
      <Pressable
        onPress={handlePress}
        disabled={isDisabled}
        style={({ pressed }) => [getButtonStyle(pressed), style as ViewStyle]}
        {...rest}
      >
        {loading ? (
          <ActivityIndicator
            size="small"
            color={getTextColor()}
          />
        ) : (
          <>
            {icon}
            <VText
              variant="body"
              weight="medium"
              color={getTextColor()}
              style={[styles.label, textSize]}
            >
              {label}
            </VText>
          </>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    letterSpacing: 0.3,
  },
});
