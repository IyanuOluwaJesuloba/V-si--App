/**
 * Goal creation/editing form
 */
import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { createGoal, updateGoal, type CreateGoalInput } from '../../lib/api';
import { VText } from '../ui/Text';
import { VInput } from '../ui/Input';
import { VButton } from '../ui/Button';
import { VDatePicker } from '../ui/VDatePicker';
import { BottomSheet } from '../ui/BottomSheet';
import { Colors, Spacing } from '../../constants/theme';

type GoalFormProps = {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
  visionId?: string | null;
  goal?: any; // If provided, edit mode
};

export function GoalForm({ visible, onClose, onSuccess, visionId, goal }: GoalFormProps) {
  const { colors } = useTheme();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [targetDate, setTargetDate] = useState<Date | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isEditMode = !!goal;

  // Update form when goal changes
  useEffect(() => {
    if (visible) {
      setTitle(goal?.title || '');
      setDescription(goal?.description || '');
      setStartDate(goal?.start_date ? new Date(goal.start_date) : null);
      setTargetDate(goal?.target_date ? new Date(goal.target_date) : null);
      setError(null);
    }
  }, [visible, goal]);

  const handleSubmit = async () => {
    if (!title.trim()) {
      setError('Goal title is required');
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);

      const input: CreateGoalInput = {
        title: title.trim(),
        description: description.trim() || undefined,
        vision_id: visionId || undefined,
        priority: 'medium',
        start_date: startDate?.toISOString() || undefined,
        target_date: targetDate?.toISOString() || undefined,
      };

      if (isEditMode) {
        await updateGoal(goal.id, input);
      } else {
        await createGoal(input);
      }

      // Reset form
      setTitle('');
      setDescription('');
      setStartDate(null);
      setTargetDate(null);
      
      // Notify parent
      onSuccess();
      onClose();
    } catch (err) {
      console.error('Failed to save goal:', err);
      setError(err instanceof Error ? err.message : 'Failed to save goal');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setTitle(goal?.title || '');
      setDescription(goal?.description || '');
      setStartDate(goal?.start_date ? new Date(goal.start_date) : null);
      setTargetDate(goal?.target_date ? new Date(goal.target_date) : null);
      setError(null);
      onClose();
    }
  };

  return (
    <BottomSheet
      visible={visible}
      onClose={handleClose}
      title={isEditMode ? 'Edit Goal' : 'Create Goal'}
      height="auto"
    >
      <View style={styles.form}>
        {/* Goal Title */}
        <View style={styles.field}>
          <VText variant="caption" color={colors.textSecondary} weight="medium">
            Goal Title *
          </VText>
          <VInput
            value={title}
            onChangeText={setTitle}
            placeholder="e.g., Build a reflective practice..."
            multiline
            numberOfLines={2}
            autoFocus={!isEditMode}
            editable={!isSubmitting}
          />
          <VText variant="micro" color={colors.textTertiary}>
            What do you want to achieve?
          </VText>
        </View>

        {/* Description (optional) */}
        <View style={styles.field}>
          <VText variant="caption" color={colors.textSecondary} weight="medium">
            Description (Optional)
          </VText>
          <VInput
            value={description}
            onChangeText={setDescription}
            placeholder="Add more details about this goal..."
            multiline
            numberOfLines={4}
            editable={!isSubmitting}
          />
        </View>

        {/* Start Date */}
        <View style={styles.field}>
          <VDatePicker
            label="Start Date (Optional)"
            value={startDate}
            onChange={setStartDate}
            mode="date"
            placeholder="When will you start?"
            maximumDate={targetDate || undefined}
          />
        </View>

        {/* Target Date */}
        <View style={styles.field}>
          <VDatePicker
            label="Target Date (Optional)"
            value={targetDate}
            onChange={setTargetDate}
            mode="date"
            placeholder="When do you want to achieve this?"
            minimumDate={startDate || undefined}
          />
        </View>

        {/* Error message */}
        {error && (
          <View style={styles.errorContainer}>
            <VText variant="bodySmall" color={Colors.error}>
              {error}
            </VText>
          </View>
        )}

        {/* Actions */}
        <View style={styles.actions}>
          <VButton
            label="Cancel"
            variant="ghost"
            onPress={handleClose}
            disabled={isSubmitting}
            style={{ flex: 1 }}
          />
          <VButton
            label={isSubmitting ? 'Saving...' : isEditMode ? 'Save Changes' : 'Create Goal'}
            variant="primary"
            onPress={handleSubmit}
            disabled={isSubmitting}
            style={{ flex: 1 }}
          />
        </View>
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: Spacing.lg,
  },
  field: {
    gap: Spacing.xs,
  },
  errorContainer: {
    paddingVertical: Spacing.sm,
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.sm,
  },
});
