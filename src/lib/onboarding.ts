/**
 * Onboarding state management
 * Tracks user's journey through initial setup
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

const ONBOARDING_KEY = '@visio:onboarding_completed';
const ENTRY_POINT_KEY = '@visio:entry_point_selected';
const DISCOVERY_PROGRESS_KEY = '@visio:discovery_progress';
const DISCOVERY_SKIPPED_KEY = '@visio:discovery_skipped';

export type EntryPoint = 'know' | 'rough' | 'discover' | null;

export type OnboardingState = {
  hasSelectedEntryPoint: boolean;
  entryPoint: EntryPoint;
  isComplete: boolean;
  discoverySkipped: boolean;
};

/**
 * Get current onboarding state
 */
export async function getOnboardingState(): Promise<OnboardingState> {
  try {
    const [completed, entryPoint, skipped] = await Promise.all([
      AsyncStorage.getItem(ONBOARDING_KEY),
      AsyncStorage.getItem(ENTRY_POINT_KEY),
      AsyncStorage.getItem(DISCOVERY_SKIPPED_KEY),
    ]);

    return {
      hasSelectedEntryPoint: entryPoint !== null,
      entryPoint: (entryPoint as EntryPoint) || null,
      isComplete: completed === 'true',
      discoverySkipped: skipped === 'true',
    };
  } catch (err) {
    console.error('Error getting onboarding state:', err);
    return {
      hasSelectedEntryPoint: false,
      entryPoint: null,
      isComplete: false,
      discoverySkipped: false,
    };
  }
}

/**
 * Check if user has completed onboarding (backward compatibility)
 */
export async function hasCompletedOnboarding(): Promise<boolean> {
  try {
    const value = await AsyncStorage.getItem(ONBOARDING_KEY);
    return value === 'true';
  } catch (err) {
    console.error('Error checking onboarding status:', err);
    return false;
  }
}

/**
 * Save entry point selection
 */
export async function saveEntryPointSelection(entryPoint: EntryPoint): Promise<void> {
  try {
    await AsyncStorage.setItem(ENTRY_POINT_KEY, entryPoint || '');
    
    // If they chose "know" (already have vision), mark onboarding complete immediately
    // They can start using the app right away
    if (entryPoint === 'know') {
      await markOnboardingComplete();
    }
  } catch (err) {
    console.error('Error saving entry point:', err);
  }
}

/**
 * Mark onboarding as completed
 * Call this when user finishes Discovery or creates their first vision
 */
export async function markOnboardingComplete(): Promise<void> {
  try {
    await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
  } catch (err) {
    console.error('Error marking onboarding complete:', err);
  }
}

/**
 * Save discovery progress (for resuming later)
 */
export async function saveDiscoveryProgress(progress: {
  currentStep: string;
  completedSteps: string[];
}): Promise<void> {
  try {
    await AsyncStorage.setItem(DISCOVERY_PROGRESS_KEY, JSON.stringify(progress));
  } catch (err) {
    console.error('Error saving discovery progress:', err);
  }
}

/**
 * Get discovery progress
 */
export async function getDiscoveryProgress(): Promise<{
  currentStep: string;
  completedSteps: string[];
} | null> {
  try {
    const data = await AsyncStorage.getItem(DISCOVERY_PROGRESS_KEY);
    return data ? JSON.parse(data) : null;
  } catch (err) {
    console.error('Error getting discovery progress:', err);
    return null;
  }
}

/**
 * Mark discovery as skipped — shows a reminder banner on the Vision screen
 */
export async function markDiscoverySkipped(): Promise<void> {
  try {
    await Promise.all([
      AsyncStorage.setItem(DISCOVERY_SKIPPED_KEY, 'true'),
      markOnboardingComplete(),
    ]);
  } catch (err) {
    console.error('Error marking discovery skipped:', err);
  }
}

/**
 * Complete discovery journey (alias for consistency)
 */
export async function markDiscoveryComplete(): Promise<void> {
  return completeDiscovery();
}

/**
 * Complete discovery journey
 */
export async function completeDiscovery(): Promise<void> {
  try {
    await Promise.all([
      markOnboardingComplete(),
      AsyncStorage.removeItem(DISCOVERY_PROGRESS_KEY),
      AsyncStorage.removeItem(DISCOVERY_SKIPPED_KEY), // Clear skip flag on proper completion
    ]);
  } catch (err) {
    console.error('Error completing discovery:', err);
  }
}

/**
 * Reset onboarding status (for testing)
 */
export async function resetOnboarding(): Promise<void> {
  try {
    await Promise.all([
      AsyncStorage.removeItem(ONBOARDING_KEY),
      AsyncStorage.removeItem(ENTRY_POINT_KEY),
      AsyncStorage.removeItem(DISCOVERY_PROGRESS_KEY),
    ]);
  } catch (err) {
    console.error('Error resetting onboarding:', err);
  }
}

