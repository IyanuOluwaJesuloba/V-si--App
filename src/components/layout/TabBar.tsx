/**
 * Vīsiō custom tab bar — calm, minimal, no badge counts.
 * Five tabs: Today · Vision · Goals · Community · Explore
 */
import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import type { BottomTabBarProps } from 'expo-router/tabs';
import * as Haptics from 'expo-haptics';
import {
  SunHorizon,
  Eye,
  Target,
  UsersThree,
  Compass,
  type Icon,
} from 'phosphor-react-native';
import { useTheme } from '../../context/ThemeContext';
import { Colors, Spacing, Typography } from '../../constants/theme';
import { VText } from '../ui/Text';

type TabConfig = {
  label: string;
  IconComponent: Icon;
};

const TAB_CONFIG: Record<string, TabConfig> = {
  today: { label: 'Today', IconComponent: SunHorizon },
  vision: { label: 'Vision', IconComponent: Eye },
  goals: { label: 'Goals', IconComponent: Target },
  community: { label: 'Community', IconComponent: UsersThree },
  explore: { label: 'Explore', IconComponent: Compass },
};

/**
 * Renders the bottom tab bar using Phosphor icons and Expo Router tab state.
 */
export function VTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  insets,
}: BottomTabBarProps) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.tabBar,
          borderTopColor: colors.tabBarBorder,
          paddingBottom: Math.max(insets.bottom, Spacing.sm),
        },
      ]}
    >
      {state.routes.map((route, index) => {
        const config = TAB_CONFIG[route.name];
        if (!config) return null;

        const isFocused = state.index === index;
        const { options } = descriptors[route.key];
        const { label, IconComponent } = config;
        const tint = isFocused ? colors.accent : colors.textTertiary;

        const onPress = async () => {
          await Haptics.selectionAsync();

          const event = emitter.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigateToTab(route.key);
          }
        };

        const onLongPress = () => {
          emitter.emit({
            type: 'tabLongPress',
            target: route.key,
          });
        };

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            onLongPress={onLongPress}
            style={styles.tab}
            hitSlop={4}
            accessibilityRole="tab"
            accessibilityState={isFocused ? { selected: true } : {}}
            accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
          >
            <View
              style={[
                styles.iconPill,
              ]}
            >
              <IconComponent
                size={21}
                color={tint}
                weight={isFocused ? 'duotone' : 'regular'}
              />
            </View>
            <VText
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.85}
              style={[
                styles.tabLabel,
                {
                  color: tint,
                  fontFamily: isFocused
                    ? Typography.fontSansSemiBold
                    : Typography.fontSans,
                },
              ]}
            >
              {label}
            </VText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: Spacing.sm,
    paddingHorizontal: Spacing.xs,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 2,
  },
  iconPill: {
    width: 48,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.2,
    textAlign: 'center',
  },
});
