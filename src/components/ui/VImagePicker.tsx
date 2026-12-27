import React, { useState } from 'react';
import { View, StyleSheet, Image, Pressable, ActivityIndicator, Alert } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { VText } from './Text';
import { Colors, Spacing, Radii } from '../../constants/theme';
import { pickImage, takePhoto } from '../../lib/storage';

interface VImagePickerProps {
  value: string | null;
  onChange: (uri: string | null) => void;
  label?: string;
  error?: string;
}

export const VImagePicker: React.FC<VImagePickerProps> = ({
  value,
  onChange,
  label,
  error,
}) => {
  const { colors } = useTheme();
  const [loading, setLoading] = useState(false);

  const handlePickImage = async () => {
    try {
      setLoading(true);
      const image = await pickImage();
      if (image) {
        onChange(image.uri);
      }
    } catch (err) {
      console.error('Failed to pick image:', err);
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to pick image');
    } finally {
      setLoading(false);
    }
  };

  const handleTakePhoto = async () => {
    try {
      setLoading(true);
      const image = await takePhoto();
      if (image) {
        onChange(image.uri);
      }
    } catch (err) {
      console.error('Failed to take photo:', err);
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to take photo');
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = () => {
    onChange(null);
  };

  const showOptions = () => {
    Alert.alert(
      'Choose Image Source',
      'Select where you want to pick the image from',
      [
        { text: 'Camera', onPress: handleTakePhoto },
        { text: 'Photo Library', onPress: handlePickImage },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  return (
    <View style={styles.container}>
      {label && (
        <VText variant="caption" style={[styles.label, { color: colors.text }]}>
          {label}
        </VText>
      )}

      <View style={[styles.imageContainer, { borderColor: error ? Colors.error : colors.border }]}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.accent} />
          </View>
        ) : value ? (
          <>
            <Image source={{ uri: value }} style={styles.image} />
            <Pressable
              onPress={handleRemove}
              style={[styles.removeButton, { backgroundColor: Colors.error }]}
            >
              <VText variant="caption" style={{ color: Colors.ivory }}>
                ✕
              </VText>
            </Pressable>
          </>
        ) : (
          <Pressable onPress={showOptions} style={styles.placeholder}>
            <VText variant="h3" style={{ color: colors.textTertiary }}>
              +
            </VText>
            <VText variant="bodySmall" style={{ color: colors.textSecondary }}>
              Add Image
            </VText>
          </Pressable>
        )}
      </View>

      {error && (
        <VText variant="caption" style={styles.error}>
          {error}
        </VText>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.md,
  },
  label: {
    marginBottom: Spacing.xs,
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 1,
    borderWidth: 2,
    borderRadius: Radii.lg,
    borderStyle: 'dashed',
    overflow: 'hidden',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  removeButton: {
    position: 'absolute',
    top: Spacing.sm,
    right: Spacing.sm,
    width: 32,
    height: 32,
    borderRadius: Radii.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  error: {
    color: Colors.error,
    marginTop: Spacing.xs,
  },
});
