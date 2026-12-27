/**
 * Onboarding welcome screen.
 * The user's first impression of Vīsiō — it must feel like entering
 * a private gallery, not downloading another app.
 */
import React, { useRef, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  Animated,
  StatusBar,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { VText } from '../../src/components/ui/Text';
import { VButton } from '../../src/components/ui/Button';
import { GoldDivider } from '../../src/components/ui/GoldDivider';
import { BackgroundTexture } from '../../src/components/ui/BackgroundTexture';
import { Colors, Spacing, Typography } from '../../src/constants/theme';

const { width: W, height: H } = Dimensions.get('window');

export default function OnboardingWelcome() {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(24)).current;
  const lineOpacity = useRef(new Animated.Value(0)).current;
  const ctaOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Staggered entrance — elegant, not flashy
    Animated.sequence([
      Animated.delay(400),
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: 0,
          duration: 700,
          useNativeDriver: true,
        }),
      ]),
      Animated.delay(300),
      Animated.timing(lineOpacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.delay(200),
      Animated.timing(ctaOpacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      {/* Deep navy background with subtle gradient */}
      <LinearGradient
        colors={[Colors.navy, '#223018', Colors.navy50]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.3, y: 0 }}
        end={{ x: 0.7, y: 1 }}
      />

      {/* Ivory texture splashes on dark background */}
      <BackgroundTexture />

      {/* Subtle gold accent — top right */}
      <View style={styles.goldAccentTopRight} />

      {/* Content */}
      <View style={styles.content}>
        {/* Wordmark */}
        <Animated.View style={[styles.wordmarkBlock, { opacity, transform: [{ translateY }] }]}>
          <VText
            variant="display"
            serif
            italic
            color={Colors.ivory}
            align="center"
            style={styles.wordmark}
          >
            Vīsiō
          </VText>
          <Animated.View style={{ opacity: lineOpacity }}>
            <GoldDivider width={48} style={styles.goldLine} />
          </Animated.View>
          <VText
            variant="bodySmall"
            color={Colors.ivory + 'AA'}
            align="center"
            style={styles.tagline}
          >
            Find your vision.{' '}
            <VText variant="bodySmall" color={Colors.gold}>Build it.</VText>
            {' '}Live it.
          </VText>
        </Animated.View>

        {/* Mission statement */}
        <Animated.View style={[styles.missionBlock, { opacity, transform: [{ translateY }] }]}>
          <VText
            variant="h3"
            serif
            italic
            color={Colors.ivory + 'CC'}
            align="center"
            style={styles.mission}
          >
            "A private gallery of your future — built by intention, not accident."
          </VText>
        </Animated.View>
      </View>

      {/* CTA */}
      <Animated.View style={[styles.cta, { opacity: ctaOpacity }]}>
        <VButton
          label="Begin"
          variant="gold"
          size="lg"
          fullWidth
          onPress={() => router.push('/onboarding/sign-up')}
        />
        <VButton
          label="I already have an account"
          variant="ghost"
          size="md"
          fullWidth
          onPress={() => router.push('/onboarding/sign-in')}
        />
        <VText
          variant="caption"
          color={Colors.ivory + '55'}
          align="center"
          style={styles.disclaimer}
        >
          Private by default. Your data is yours alone.
        </VText>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.navy,
  },
  goldAccentTopRight: {
    position: 'absolute',
    top: -80,
    right: -80,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: Colors.gold,
    opacity: 0.04,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.screenWide,
    gap: Spacing.xxl,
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
  goldLine: {
    alignSelf: 'center',
  },
  tagline: {
    letterSpacing: 1,
  },
  missionBlock: {
    paddingHorizontal: Spacing.lg,
  },
  mission: {
    lineHeight: 34,
  },
  cta: {
    paddingHorizontal: Spacing.screen,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.md,
  },
  disclaimer: {
    marginTop: Spacing.xs,
    letterSpacing: 0.3,
  },
});


