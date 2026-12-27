/**
 * Vision entry point screen — shown after sign-up.
 * Three choices: know my vision / rough idea / don't know yet.
 * This sets the tone: we meet the user where they are.
 */
import React from 'react';
import {
  View,
  StyleSheet,
  Pressable,
  Dimensions,
  ScrollView,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../src/context/ThemeContext';
import { saveEntryPointSelection, markOnboardingComplete } from '../../src/lib/onboarding';
import { Colors, Spacing, Radii, Shadows } from '../../src/constants/theme';
import { VText } from '../../src/components/ui/Text';
import { GoldDivider } from '../../src/components/ui/GoldDivider';
import { BackgroundTexture } from '../../src/components/ui/BackgroundTexture';
import type { VisionEntryPoint } from '../../src/types';

const { width: W } = Dimensions.get('window');

type OptionConfig = {
  key: VisionEntryPoint;
  label: string;
  subtitle: string;
  description: string;
  route: string;
};

const OPTIONS: OptionConfig[] = [
  {
    key: 'know',
    label: 'I know my vision',
    subtitle: 'Write it, choose your tracks, add imagery.',
    description: "You have a clear sense of direction. Let's capture and build it.",
    route: '/(tabs)/vision',
  },
  {
    key: 'rough',
    label: 'I have a rough idea',
    subtitle: 'Answer a few prompts to sharpen it.',
    description: "Something is forming. We'll ask a few questions to bring it into focus.",
    route: '/discovery',
  },
  {
    key: 'discover',
    label: "I don't know yet",
    subtitle: 'Follow the guided Discovery Journey.',
    description: "That's honest, and it's the right place to begin. We'll guide you through a thoughtful process — about 20 minutes, saved as you go.",
    route: '/discovery',
  },
];

function EntryCard({ option }: { option: OptionConfig }) {
  const { colors } = useTheme();
  const isDiscover = option.key === 'discover';

  const handlePress = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    
    // Save entry point selection
    await saveEntryPointSelection(option.key);
    
    // Navigate to appropriate screen
    router.push(option.route as any);
  };

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: isDiscover ? Colors.navy50 : colors.surface,
          borderColor: isDiscover ? Colors.gold + '44' : colors.border,
          ...Shadows.md,
          opacity: pressed ? 0.9 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
      ]}
    >
      {isDiscover && (
        <VText variant="overline" color={Colors.gold} style={styles.recommended}>
          Recommended if you're unsure
        </VText>
      )}
      <VText
        variant="h3"
        serif
        weight="semibold"
        color={isDiscover ? Colors.ivory : colors.text}
      >
        {option.label}
      </VText>
      <VText
        variant="bodySmall"
        color={isDiscover ? Colors.ivory + 'AA' : colors.textSecondary}
      >
        {option.description}
      </VText>
      <VText
        variant="caption"
        color={isDiscover ? Colors.gold : colors.accent}
        style={styles.cta}
      >
        {option.subtitle} →
      </VText>
    </Pressable>
  );
}

export default function EntryPointScreen() {
  const { colors } = useTheme();

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.background }]}
      edges={['top', 'bottom']}
    >
      <BackgroundTexture />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <VText variant="h1" serif weight="semibold">
            Where would you{'\n'}like to begin?
          </VText>
          <GoldDivider width={32} style={{ marginTop: Spacing.md }} />
          <VText
            variant="body"
            color={colors.textSecondary}
            style={styles.subtitle}
          >
            There is no wrong answer. You can change direction at any time.
          </VText>
        </View>

        <View style={styles.options}>
          {OPTIONS.map(opt => (
            <EntryCard key={opt.key} option={opt} />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.screen,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.xl,
  },
  header: {
    paddingTop: Spacing.xl,
    gap: Spacing.xs,
  },
  subtitle: {
    marginTop: Spacing.sm,
    lineHeight: 24,
  },
  options: {
    gap: Spacing.lg,
  },
  card: {
    borderRadius: Radii.xl,
    padding: Spacing.xl,
    gap: Spacing.md,
    borderWidth: 1,
  },
  recommended: {
    letterSpacing: 1.5,
  },
  cta: {
    marginTop: Spacing.xs,
  },
});


