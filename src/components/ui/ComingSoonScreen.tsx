/**
 * Reusable Coming Soon screen for upcoming tabs/features.
 * Follows Vīsiō's calm, editorial aesthetic with full light/dark theme support.
 */
import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';
import { Colors, Spacing, Radii, Shadows } from '../../constants/theme';
import { VText } from './Text';
import { GoldDivider } from './GoldDivider';
import { BackgroundTexture } from './BackgroundTexture';

export type ComingSoonFeature = {
  title: string;
  description: string;
};

type ComingSoonScreenProps = {
  title: string;
  subtitle: string;
  badgeText?: string;
  headline: string;
  body: string;
  highlights: ComingSoonFeature[];
};

/**
 * Renders a calm, structured Coming Soon view for unlaunched sections.
 */
export function ComingSoonScreen({
  title,
  subtitle,
  badgeText = 'COMING SOON',
  headline,
  body,
  highlights,
}: ComingSoonScreenProps) {
  const { colors } = useTheme();

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.background }]}
      edges={['top']}
    >
      <BackgroundTexture />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <VText variant="h1" serif weight="semibold">
            {title}
          </VText>
          <VText variant="bodySmall" color={colors.textSecondary}>
            {subtitle}
          </VText>
          <GoldDivider width={40} style={styles.divider} />
        </View>

        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              ...Shadows.md,
            },
          ]}
        >
          <View
            style={[
              styles.badge,
              {
                backgroundColor: Colors.goldDim,
                borderColor: Colors.gold + '55',
              },
            ]}
          >
            <VText variant="overline" color={Colors.gold}>
              {badgeText}
            </VText>
          </View>

          <VText variant="h2" serif weight="semibold" style={styles.cardHeadline}>
            {headline}
          </VText>
          <VText variant="body" color={colors.textSecondary} style={styles.cardBody}>
            {body}
          </VText>

          <GoldDivider width={32} style={styles.cardDivider} />

          <View style={styles.highlights}>
            {highlights.map((item) => (
              <View
                key={item.title}
                style={[
                  styles.highlightRow,
                  { backgroundColor: colors.backgroundSecondary },
                ]}
              >
                <View style={styles.dot} />
                <View style={styles.highlightText}>
                  <VText variant="bodySmall" weight="semibold">
                    {item.title}
                  </VText>
                  <VText variant="caption" color={colors.textSecondary}>
                    {item.description}
                  </VText>
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: {
    paddingHorizontal: Spacing.screen,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.xl,
  },
  header: {
    paddingTop: Spacing.lg,
    gap: Spacing.xs,
  },
  divider: {
    marginTop: Spacing.sm,
  },
  card: {
    borderRadius: Radii.xl,
    borderWidth: 1,
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radii.full,
    borderWidth: 1,
  },
  cardHeadline: {
    marginTop: Spacing.xs,
  },
  cardBody: {
    lineHeight: 24,
  },
  cardDivider: {
    marginVertical: Spacing.xs,
  },
  highlights: {
    gap: Spacing.md,
  },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radii.md,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.gold,
    marginTop: 7,
  },
  highlightText: {
    flex: 1,
    gap: 2,
  },
});
