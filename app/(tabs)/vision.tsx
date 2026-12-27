/**
 * Vision screen — the user's vision board.
 * Full-screen imagery, controls hidden until tapped.
 * This is the emotional centrepiece of the app.
 */
import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  Pressable,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../src/context/ThemeContext';
import { useVisions } from '../../src/hooks/useVisions';
import { VisionForm } from '../../src/components/forms/VisionForm';
import { ActionSheet } from '../../src/components/ui/ActionSheet';
import { ConfirmDialog } from '../../src/components/ui/ConfirmDialog';
import { deleteVision } from '../../src/lib/api';
import { getOnboardingState } from '../../src/lib/onboarding';
import {
  Colors,
  Spacing,
  Radii,
  Typography,
  TRACKS,
  Shadows,
} from '../../src/constants/theme';
import { VText } from '../../src/components/ui/Text';
import { GoldDivider } from '../../src/components/ui/GoldDivider';
import { VButton } from '../../src/components/ui/Button';
import { BackgroundTexture } from '../../src/components/ui/BackgroundTexture';
import type { TrackId } from '../../src/constants/theme';
import type { Vision } from '../../src/types';

const { width: SCREEN_W } = Dimensions.get('window');

// ─── Discovery reminder banner ────────────────────────────────────────────────

function DiscoveryBanner({ onDismiss }: { onDismiss: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={() => router.push('/discovery')}
      style={[styles.banner, { backgroundColor: Colors.gold + '15', borderColor: Colors.gold + '40' }]}
    >
      <View style={styles.bannerBody}>
        <VText variant="caption" weight="semibold" color={Colors.gold}>
          Discovery Journey incomplete
        </VText>
        <VText variant="bodySmall" color={colors.textSecondary} style={{ marginTop: 2 }}>
          You skipped the guided reflection. Tap here to continue and build a more intentional vision.
        </VText>
      </View>
      <Pressable onPress={onDismiss} hitSlop={12} style={styles.bannerClose}>
        <VText variant="caption" color={colors.textTertiary}>✕</VText>
      </Pressable>
    </Pressable>
  );
}

// ─── Vision statement section ─────────────────────────────────────────────────

function VisionStatement({
  vision,
  onEdit,
  colors,
}: {
  vision: Vision | null;
  onEdit: () => void;
  colors: ReturnType<typeof useTheme>['colors'];
}) {
  if (!vision) return null;

  return (
    <View style={[styles.statementCard, { backgroundColor: colors.surface, ...Shadows.md }]}>
      <VText variant="overline" color={colors.textTertiary}>Vision Statement</VText>
      <GoldDivider width={28} style={{ marginVertical: Spacing.sm }} />
      <VText variant="h2" serif italic color={colors.text} style={styles.statementText}>
        "{vision.statement || vision.title}"
      </VText>
      <View style={styles.statementActions}>
        <VButton label="Edit Statement" variant="ghost" size="sm" onPress={onEdit} />
      </View>
    </View>
  );
}

// ─── Active tracks list ───────────────────────────────────────────────────────

function ActiveTracksList({ activeTracks }: { activeTracks: TrackId[] }) {
  const { colors } = useTheme();
  const activeSet = new Set(activeTracks);

  return (
    <View style={[styles.tracksCard, { backgroundColor: colors.surface, ...Shadows.sm }]}>
      <VText variant="overline" color={colors.textTertiary}>Focus Tracks</VText>
      <GoldDivider width={28} style={{ marginVertical: Spacing.sm }} />
      <View style={styles.tracksList}>
        {TRACKS.map(track => {
          const isActive = activeSet.size === 0 || activeSet.has(track.id as TrackId);
          return (
            <View key={track.id} style={styles.trackRow}>
              <View
                style={[
                  styles.trackDot,
                  { backgroundColor: isActive ? Colors.gold : colors.border },
                ]}
              />
              <VText
                variant="body"
                color={isActive ? colors.text : colors.textTertiary}
                weight={isActive ? 'medium' : 'regular'}
              >
                {track.label}
              </VText>
            </View>
          );
        })}
      </View>
      <VButton
        label="Manage Tracks"
        variant="ghost"
        size="sm"
        onPress={() => alert('Track management coming soon!')}
        style={{ marginTop: Spacing.md }}
      />
    </View>
  );
}

// ─── Next step nudge — vision → goals ────────────────────────────────────────

function GoalNudge() {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={() => router.push('/(tabs)/goals')}
      style={[styles.nudgeCard, { backgroundColor: colors.surface, borderColor: Colors.gold + '33', ...Shadows.sm }]}
    >
      <View style={styles.nudgeContent}>
        <VText variant="caption" weight="semibold" color={colors.text}>
          Now set your goals
        </VText>
        <VText variant="bodySmall" color={colors.textSecondary} style={{ marginTop: 2 }}>
          Break your vision into goals for each track you care about.
        </VText>
      </View>
      <VText variant="h3" color={Colors.gold}>→</VText>
    </Pressable>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function VisionScreen() {
  const { colors } = useTheme();
  const { visions, isLoading, error, refresh } = useVisions();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showVisionForm, setShowVisionForm] = useState(false);
  const [editingVision, setEditingVision] = useState<Vision | null>(null);
  const [showActionSheet, setShowActionSheet] = useState(false);
  const [selectedVision, setSelectedVision] = useState<Vision | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDiscoveryBanner, setShowDiscoveryBanner] = useState(false);

  const primaryVision = visions[0] || null;
  const hasVision = !!primaryVision;

  // Show banner only if user explicitly skipped the discovery journey
  useEffect(() => {
    getOnboardingState().then(state => {
      setShowDiscoveryBanner(state.discoverySkipped);
    });
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refresh();
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleCreateVision = () => {
    if (hasVision) {
      handleEditVision(primaryVision);
      return;
    }
    setEditingVision(null);
    setShowVisionForm(true);
  };

  const handleEditVision = (vision: Vision) => {
    setEditingVision(vision);
    setShowVisionForm(true);
  };

  const handleDeleteVision = async () => {
    if (!selectedVision) return;
    try {
      setIsDeleting(true);
      await deleteVision(selectedVision.id);
      setShowDeleteConfirm(false);
      setSelectedVision(null);
      await refresh();
    } catch (err) {
      console.error('Failed to delete vision:', err);
      alert('Failed to delete vision. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading && visions.length === 0) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
        <BackgroundTexture />
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={Colors.gold} />
        </View>
      </SafeAreaView>
    );
  }

  if (error && visions.length === 0) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
        <BackgroundTexture />
        <View style={styles.centerContainer}>
          <VText variant="h3" color={colors.text} align="center" style={{ marginBottom: Spacing.sm }}>
            Unable to load
          </VText>
          <VText variant="bodySmall" color={colors.textSecondary} align="center" style={{ marginBottom: Spacing.lg }}>
            {error.message}
          </VText>
          <VButton label="Try Again" variant="primary" onPress={refresh} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <BackgroundTexture />
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor={Colors.gold} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <VText variant="h1" serif weight="semibold">Your Vision</VText>
          <VText variant="bodySmall" color={colors.textSecondary}>
            The private gallery of your becoming
          </VText>
        </View>

        {/* Discovery journey reminder */}
        {showDiscoveryBanner && (
          <DiscoveryBanner onDismiss={() => setShowDiscoveryBanner(false)} />
        )}

        {/* Vision statement */}
        <VisionStatement
          vision={primaryVision}
          onEdit={() => primaryVision && handleEditVision(primaryVision)}
          colors={colors}
        />

        {/* Empty state */}
        {!hasVision ? (
          <View style={styles.emptyState}>
            <VText variant="h2" serif italic color={colors.textSecondary} align="center">
              No vision yet
            </VText>
            <VText
              variant="bodySmall"
              color={colors.textTertiary}
              align="center"
              style={{ marginTop: Spacing.sm, marginBottom: Spacing.lg }}
            >
              Start by writing your primary vision statement — the direction your life is heading.
            </VText>
            <VButton label="Create Your Vision" variant="primary" onPress={handleCreateVision} />
          </View>
        ) : (
          <>
            {/* Nudge: go set goals */}
            <GoalNudge />

            {/* Focus tracks */}
            <ActiveTracksList activeTracks={primaryVision.activeTracks ?? []} />
          </>
        )}
      </ScrollView>

      <VisionForm
        visible={showVisionForm}
        onClose={() => setShowVisionForm(false)}
        onSuccess={() => refresh()}
        vision={editingVision}
      />

      <ActionSheet
        visible={showActionSheet}
        onClose={() => setShowActionSheet(false)}
        title={selectedVision?.statement}
        options={[
          { label: 'Edit Vision', icon: '✏️', onPress: () => { if (selectedVision) handleEditVision(selectedVision); } },
          { label: 'Delete Vision', icon: '🗑️', destructive: true, onPress: () => setShowDeleteConfirm(true) },
        ]}
      />

      <ConfirmDialog
        visible={showDeleteConfirm}
        title="Delete Vision?"
        message="This will permanently delete your vision and cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        destructive
        isLoading={isDeleting}
        onConfirm={handleDeleteVision}
        onCancel={() => setShowDeleteConfirm(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.screen,
  },
  scroll: {
    paddingHorizontal: Spacing.screen,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.xl,
  },
  header: {
    paddingTop: Spacing.xl,
    gap: Spacing.xs,
  },

  // Discovery banner
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radii.lg,
    borderWidth: 1,
  },
  bannerBody: {
    flex: 1,
  },
  bannerClose: {
    paddingTop: 2,
  },

  // Vision statement card
  statementCard: {
    borderRadius: Radii.xl,
    padding: Spacing.xl,
    gap: Spacing.sm,
  },
  statementText: {
    lineHeight: 40,
  },
  statementActions: {
    flexDirection: 'row',
    marginTop: Spacing.xs,
  },

  // Nudge card
  nudgeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.lg,
    borderRadius: Radii.xl,
    borderWidth: 1,
  },
  nudgeContent: {
    flex: 1,
  },

  // Active tracks card
  tracksCard: {
    borderRadius: Radii.xl,
    padding: Spacing.xl,
  },
  tracksList: {
    gap: Spacing.sm,
  },
  trackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  trackDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },

  // Empty state
  emptyState: {
    paddingVertical: Spacing.xxxl,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
  },
});



