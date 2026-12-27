/**
 * Vīsiō Input — elegant, minimal text field.
 * No harsh borders, uses a bottom line by default.
 */
import React, { useState } from 'react';
import {
  TextInput,
  View,
  StyleSheet,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { Typography, Spacing, Colors } from '../../constants/theme';
import { VText } from './Text';

type Props = TextInputProps & {
  label?: string;
  error?: string;
  hint?: string;
  containerStyle?: ViewStyle;
};

export function VInput({ label, error, hint, containerStyle, style, ...rest }: Props) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);

  const lineColor = error
    ? Colors.error
    : focused
    ? colors.accent
    : colors.border;

  return (
    <View style={[styles.container, containerStyle]}>
      {label && (
        <VText variant="overline" color={colors.textTertiary} style={styles.label}>
          {label}
        </VText>
      )}
      <TextInput
        style={[
          styles.input,
          {
            color: colors.text,
            fontFamily: Typography.fontSans,
            fontSize: Typography.body,
            borderBottomColor: lineColor,
            borderBottomWidth: focused ? 1.5 : 1,
          },
          style,
        ]}
        placeholderTextColor={colors.textTertiary}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        {...rest}
      />
      {(error || hint) && (
        <VText
          variant="caption"
          color={error ? Colors.error : colors.textTertiary}
          style={styles.hint}
        >
          {error ?? hint}
        </VText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.xs,
  },
  label: {
    marginBottom: 2,
  },
  input: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: 0,
    letterSpacing: 0.2,
  },
  hint: {
    marginTop: 2,
  },
});
