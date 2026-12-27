/**
 * Action creation/editing form
 */
import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { createAction, updateAction, type CreateActionInput } from '../../lib/api';
import { VText } from '../ui/Text';
import { VInput } from '../ui/Input';
import { VButton } from '../ui/Button';
import { VDatePicker } from '../ui/VDatePicker';
import { BottomSheet } from '../ui/BottomSheet';
import { Colors, Spacing } from '../../constants/theme';

type ActionFormProps = {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
  goalId?: string | null;
  action?: any; // If provided, edit mode
};

export function ActionForm({ visible, onClose, onSuccess, goalId, action }: ActionFormProps) {
  const { colors } = useTheme();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState<Date | null>(new Date()); // Default to today
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isEditMode = !!action;

  // Update form when action changes
  useEffect(() => {
    if (visible) {
      setTitle(action?.title || '');
      setDescription(action?.description || '');
      setDueDate(action?.due_date ? new Date(action.due_date) : new Date());
      setError(null);
    }
  }, [visible, action]);

  const handleSubmit = async () => {
    if (!title.trim()) {
      setError('Action title is required');
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);

      const input: CreateActionInput = {
        title: title.trim(),
        description: description.trim() || undefined,
        goal_id: goalId || undefined,
        due_date: dueDate?.toISOString().split('T')[0] || new Date().toISOString().split('T')[0],
      };

      if (isEditMode) {
        await updateAction(action.id, input);
      } else {
        await createAction(input);
      }

      // Reset form
      setTitle('');
      setDescription('');
      setDueDate(new Date());
      
      // Notify parent
      onSuccess();
      onClose();
    } catch (err) {
      console.error('Failed to save action:', err);
      setError(err instanceof Error ? err.message : 'Failed to save action');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setTitle(action?.title || '');
      setDescription(action?.description || '');
      setDueDate(action?.due_date ? new Date(action.due_date) : new Date());
      setError(null);
      onClose();
    }
  };

  return (
    <BottomSheet
      visible={visible}
      onClose={handleClose}
      title={isEditMode ? 'Edit Action' : 'Create Action'}
      height="auto"
    >
      <View style={styles.form}>
        {/* Action Title */}
        <View style={styles.field}>
          <VText variant="caption" color={colors.textSecondary} weight="medium">
            Action Title *
          </VText>
          <VInput
            value={title}
            onChangeText={setTitle}
            placeholder="e.g., Spend 20 minutes journaling..."
            multiline
            numberOfLines={2}
            autoFocus={!isEditMode}
            editable={!isSubmitting}
          />
          <VText variant="micro" color={colors.textTertiary}>
            What specific action will you take?
          </VText>
        </View>

        {/* Description (optional) */}
        <View style={styles.field}>
          <VText variant="caption" color={colors.textSecondary} weight="medium">
            Notes (Optional)
          </VText>
          <VInput
            value={description}
            onChangeText={setDescription}
            placeholder="Add context, reminders, or implementation details..."
            multiline
            numberOfLines={3}
            editable={!isSubmitting}
          />
        </View>

        {/* Due Date */}
        <View style={styles.field}>
          <VDatePicker
            label="Due Date"
            value={dueDate}
            onChange={setDueDate}
            mode="date"
            placeholder="When will you do this?"
            minimumDate={new Date()}
          />
          <VText variant="micro" color={colors.textTertiary}>
            Choose when you'll complete this action
          </VText>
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
            label={isSubmitting ? 'Saving...' : isEditMode ? 'Save Changes' : 'Create Action'}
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
