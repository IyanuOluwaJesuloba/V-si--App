/**
 * Root layout — loads fonts, provides theme and auth, controls routing.
 */
import React, { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { Stack, router, useRootNavigationState } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import {
  useFonts,
  CormorantGaramond_400Regular,
  CormorantGaramond_400Regular_Italic,
  CormorantGaramond_500Medium,
  CormorantGaramond_600SemiBold,
} from '@expo-google-fonts/cormorant-garamond';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
} from '@expo-google-fonts/inter';

import { ThemeProvider, useTheme } from '../src/context/ThemeContext';
import { AuthProvider, useAuth } from '../src/context/AuthContext';
import { getOnboardingState, getDiscoveryProgress } from '../src/lib/onboarding';
import { Colors } from '../src/constants/theme';

// Keep splash on screen until fonts are ready
SplashScreen.preventAutoHideAsync();

function AppNavigator() {
  const { colors } = useTheme();
  const { isAuthenticated, isLoading, user } = useAuth();
  const navState = useRootNavigationState();
  const [onboardingState, setOnboardingState] = React.useState<{
    isComplete: boolean;
    hasSelectedEntryPoint: boolean;
    entryPoint: string | null;
  } | null>(null);

  console.log('========================================');
  console.log('=== APP NAVIGATOR RENDER ===');
  console.log('Auth State:', { isAuthenticated, isLoading, user: user?.email });
  console.log('========================================');

  // Load onboarding state when user authenticates
  useEffect(() => {
    async function loadOnboardingState() {
      if (!isAuthenticated || !user) {
        setOnboardingState(null);
        return;
      }

      const state = await getOnboardingState();
      console.log('[Onboarding State Loaded]', state);
      setOnboardingState(state);
    }

    loadOnboardingState();
  }, [isAuthenticated, user]);

  // Handle navigation based on auth and onboarding state
  useEffect(() => {
    if (!navState?.key) return;
    if (isLoading) return;

    console.log('[Navigation Check]', { 
      isAuthenticated, 
      user: user?.email,
      onboardingState 
    });

    // Not authenticated - show welcome
    if (!isAuthenticated) {
      console.log('[Routing] → Welcome (not authenticated)');
      router.replace('/onboarding');
      return;
    }

    // Authenticated but onboarding state not loaded yet
    if (!onboardingState) {
      console.log('[Waiting] Onboarding state loading...');
      return;
    }

    // Onboarding complete - go to main app
    if (onboardingState.isComplete) {
      console.log('[Routing] → Main app (onboarding complete)');
      router.replace('/(tabs)/today');
      return;
    }

    // Need to select entry point
    if (!onboardingState.hasSelectedEntryPoint) {
      console.log('[Routing] → Entry point selection');
      router.replace('/onboarding/entry-point');
      return;
    }

    // Entry point selected, resume journey
    if (onboardingState.entryPoint === 'know') {
      console.log('[Routing] → Vision board (knows vision)');
      router.replace('/(tabs)/vision');
    } else if (onboardingState.entryPoint === 'rough' || onboardingState.entryPoint === 'discover') {
      console.log('[Routing] → Discovery journey');
      router.replace('/discovery');
    } else {
      console.log('[Routing] → Entry point (fallback)');
      router.replace('/onboarding/entry-point');
    }
  }, [isAuthenticated, user, onboardingState, isLoading, navState?.key]);

  if (isLoading || (isAuthenticated && !onboardingState)) {
    return (
      <View style={[styles.loading, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={Colors.gold} />
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
        animation: 'fade',
      }}
    >
      <Stack.Screen name="onboarding" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="discovery" />
      <Stack.Screen name="profile" />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    CormorantGaramond_400Regular,
    CormorantGaramond_400Regular_Italic,
    CormorantGaramond_500Medium,
    CormorantGaramond_600SemiBold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  return (
    <ThemeProvider>
      <AuthProvider>
        <AppNavigator />
      </AuthProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

