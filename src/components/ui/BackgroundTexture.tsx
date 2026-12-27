/**
 * BackgroundTexture — adds fine ivory splashes and soft patches
 * to the olive background for a handcrafted, premium feel.
 * 
 * Usage: Place as the first child in any screen's root View.
 */
import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../context/ThemeContext';

const { width: W, height: H } = Dimensions.get('window');

export function BackgroundTexture() {
  const { isDark } = useTheme();

  if (!isDark) return null; // Only apply texture to dark mode (olive background)

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {/* Large soft ivory glow — top right */}
      <LinearGradient
        colors={['rgba(247, 243, 234, 0.08)', 'transparent']}
        style={[
          styles.splash,
          {
            top: -120,
            right: -80,
            width: 320,
            height: 320,
            borderRadius: 160,
          },
        ]}
      />

      {/* Mid-size patch — left center */}
      <LinearGradient
        colors={['rgba(247, 243, 234, 0.05)', 'transparent']}
        style={[
          styles.splash,
          {
            top: H * 0.35,
            left: -60,
            width: 220,
            height: 220,
            borderRadius: 110,
          },
        ]}
      />

      {/* Small accent — bottom right */}
      <LinearGradient
        colors={['rgba(247, 243, 234, 0.06)', 'transparent']}
        style={[
          styles.splash,
          {
            bottom: H * 0.15,
            right: 40,
            width: 160,
            height: 160,
            borderRadius: 80,
          },
        ]}
      />

      {/* Subtle horizontal band — mid-screen for depth */}
      <LinearGradient
        colors={[
          'transparent',
          'rgba(247, 243, 234, 0.03)',
          'transparent',
        ]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={[
          styles.splash,
          {
            top: H * 0.4,
            left: 0,
            width: W,
            height: 180,
          },
        ]}
      />

      {/* Fine organic shape — bottom left corner */}
      <LinearGradient
        colors={['rgba(247, 243, 234, 0.04)', 'transparent']}
        style={[
          styles.splash,
          {
            bottom: -40,
            left: -40,
            width: 200,
            height: 200,
            borderRadius: 100,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  splash: {
    position: 'absolute',
  },
});
