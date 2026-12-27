/**
 * Today screen — up to three daily actions, each showing the goal it serves.
 * This is the user's daily home: calm, focused, never overwhelming.
 */
import React, { useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Pressable,
  Animated,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useTheme } from '../../src/context/ThemeContext';
import { useAuth } from '../../src/context/AuthContext';
import { useTodayActions } from '../../src/hooks/useTodayActions';
import { useVisions } from '../../src/hooks/useVisions';
import { ActionForm } from '../../src/components/forms/ActionForm';
import { ActionSheet } from '../../src/components/ui/ActionSheet';
import { ConfirmDialog } from '../../src/components/ui/ConfirmDialog';
import { deleteAction } from '../../src/lib/api';
import { Colors, Spacing, Radii, Shadows, Typography } from '../../src/constants/theme';
import { VText } from '../../src/components/ui/Text';
import { GoldDivider } from '../../src/components/ui/GoldDivider';
import { TrackPill } from '../../src/components/ui/TrackPill';
import { BackgroundTexture } from '../../src/components/ui/BackgroundTexture';
import { VButton } from '../../src/components/ui/Button';
import type { TrackId } from '../../src/constants/theme';
import type { CheckInStatus } from '../../src/types';

// ─── Real data types ──────────────────────────────────────────────────────────

type TodayAction = {
  id: string;
  title: string;
  goalTitle?: string;
  trackId?: TrackId;
  is_completed: boolean;
};

const GREETING_BY_HOUR = (): string => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
};

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function formatDate(d: Date): string {
  const day = d.getDate();
  const month = MONTH_NAMES[d.getMonth()];
  const year = d.getFullYear();
  return `${day} ${month} ${year}`;
}

// ─── Action card ─────────────────────────────────────────────────────────────

function ActionCard({
  action,
  onToggle,
  onLongPress,
}: {
  action: TodayAction;
  onToggle: (id: string, isCompleted: boolean) => Promise<void>;
  onLongPress?: () => void;
}) {
  const { colors } = useTheme();
  const [isUpdating, setIsUpdating] = useState(false);
  const isDone = action.is_completed;

  const handleCheck = async () => {
    if (isUpdating) return;
    
    try {
      setIsUpdating(true);
      if (!isDone) {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      await onToggle(action.id, !isDone);
    } catch (err) {
      console.error('Failed to toggle action:', err);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <Pressable onLongPress={onLongPress}>
      <View
        style={[
          styles.actionCard,
          {
            backgroundColor: colors.surface,
            borderColor: isDone ? Colors.gold + '44' : colors.border,
            ...Shadows.sm,
          },
          isDone && { opacity: 0.7 },
        ]}
      >
        {/* Check circle */}
        <Pressable 
          onPress={handleCheck} 
          style={styles.checkArea} 
          hitSlop={12}
          disabled={isUpdating}
        >
          <View
            style={[
              styles.checkCircle,
              {
                borderColor: isDone ? Colors.gold : colors.border,
                backgroundColor: isDone ? Colors.gold : Colors.transparent,
              },
            ]}
          >
            {isUpdating ? (
              <ActivityIndicator size="small" color={colors.text} />
            ) : isDone ? (
              <VText style={styles.checkMark} color={Colors.navy}>✓</VText>
            ) : null}
          </View>
        </Pressable>

        {/* Content */}
        <View style={styles.actionContent}>
          <VText
            variant="body"
            weight="medium"
            color={isDone ? colors.textTertiary : colors.text}
            style={isDone ? styles.strikethrough : undefined}
          >
            {action.title}
          </VText>
          {(action.trackId || action.goalTitle) && (
            <View style={styles.actionMeta}>
              {action.trackId && <TrackPill trackId={action.trackId} />}
              {action.goalTitle && (
                <VText variant="caption" color={colors.textTertiary}>
                  {action.goalTitle}
                </VText>
              )}
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
}

// ─── Weekly ring ─────────────────────────────────────────────────────────────

function WeekStrip() {
  const { colors } = useTheme();
  const today = new Date();
  const dayOfWeek = today.getDay(); // 0 = Sun
  const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  // Mock: days before today are "done"
  const mockDone = [true, true, true, false, false, false, false];

  return (
    <View style={styles.weekStrip}>
      {days.map((d, i) => {
        const isToday = i === dayOfWeek;
        const done = mockDone[i];
        return (
          <View key={i} style={styles.dayItem}>
            <VText
              variant="micro"
              color={isToday ? colors.accent : colors.textTertiary}
              style={styles.dayLabel}
            >
              {d}
            </VText>
            <View
              style={[
                styles.dayDot,
                {
                  backgroundColor: done
                    ? Colors.gold
                    : isToday
                    ? colors.backgroundSecondary
                    : colors.borderSubtle,
                  borderColor: isToday ? colors.accent : Colors.transparent,
                  borderWidth: isToday ? 1.5 : 0,
                },
              ]}
            />
          </View>
        );
      })}
    </View>
  );
}

// ─── Screen ──────────────────────────────────────────────────────────────────

export default function TodayScreen() {
  const { colors, isDark } = useTheme();
  const { user } = useAuth();
  const router = useRouter();
  const { actions, isLoading, error, completeAction, refresh } = useTodayActions();
  const { visions } = useVisions();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showActionForm, setShowActionForm] = useState(false);
  const [editingAction, setEditingAction] = useState<any>(null);
  const [showActionSheet, setShowActionSheet] = useState(false);
  const [selectedAction, setSelectedAction] = useState<TodayAction | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const today = new Date();

  const doneCount = actions.filter(a => a.is_completed).length;
  const totalCount = actions.length;
  const allDone = totalCount > 0 && doneCount === totalCount;

  // Get the first vision statement
  const primaryVision = visions.find(v => v.statement) || null;

  const handleToggleAction = async (id: string, isCompleted: boolean) => {
    try {
      await completeAction(id, isCompleted);
    } catch (err) {
      console.error('Failed to toggle action:', err);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refresh();
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleCreateAction = () => {
    setEditingAction(null);
    setShowActionForm(true);
  };

  const handleEditAction = (action: any) => {
    setEditingAction(action);
    setShowActionForm(true);
  };

  const handleActionSuccess = () => {
    refresh();
  };

  const handleActionLongPress = (action: TodayAction) => {
    setSelectedAction(action);
    setShowActionSheet(true);
  };

  const handleDeleteAction = async () => {
    if (!selectedAction) return;

    try {
      setIsDeleting(true);
      await deleteAction(selectedAction.id);
      setShowDeleteConfirm(false);
      setSelectedAction(null);
      await refresh();
    } catch (err) {
      console.error('Failed to delete action:', err);
      alert('Failed to delete action. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  // Loading state
  if (isLoading && actions.length === 0) {
    return (
      <SafeAreaView
        style={[styles.safe, { backgroundColor: colors.background }]}
        edges={['top']}
      >
        <BackgroundTexture />
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={Colors.gold} />
          <VText variant="caption" color={colors.textTertiary} style={{ marginTop: Spacing.md }}>
            Loading your day...
          </VText>
        </View>
      </SafeAreaView>
    );
  }

  // Error state
  if (error && actions.length === 0) {
    return (
      <SafeAreaView
        style={[styles.safe, { backgroundColor: colors.background }]}
        edges={['top']}
      >
        <BackgroundTexture />
        <View style={styles.centerContainer}>
          <VText variant="h3" color={colors.text} align="center" style={{ marginBottom: Spacing.sm }}>
            Unable to load actions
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
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.background }]}
      edges={['top']}
    >
      <BackgroundTexture />
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={Colors.gold}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <VText variant="caption" color={colors.textTertiary}>
              {formatDate(today)}
            </VText>
            <VText variant="h2" serif weight="semibold" style={styles.greeting}>
              {GREETING_BY_HOUR()},{'\n'}
              {user?.displayName ?? 'Your Highness'}
            </VText>
          </View>
          <Pressable
            onPress={() => router.push('/profile')}
            style={[styles.profileButton, { backgroundColor: colors.surface, ...Shadows.sm }]}
            hitSlop={12}
          >
            <VText variant="h3">👤</VText>
          </Pressable>
        </View>
        
        <GoldDivider width={32} style={styles.divider} />

        {/* Week strip */}
        <WeekStrip />

        {/* Vision statement teaser */}
        {primaryVision && (
          <View
            style={[
              styles.visionTeaser,
              {
                backgroundColor: isDark ? Colors.navy50 : Colors.ivory50,
                borderColor: Colors.gold + '30',
              },
            ]}
          >
            <VText
              variant="caption"
              color={colors.textTertiary}
              weight="medium"
              style={styles.overline}
            >
              YOUR VISION
            </VText>
            <VText
              variant="h3"
              serif
              italic
              color={colors.text}
              style={styles.visionStatement}
            >
              "{primaryVision.statement}"
            </VText>
          </View>
        )}

        {/* Actions section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <VText variant="overline" color={colors.textTertiary}>
              Today's Actions
            </VText>
            {totalCount > 0 && (
              <VText variant="caption" color={colors.accent} weight="medium">
                {doneCount}/{totalCount}
              </VText>
            )}
          </View>

          {allDone && (
            <View
              style={[styles.allDoneBanner, { borderColor: Colors.gold + '40' }]}
            >
              <VText
                variant="bodySmall"
                serif
                italic
                color={Colors.gold}
                align="center"
              >
                You have tended to what matters today.
              </VText>
            </View>
          )}

          {actions.length === 0 ? (
            <View style={styles.emptyState}>
              <VText variant="h3" serif italic color={colors.textSecondary} align="center">
                No actions for today
              </VText>
              <VText variant="bodySmall" color={colors.textTertiary} align="center" style={{ marginTop: Spacing.xs, marginBottom: Spacing.md }}>
                Create your first action to get started
              </VText>
              <VButton
                label="Create Action"
                variant="primary"
                onPress={handleCreateAction}
              />
            </View>
          ) : (
            <>
              {actions.map(action => (
                <ActionCard
                  key={action.id}
                  action={action}
                  onToggle={handleToggleAction}
                  onLongPress={() => handleActionLongPress(action)}
                />
              ))}
              {totalCount < 3 && (
                <VButton
                  label="Add Action"
                  variant="ghost"
                  onPress={handleCreateAction}
                />
              )}
            </>
          )}
        </View>

        {/* Comeback / grace note */}
        <View style={styles.graceNote}>
          <VText variant="caption" color={colors.textTertiary} align="center">
            Progress, not perfection. A lapse is a reason to adjust.
          </VText>
        </View>
      </ScrollView>

      {/* Action Form Modal */}
      <ActionForm
        visible={showActionForm}
        onClose={() => setShowActionForm(false)}
        onSuccess={handleActionSuccess}
        action={editingAction}
      />

      {/* Action Sheet */}
      <ActionSheet
        visible={showActionSheet}
        onClose={() => setShowActionSheet(false)}
        title={selectedAction?.title}
        options={[
          {
            label: 'Edit Action',
            icon: '✏️',
            onPress: () => {
              if (selectedAction) {
                // Convert TodayAction to the format expected by ActionForm
                handleEditAction({
                  id: selectedAction.id,
                  title: selectedAction.title,
                  goal_id: null,
                });
              }
            },
          },
          {
            label: 'Delete Action',
            icon: '🗑️',
            destructive: true,
            onPress: () => setShowDeleteConfirm(true),
          },
        ]}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        visible={showDeleteConfirm}
        title="Delete Action?"
        message="This will permanently delete this action. This action cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        destructive
        isLoading={isDeleting}
        onConfirm={handleDeleteAction}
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  profileButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  greeting: {
    marginTop: Spacing.xs,
  },
  divider: {
    marginTop: -Spacing.md,
  },
  weekStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.sm,
  },
  dayItem: {
    alignItems: 'center',
    gap: Spacing.xs,
  },
  dayLabel: {
    textTransform: 'uppercase',
  },
  dayDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  visionTeaser: {
    padding: Spacing.lg,
    borderRadius: Radii.lg,
    borderWidth: 1,
    gap: Spacing.xs,
  },
  overline: {
    letterSpacing: 2,
    fontSize: 10,
  },
  visionStatement: {
    lineHeight: 32,
  },
  section: {
    gap: Spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  allDoneBanner: {
    borderWidth: 1,
    borderRadius: Radii.md,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  emptyState: {
    paddingVertical: Spacing.xxxl,
    paddingHorizontal: Spacing.lg,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radii.lg,
    borderWidth: 1,
  },
  checkArea: {
    paddingTop: 2,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkMark: {
    fontSize: 12,
    fontFamily: Typography.fontSansSemiBold,
  },
  actionContent: {
    flex: 1,
    gap: Spacing.xs,
  },
  actionMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  strikethrough: {
    textDecorationLine: 'line-through',
  },
  graceNote: {
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.xl,
  },
});


