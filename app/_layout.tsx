/**
 * Root layout — loads fonts, provides theme and auth, controls routing.
 */
import React, { useEffect } from 'react';
import { Stack, router, usePathname, useRootNavigationState } from 'expo-router';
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
import { getOnboardingState } from '../src/lib/onboarding';
import { WordmarkLoader } from '../src/components/ui/WordmarkLoader';

// Keep splash on screen until fonts are ready
SplashScreen.preventAutoHideAsync();

type OnboardingState = {
  isComplete: boolean;
  hasSelectedEntryPoint: boolean;
  entryPoint: string | null;
};

function resolveInitialRoute(
  isAuthenticated: boolean,
  onboardingState: OnboardingState | null
) {
  if (!isAuthenticated) {
    return '/onboarding' as const;
  }

  if (!onboardingState) {
    return null;
  }

  if (onboardingState.isComplete) {
    return '/(tabs)/today' as const;
  }

  if (!onboardingState.hasSelectedEntryPoint) {
    return '/onboarding/entry-point' as const;
  }

  if (onboardingState.entryPoint === 'know') {
    return '/(tabs)/vision' as const;
  }

  if (onboardingState.entryPoint === 'rough' || onboardingState.entryPoint === 'discover') {
    return '/discovery' as const;
  }

  return '/onboarding/entry-point' as const;
}

function AppNavigator() {
  const { colors } = useTheme();
  const { isAuthenticated, isLoading, user } = useAuth();
  const navState = useRootNavigationState();
  const pathname = usePathname();
  const [onboardingState, setOnboardingState] = React.useState<OnboardingState | null>(null);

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
    if (!navState?.key || isLoading) return;

    const target = resolveInitialRoute(isAuthenticated, onboardingState);
    if (!target) return;

    console.log('[Routing] →', target);
    router.replace(target);
  }, [isAuthenticated, user, onboardingState, isLoading, navState?.key]);

  // Redirect away from root ("/" / "visio:///") whenever it is visited directly
  useEffect(() => {
    if (!navState?.key || isLoading || pathname !== '/') return;

    const target = resolveInitialRoute(isAuthenticated, onboardingState);
    if (!target) return;

    console.log('[Root Redirect] →', target);
    router.replace(target);
  }, [pathname, isAuthenticated, onboardingState, isLoading, navState?.key]);

  if (isLoading || (isAuthenticated && !onboardingState)) {
    return <WordmarkLoader />;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
        animation: 'fade',
      }}
    >
      <Stack.Screen name="index" />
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

