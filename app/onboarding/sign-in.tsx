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
import { useAuth } from '../../src/context/AuthContext';
import { useTheme } from '../../src/context/ThemeContext';
import { Colors, Spacing } from '../../src/constants/theme';
import { VText } from '../../src/components/ui/Text';
import { VInput } from '../../src/components/ui/Input';
import { VButton } from '../../src/components/ui/Button';
import { GoldDivider } from '../../src/components/ui/GoldDivider';

export default function SignInScreen() {
  const { colors } = useTheme();
  const { signInWithEmail, signInWithGoogle, isLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSignIn = async () => {
    try {
      await signInWithEmail(email, password);
      // Don't navigate here - let _layout.tsx handle routing based on onboarding status
    } catch (error) {
      Alert.alert(
        'Sign In Failed',
        error instanceof Error ? error.message : 'Unable to sign in. Please try again.'
      );
    }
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
          <Pressable onPress={() => router.back()} style={styles.back}>
            <VText variant="caption" color={colors.textTertiary}>← Back</VText>
          </Pressable>

          <View style={styles.header}>
            <VText variant="h1" serif weight="semibold">
              Welcome{'\n'}back
            </VText>
            <GoldDivider width={32} style={{ marginTop: Spacing.md }} />
          </View>

          <VButton
            label="Continue with Google"
            variant="secondary"
            fullWidth
            onPress={handleGoogle}
            loading={isLoading}
          />

          <View style={styles.orRow}>
            <View style={[styles.orLine, { backgroundColor: colors.border }]} />
            <VText variant="caption" color={colors.textTertiary}>or</VText>
            <View style={[styles.orLine, { backgroundColor: colors.border }]} />
          </View>

          <View style={styles.form}>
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
              placeholder="Your password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>

          <VButton
            label="Sign In"
            variant="primary"
            fullWidth
            loading={isLoading}
            onPress={handleSignIn}
          />

          <View style={styles.signupRow}>
            <VText variant="bodySmall" color={colors.textSecondary}>
              Don't have an account?{' '}
            </VText>
            <Pressable onPress={() => router.replace('/onboarding/sign-up')}>
              <VText variant="bodySmall" color={colors.accent} weight="medium">
                Create one
              </VText>
            </Pressable>
          </View>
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
  back: { paddingTop: Spacing.md },
  header: { gap: Spacing.xs, paddingTop: Spacing.lg },
  orRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  orLine: { flex: 1, height: 1 },
  form: { gap: Spacing.xl },
  signupRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
});


