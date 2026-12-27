/**
 * Goals screen — a simple path of milestones, not dense charts.
 * Vision → Goal → Milestones → Actions
 */
import React, { useState } from 'react';
import {
  View,
  ScrollView,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../src/context/ThemeContext';
import { useGoals } from '../../src/hooks/useGoals';
import { GoalForm } from '../../src/components/forms/GoalForm';
import { ActionSheet } from '../../src/components/ui/ActionSheet';
import { ConfirmDialog } from '../../src/components/ui/ConfirmDialog';
import { deleteGoal } from '../../src/lib/api';
import {
  Colors,
  Spacing,
  Radii,
  Shadows,
  Typography,
} from '../../src/constants/theme';
import { VText } from '../../src/components/ui/Text';
import { VButton } from '../../src/components/ui/Button';
import { BackgroundTexture } from '../../src/components/ui/BackgroundTexture';

// ─── Plan nudge ───────────────────────────────────────────────────────────────

function PlanNudge() {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={() => router.push('/(tabs)/today')}
      style={[styles.nudgeCard, { backgroundColor: colors.surface, borderColor: Colors.gold + '33', ...Shadows.sm }]}
    >
      <View style={styles.nudgeContent}>
        <VText variant="caption" weight="semibold" color={colors.text}>
          Now build your plans
        </VText>
        <VText variant="bodySmall" color={colors.textSecondary} style={{ marginTop: 2 }}>
          Open a goal and add daily or weekly actions — that's how vision becomes habit.
        </VText>
      </View>
      <VText variant="h3" color={Colors.gold}>→</VText>
    </Pressable>
  );
}

// ─── Goal card ────────────────────────────────────────────────────────────────

function GoalCard({ goal, onToggle }: { goal: any; onToggle: (id: string, completed: boolean) => void }) {
  const { colors } = useTheme();
  const [expanded, setExpanded] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  
  const isCompleted = goal.is_completed || false;

  const handleToggle = async () => {
    if (isUpdating) return;
    try {
      setIsUpdating(true);
      await onToggle(goal.id, !isCompleted);
    } catch (err) {
      console.error('Failed to toggle goal:', err);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <Pressable
      onPress={() => setExpanded(e => !e)}
      style={[
        styles.goalCard,
        { backgroundColor: colors.surface, ...Shadows.sm },
        isCompleted && { opacity: 0.7 },
      ]}
    >
      {/* Header with checkbox */}
      <View style={styles.goalHeader}>
        <View style={styles.goalHeaderLeft}>
          <Pressable onPress={handleToggle} hitSlop={12}>
            <View
              style={[
                styles.checkCircle,
                {
                  borderColor: isCompleted ? Colors.gold : colors.border,
                  backgroundColor: isCompleted ? Colors.gold : Colors.transparent,
                },
              ]}
            >
              {isUpdating ? (
                <ActivityIndicator size="small" color={colors.text} />
              ) : isCompleted ? (
                <VText style={styles.checkMark} color={Colors.navy}>✓</VText>
              ) : null}
            </View>
          </Pressable>
        </View>
        <VText variant="caption" color={colors.textTertiary}>
          {goal.target_date ? new Date(goal.target_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : 'No deadline'}
        </VText>
      </View>

      <VText 
        variant="h3" 
        serif 
        weight="semibold" 
        style={[styles.goalTitle, isCompleted && styles.strikethrough]}
        color={isCompleted ? colors.textTertiary : colors.text}
      >
        {goal.title}
      </VText>

      {goal.description && (
        <VText variant="bodySmall" color={colors.textSecondary}>
          {goal.description}
        </VText>
      )}

      {/* Priority badge */}
      {goal.priority && (
        <View style={styles.priorityBadge}>
          <VText 
            variant="micro" 
            color={goal.priority === 'high' ? Colors.gold : colors.textTertiary}
            weight="medium"
          >
            {goal.priority.toUpperCase()} PRIORITY
          </VText>
        </View>
      )}
    </Pressable>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function GoalsScreen() {
  const { colors } = useTheme();
  const { goals, isLoading, error, toggleCompletion, refresh } = useGoals();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [editingGoal, setEditingGoal] = useState<any>(null);
  const [showActionSheet, setShowActionSheet] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<any>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const activeGoals = goals.filter(g => !g.is_completed);
  const completedGoals = goals.filter(g => g.is_completed);
  const activeCount = activeGoals.length;

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refresh();
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleCreateGoal = () => {
    setEditingGoal(null);
    setShowGoalForm(true);
  };

  const handleEditGoal = (goal: any) => {
    setEditingGoal(goal);
    setShowGoalForm(true);
  };

  const handleGoalSuccess = () => {
    refresh();
  };

  const handleToggleCompletion = async (goalId: string, isCompleted: boolean) => {
    try {
      await toggleCompletion(goalId, isCompleted);
    } catch (err) {
      console.error('Failed to toggle goal completion:', err);
    }
  };

  const handleGoalLongPress = (goal: any) => {
    setSelectedGoal(goal);
    setShowActionSheet(true);
  };

  const handleDeleteGoal = async () => {
    if (!selectedGoal) return;

    try {
      setIsDeleting(true);
      await deleteGoal(selectedGoal.id);
      setShowDeleteConfirm(false);
      setSelectedGoal(null);
      await refresh();
    } catch (err) {
      console.error('Failed to delete goal:', err);
      alert('Failed to delete goal. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  // Loading state
  if (isLoading && goals.length === 0) {
    return (
      <SafeAreaView
        style={[styles.safe, { backgroundColor: colors.background }]}
        edges={['top']}
      >
        <BackgroundTexture />
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={Colors.gold} />
          <VText variant="caption" color={colors.textTertiary} style={{ marginTop: Spacing.md }}>
            Loading your goals...
          </VText>
        </View>
      </SafeAreaView>
    );
  }

  // Error state
  if (error && goals.length === 0) {
    return (
      <SafeAreaView
        style={[styles.safe, { backgroundColor: colors.background }]}
        edges={['top']}
      >
        <BackgroundTexture />
        <View style={styles.centerContainer}>
          <VText variant="h3" color={colors.text} align="center" style={{ marginBottom: Spacing.sm }}>
            Unable to load goals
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
          <VText variant="h1" serif weight="semibold">Goals</VText>
          <VText variant="bodySmall" color={colors.textSecondary}>
            Your vision, made measurable
          </VText>
        </View>

        {/* Summary row */}
        {goals.length > 0 && (
          <View style={[styles.summaryRow, { backgroundColor: colors.surface, ...Shadows.sm }]}>
            <View style={styles.summaryItem}>
              <VText variant="h2" serif color={colors.accent}>{activeCount}</VText>
              <VText variant="caption" color={colors.textTertiary}>Active</VText>
            </View>
            <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
            <View style={styles.summaryItem}>
              <VText variant="h2" serif color={colors.accent}>
                {completedGoals.length}
              </VText>
              <VText variant="caption" color={colors.textTertiary}>Completed</VText>
            </View>
            <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
            <View style={styles.summaryItem}>
              <VText variant="h2" serif color={colors.accent}>
                {goals.length}
              </VText>
              <VText variant="caption" color={colors.textTertiary}>Total</VText>
            </View>
          </View>
        )}

        {/* Empty state */}
        {goals.length === 0 ? (
          <View style={styles.emptyState}>
            <VText variant="h2" serif italic color={colors.textSecondary} align="center">
              No goals yet
            </VText>
            <VText 
              variant="bodySmall" 
              color={colors.textTertiary} 
              align="center" 
              style={{ marginTop: Spacing.sm, marginBottom: Spacing.lg }}
            >
              Create your first goal to bring your vision to life
            </VText>
            <VButton
              label="Create Goal"
              variant="primary"
              onPress={handleCreateGoal}
            />
          </View>
        ) : (
          <>
            {/* Active goals */}
            {activeGoals.length > 0 && (
              <>
                <VText variant="overline" color={colors.textTertiary}>
                  ACTIVE GOALS
                </VText>
                {activeGoals.map(goal => (
                  <Pressable 
                    key={goal.id} 
                    onLongPress={() => handleGoalLongPress(goal)}
                  >
                    <GoalCard goal={goal} onToggle={handleToggleCompletion} />
                  </Pressable>
                ))}
              </>
            )}

            {/* Plan nudge — appears once they have goals */}
            <PlanNudge />

            {/* Completed goals */}
            {completedGoals.length > 0 && (
              <>
                <VText variant="overline" color={colors.textTertiary} style={{ marginTop: Spacing.md }}>
                  COMPLETED GOALS
                </VText>
                {completedGoals.map(goal => (
                  <Pressable 
                    key={goal.id} 
                    onLongPress={() => handleGoalLongPress(goal)}
                  >
                    <GoalCard goal={goal} onToggle={handleToggleCompletion} />
                  </Pressable>
                ))}
              </>
            )}

            {/* Add goal CTA */}
            <VButton
              label="Add a New Goal"
              variant="primary"
              fullWidth
              onPress={handleCreateGoal}
            />
          </>
        )}
      </ScrollView>

      {/* Goal Form Modal */}
      <GoalForm
        visible={showGoalForm}
        onClose={() => setShowGoalForm(false)}
        onSuccess={handleGoalSuccess}
        goal={editingGoal}
      />

      {/* Action Sheet */}
      <ActionSheet
        visible={showActionSheet}
        onClose={() => setShowActionSheet(false)}
        title={selectedGoal?.title}
        options={[
          {
            label: 'Edit Goal',
            icon: '✏️',
            onPress: () => {
              if (selectedGoal) handleEditGoal(selectedGoal);
            },
          },
          {
            label: 'Delete Goal',
            icon: '🗑️',
            destructive: true,
            onPress: () => setShowDeleteConfirm(true),
          },
        ]}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        visible={showDeleteConfirm}
        title="Delete Goal?"
        message="This will permanently delete this goal and all associated actions. This action cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        destructive
        isLoading={isDeleting}
        onConfirm={handleDeleteGoal}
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
  summaryRow: {
    flexDirection: 'row',
    borderRadius: Radii.xl,
    padding: Spacing.lg,
    alignItems: 'center',
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  summaryDivider: {
    width: 1,
    height: 32,
    opacity: 0.4,
  },
  emptyState: {
    paddingVertical: Spacing.xxxl,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
  },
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
  goalCard: {
    borderRadius: Radii.xl,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  goalHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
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
  goalTitle: {
    lineHeight: 30,
  },
  strikethrough: {
    textDecorationLine: 'line-through',
  },
  priorityBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
  },
});



