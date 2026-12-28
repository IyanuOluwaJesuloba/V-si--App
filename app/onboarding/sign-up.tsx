/**
 * Sign-up screen — elegant, calm, never transactional.
 * Pseudonym option is surfaced here as a first-class choice.
 */
import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../../src/context/AuthContext';
import { useTheme } from '../../src/context/ThemeContext';
import { Colors, Spacing, Radii } from '../../src/constants/theme';
import { VText } from '../../src/components/ui/Text';
import { VInput } from '../../src/components/ui/Input';
import { VButton } from '../../src/components/ui/Button';
import { GoldDivider } from '../../src/components/ui/GoldDivider';

export default function SignUpScreen() {
  const { colors, isDark } = useTheme();
  const { signUp, signInWithGoogle, isLoading } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [usePseudonym, setUsePseudonym] = useState(false);

  const handleSignUp = async () => {
    if (!displayName.trim() || !email.trim() || !password.trim()) return;
    
    console.log('=== SIGN UP STARTING ===');
    alert('Sign up starting...'); // Visual feedback
    
    try {
      await signUp(email, password, displayName);
      console.log('=== SIGN UP SUCCESS ===');
      alert('Sign up successful! Check terminal for routing logs.'); // Visual feedback
    } catch (error) {
      console.error('=== SIGN UP ERROR ===', error);
      alert('Sign up failed: ' + (error as Error).message);
    }
    
    // Don't navigate here - let _layout.tsx handle routing based on onboarding status
  };

  const handleGoogle = async () => {
    try {
      await signInWithGoogle();
      // Don't navigate here - let _layout.tsx handle routing based on onboarding status
    } catch (error) {
      Alert.alert(
        'Google Sign In Failed',
        error instanceof Error ? error.message : 'Unable to sign in with Google. Please try again.'
      );
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Back */}
          <Pressable onPress={() => router.back()} style={styles.back}>
            <VText variant="caption" color={colors.textTertiary}>← Back</VText>
          </Pressable>

          {/* Header */}
          <View style={styles.header}>
            <VText variant="h1" serif weight="semibold">
              Begin your{'\n'}journey
            </VText>
            <GoldDivider width={32} style={{ marginTop: Spacing.md }} />
            <VText variant="bodySmall" color={colors.textSecondary} style={{ marginTop: Spacing.sm }}>
              Your account is private by default. Nothing is shared without your deliberate choice.
            </VText>
          </View>

          {/* Google sign-in */}
          <VButton
            label="Continue with Google"
            variant="secondary"
            fullWidth
            onPress={handleGoogle}
            loading={isLoading}
          />

          {/* Divider */}
          <View style={styles.orRow}>
            <View style={[styles.orLine, { backgroundColor: colors.border }]} />
            <VText variant="caption" color={colors.textTertiary} style={styles.orText}>
              or
            </VText>
            <View style={[styles.orLine, { backgroundColor: colors.border }]} />
          </View>

          {/* Form */}
          <View style={styles.form}>
            {/* Pseudonym toggle */}
            <Pressable
              onPress={() => setUsePseudonym(p => !p)}
              style={[
                styles.pseudonymToggle,
                {
                  backgroundColor: usePseudonym ? Colors.goldDim : colors.backgroundSecondary,
                  borderColor: usePseudonym ? Colors.gold + '44' : colors.border,
                },
              ]}
            >
              <View style={styles.pseudonymText}>
                <VText variant="bodySmall" weight="medium" color={colors.text}>
                  Use a pseudonym
                </VText>
                <VText variant="caption" color={colors.textTertiary}>
                  Your name will never appear publicly in Vīsiō
                </VText>
              </View>
              <View
                style={[
                  styles.toggle,
                  {
                    backgroundColor: usePseudonym ? Colors.gold : colors.border,
                  },
                ]}
              >
                <View
                  style={[
                    styles.toggleKnob,
                    {
                      transform: [{ translateX: usePseudonym ? 21 : 3 }],
                      backgroundColor: Colors.ivory,
                    },
                  ]}
                />
              </View>
            </Pressable>

            <VInput
              label={usePseudonym ? 'Pseudonym' : 'Your Name'}
              placeholder={usePseudonym ? 'e.g. The Quiet Heir' : 'Your full name'}
              value={displayName}
              onChangeText={setDisplayName}
              autoCapitalize="words"
            />
            <VInput
              label="Email Address"
              placeholder="your@email.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <VInput
              label="Password"
              placeholder="At least 8 characters"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>

          {/* Submit */}
          <VButton
            label="Create Account"
            variant="primary"
            fullWidth
            loading={isLoading}
            onPress={handleSignUp}
          />

          {/* Sign-in link */}
          <View style={styles.signinRow}>
            <VText variant="bodySmall" color={colors.textSecondary}>
              Already have an account?{' '}
            </VText>
            <Pressable onPress={() => router.replace('/onboarding/sign-in')}>
              <VText variant="bodySmall" color={colors.accent} weight="medium">
                Sign in
              </VText>
            </Pressable>
          </View>

          {/* Legal */}
          <VText
            variant="caption"
            color={colors.textTertiary}
            align="center"
            style={styles.legal}
          >
            By continuing you agree to our Terms of Service and Privacy Policy.
            We do not sell or use your data for advertising.
          </VText>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  scroll: {
    paddingHorizontal: Spacing.screen,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.xl,
  },
  back: {
    paddingTop: Spacing.md,
  },
  header: {
    gap: Spacing.xs,
    paddingTop: Spacing.lg,
  },
  orRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  orLine: {
    flex: 1,
    height: 1,
  },
  orText: {
    letterSpacing: 1,
  },
  form: {
    gap: Spacing.xl,
  },
  pseudonymToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radii.lg,
    borderWidth: 1,
  },
  pseudonymText: {
    flex: 1,
    gap: 2,
  },
  toggle: {
    width: 42,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    flexShrink: 0,
  },
  toggleKnob: {
    width: 18,
    height: 18,
    borderRadius: 9,
  },
  signinRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  legal: {
    paddingHorizontal: Spacing.lg,
    lineHeight: 18,
  },
});


