import React from 'react';
import { View, StyleSheet } from 'react-native';
import { TRACKS, Spacing, Radii } from '../../constants/theme';
import type { TrackId } from '../../constants/theme';
import { VText } from './Text';
import { useTheme } from '../../context/ThemeContext';

type Props = {
  trackId: TrackId;
  selected?: boolean;
  onPress?: () => void;
};

export function TrackPill({ trackId, selected = false }: Props) {
  const { colors } = useTheme();
  const track = TRACKS.find(t => t.id === trackId);
  if (!track) return null;

  return (
    <View
      style={[
        styles.pill,
        {
          backgroundColor: selected
            ? track.color + '28'
            : colors.backgroundSecondary,
          borderColor: selected ? track.color : colors.border,
          borderWidth: 1,
        },
      ]}
    >
      <VText variant="caption" style={styles.emoji}>{track.emoji}</VText>
      <VText
        variant="caption"
        weight="medium"
        color={selected ? track.color : colors.textSecondary}
      >
        {track.label}
      </VText>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: Spacing.xs,
    borderRadius: Radii.full,
  },
  emoji: {
    fontSize: 12,
  },
});
