/**
 * WordmarkLoader — full-screen loading state featuring the Vīsiō wordmark.
 * Shared by the root index route and RootLayout loading gate.
 */
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { Spacing } from '../../constants/theme';
import { VText } from './Text';
import { GoldDivider } from './GoldDivider';
import { BackgroundTexture } from './BackgroundTexture';

/**
 * Renders the centered Vīsiō wordmark on the themed background while routing resolves.
 */
export function WordmarkLoader() {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <BackgroundTexture />
      <View style={styles.wordmarkBlock}>
        <VText
          variant="display"
          serif
          italic
          color={colors.text}
          align="center"
          style={styles.wordmark}
        >
          Vīsiō
        </VText>
        <GoldDivider width={48} style={styles.divider} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.screenWide,
  },
  wordmarkBlock: {
    alignItems: 'center',
    gap: Spacing.lg,
  },
  wordmark: {
    letterSpacing: 6,
    fontSize: 64,
    lineHeight: 76,
  },
  divider: {
    alignSelf: 'center',
  },
});
