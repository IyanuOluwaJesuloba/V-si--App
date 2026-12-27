/**
 * Profile screen — user info, settings, and sign out
 */
import React, { useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '../src/context/ThemeContext';
import { useAuth } from '../src/context/AuthContext';
import { resetOnboarding } from '../src/lib/onboarding';
import {
  Colors,
  Spacing,
  Radii,
  Shadows,
} from '../src/constants/theme';
import { VText } from '../src/components/ui/Text';
import { GoldDivider } from '../src/components/ui/GoldDivider';
import { VButton } from '../src/components/ui/Button';
import { BackgroundTexture } from '../src/components/ui/BackgroundTexture';

// ─── Profile info card ────────────────────────────────────────────────────────

function ProfileCard() {
  const { colors } = useTheme();
  const { user } = useAuth();

  if (!user) return null;

  // Get initials for avatar
  const initials = user.displayName
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <View style={[styles.profileCard, { backgroundColor: colors.surface, ...Shadows.md }]}>
      {/* Avatar */}
      <View style={[styles.avatar, { backgroundColor: Colors.navy50 }]}>
        <VText variant="h2" serif color={Colors.gold}>
          {initials}
        </VText>
      </View>

      {/* User info */}
      <View style={styles.userInfo}>
        <VText variant="h2" serif weight="semibold">
          {user.displayName}
        </VText>
        <VText variant="bodySmall" color={colors.textSecondary}>
          {user.email}
        </VText>
      </View>

      <GoldDivider style={{ marginVertical: Spacing.lg }} />

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <VText variant="caption" color={colors.textTertiary}>
            Member Since
          </VText>
          <VText variant="body" weight="medium">
            {new Date(user.createdAt).toLocaleDateString('en-US', {
              month: 'short',
              year: 'numeric',
            })}
          </VText>
        </View>
        <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
        <View style={styles.statItem}>
          <VText variant="caption" color={colors.textTertiary}>
            Membership
          </VText>
          <VText variant="body" weight="medium" style={{ textTransform: 'capitalize' }}>
            {user.membershipTier}
          </VText>
        </View>
      </View>
    </View>
  );
}

// ─── Menu item ────────────────────────────────────────────────────────────────

type MenuItemProps = {
  icon: string;
  label: string;
  onPress: () => void;
  destructive?: boolean;
};

function MenuItem({ icon, label, onPress, destructive }: MenuItemProps) {
  const { colors } = useTheme();

  return (
    <Pressable
      style={[
        styles.menuItem,
        { backgroundColor: colors.surface, ...Shadows.sm },
      ]}
      onPress={onPress}
    >
      <VText variant="h3" style={styles.menuIcon}>
        {icon}
      </VText>
      <VText
        variant="body"
        weight="medium"
        color={destructive ? Colors.error : colors.text}
        style={styles.menuLabel}
      >
        {label}
      </VText>
      <VText variant="body" color={colors.textTertiary}>
        →
      </VText>
    </Pressable>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function ProfileScreen() {
  const { colors, isDark, setMode } = useTheme();
  const { user, signOut } = useAuth();
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            try {
              setIsSigningOut(true);
              await signOut();
              // Navigation will be handled by auth state change
            } catch (err) {
              console.error('Failed to sign out:', err);
              Alert.alert('Error', 'Failed to sign out. Please try again.');
            } finally {
              setIsSigningOut(false);
            }
          },
        },
      ]
    );
  };

  const handleEditProfile = () => {
    Alert.alert('Coming Soon', 'Profile editing will be available in the next update.');
  };

  const handleSettings = () => {
    Alert.alert('Coming Soon', 'Settings will be available in the next update.');
  };

  const handleHelp = () => {
    Alert.alert('Coming Soon', 'Help & Support will be available in the next update.');
  };

  const handleToggleTheme = () => {
    setMode(isDark ? 'light' : 'dark');
  };

  const handleResetOnboarding = () => {
    Alert.alert(
      'Reset Onboarding',
      'This will reset the onboarding flow. You will be shown the entry point screen on next launch.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            await resetOnboarding();
            Alert.alert('Success', 'Onboarding has been reset. Sign out and sign back in to see the entry point screen.');
          },
        },
      ]
    );
  };

  if (!user) {
    return (
      <SafeAreaView
        style={[styles.safe, { backgroundColor: colors.background }]}
        edges={['top']}
      >
        <BackgroundTexture />
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={Colors.gold} />
        </View>
      </SafeAreaView>
    );
  }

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
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} hitSlop={12}>
            <VText variant="h3" color={colors.accent}>
              ← Back
            </VText>
          </Pressable>
          <VText variant="h1" serif weight="semibold" style={styles.title}>
            Profile
          </VText>
        </View>

        {/* Profile card */}
        <ProfileCard />

        {/* Menu items */}
        <View style={styles.menuSection}>
          <VText variant="overline" color={colors.textTertiary} style={styles.sectionLabel}>
            ACCOUNT
          </VText>
          <MenuItem
            icon="✏️"
            label="Edit Profile"
            onPress={handleEditProfile}
          />
          <MenuItem
            icon="⚙️"
            label="Settings"
            onPress={handleSettings}
          />
        </View>

        <View style={styles.menuSection}>
          <VText variant="overline" color={colors.textTertiary} style={styles.sectionLabel}>
            PREFERENCES
          </VText>
          <MenuItem
            icon={isDark ? '🌙' : '☀️'}
            label={isDark ? 'Dark Mode' : 'Light Mode'}
            onPress={handleToggleTheme}
          />
        </View>

        <View style={styles.menuSection}>
          <VText variant="overline" color={colors.textTertiary} style={styles.sectionLabel}>
            SUPPORT
          </VText>
          <MenuItem
            icon="❓"
            label="Help & Support"
            onPress={handleHelp}
          />
        </View>

        {/* Sign out button */}
        <VButton
          label={isSigningOut ? 'Signing Out...' : 'Sign Out'}
          variant="ghost"
          fullWidth
          onPress={handleSignOut}
          disabled={isSigningOut}
          style={styles.signOutButton}
        />

        {/* App version */}
        <Pressable onLongPress={handleResetOnboarding}>
          <VText variant="caption" color={colors.textTertiary} align="center" style={styles.version}>
            Vīsiō v1.0.0
          </VText>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scroll: {
    paddingHorizontal: Spacing.screen,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.xl,
  },
  header: {
    paddingTop: Spacing.xl,
    gap: Spacing.md,
  },
  title: {
    marginTop: Spacing.xs,
  },
  profileCard: {
    borderRadius: Radii.xl,
    padding: Spacing.xl,
    alignItems: 'center',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  userInfo: {
    alignItems: 'center',
    gap: Spacing.xs,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.xs,
  },
  statDivider: {
    width: 1,
    height: 40,
    opacity: 0.3,
  },
  menuSection: {
    gap: Spacing.md,
  },
  sectionLabel: {
    marginBottom: -Spacing.xs,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    borderRadius: Radii.lg,
    gap: Spacing.md,
  },
  menuIcon: {
    width: 24,
  },
  menuLabel: {
    flex: 1,
  },
  signOutButton: {
    marginTop: Spacing.lg,
  },
  version: {
    marginTop: Spacing.md,
  },
});
