/**
 * Vision creation/editing form
 */
import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { createVision, updateVision, type CreateVisionInput } from '../../lib/api';
import { uploadImage, deleteImage } from '../../lib/storage';
import { VText } from '../ui/Text';
import { VInput } from '../ui/Input';
import { VButton } from '../ui/Button';
import { VImagePicker } from '../ui/VImagePicker';
import { BottomSheet } from '../ui/BottomSheet';
import { Colors, Spacing } from '../../constants/theme';
import type { Vision } from '../../types';

type VisionFormProps = {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
  vision?: Vision | null; // If provided, edit mode
};

export function VisionForm({ visible, onClose, onSuccess, vision }: VisionFormProps) {
  const { colors } = useTheme();
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [imagePath, setImagePath] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isEditMode = !!vision;

  console.log('[VisionForm] Component rendered - visible:', visible, 'user:', user?.email);

  // Update form when vision changes
  useEffect(() => {
    if (visible) {
      setTitle(vision?.statement || '');
      setDescription('');
      setImageUri(vision?.image_url || null);
      setImagePath(vision?.image_path || null);
      setError(null);
    }
  }, [visible, vision]);

  const handleSubmit = async () => {
    console.log('========================================');
    console.log('[VisionForm] handleSubmit called');
    console.log('[VisionForm] Title:', title);
    console.log('[VisionForm] User:', user?.email);
    console.log('========================================');

    if (!title.trim()) {
      console.log('[VisionForm] Error: Title is empty');
      setError('Vision statement is required');
      return;
    }

    if (!user) {
      console.log('[VisionForm] Error: User not authenticated');
      setError('Not authenticated');
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);

      let finalImageUrl = vision?.image_url;
      let finalImagePath = vision?.image_path;

      // Upload new image if changed
      if (imageUri && imageUri !== vision?.image_url) {
        console.log('[VisionForm] Uploading new image...');
        // Delete old image if exists
        if (vision?.image_path) {
          try {
            await deleteImage(vision.image_path);
          } catch (err) {
            console.warn('Failed to delete old image:', err);
          }
        }

        // Upload new image
        const uploadResult = await uploadImage(imageUri, user.id);
        finalImageUrl = uploadResult.url;
        finalImagePath = uploadResult.path;
        console.log('[VisionForm] Image uploaded:', uploadResult.url);
      } else if (!imageUri && vision?.image_path) {
        console.log('[VisionForm] Removing image...');
        // User removed image
        try {
          await deleteImage(vision.image_path);
          finalImageUrl = undefined;
          finalImagePath = undefined;
        } catch (err) {
          console.warn('Failed to delete image:', err);
        }
      }

      const input: CreateVisionInput = {
        title: title.trim(),
        description: description.trim() || undefined,
        color: '#1A3A1A', // Default olive green
        image_url: finalImageUrl || undefined,
        image_path: finalImagePath || undefined,
      };

      console.log('[VisionForm] Input to save:', input);

      if (isEditMode) {
        console.log('[VisionForm] Updating vision:', vision.id);
        await updateVision(vision.id, input);
        console.log('[VisionForm] Vision updated successfully');
      } else {
        console.log('[VisionForm] Creating new vision...');
        const result = await createVision(input);
        console.log('[VisionForm] Vision created successfully:', result);
      }

      // Reset form
      setTitle('');
      setDescription('');
      setImageUri(null);
      setImagePath(null);
      
      console.log('[VisionForm] Calling onSuccess callback...');
      // Notify parent
      onSuccess();
      onClose();
      console.log('[VisionForm] Form closed');
    } catch (err) {
      console.error('[VisionForm] ❌ ERROR:', err);
      console.error('[VisionForm] Error details:', err instanceof Error ? err.message : String(err));
      setError(err instanceof Error ? err.message : 'Failed to save vision');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setTitle(vision?.statement || '');
      setDescription('');
      setImageUri(vision?.image_url || null);
      setImagePath(vision?.image_path || null);
      setError(null);
      onClose();
    }
  };

  return (
    <BottomSheet
      visible={visible}
      onClose={handleClose}
      title={isEditMode ? 'Edit Vision' : 'Create Vision'}
      height="half"
    >
      <View style={styles.form}>
        {/* Image Picker */}
        <View style={styles.field}>
          <VImagePicker
            label="Vision Image (Optional)"
            value={imageUri}
            onChange={setImageUri}
          />
          <VText variant="micro" color={colors.textTertiary}>
            Add an inspiring image to represent your vision
          </VText>
        </View>

        {/* Vision Statement */}
        <View style={styles.field}>
          <VText variant="caption" color={colors.textSecondary} weight="medium">
            Vision Statement *
          </VText>
          <VInput
            value={title}
            onChangeText={setTitle}
            placeholder="e.g., To lead with wisdom and leave a lasting legacy..."
            multiline
            numberOfLines={3}
            autoFocus={!isEditMode}
            editable={!isSubmitting}
          />
          <VText variant="micro" color={colors.textTertiary}>
            Your guiding vision — what you're building toward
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
            placeholder="Add more context or details..."
            multiline
            numberOfLines={4}
            editable={!isSubmitting}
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
            label={isSubmitting ? 'Saving...' : isEditMode ? 'Save Changes' : 'Create Vision'}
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
