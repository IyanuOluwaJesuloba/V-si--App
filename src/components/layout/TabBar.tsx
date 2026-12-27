/**
 * Vīsiō custom tab bar — calm, minimal, no badge counts.
 * Five tabs: Today · Vision · Goals · Community · Explore
 */
import React from 'react';
import {
  View,
  Pressable,
  StyleSheet,
} from 'react-native';
import { usePathname, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../context/ThemeContext';
import { Colors, Spacing, Typography } from '../../constants/theme';
import { VText } from '../ui/Text';

// SVG-free icons using Unicode/emoji as elegant stand-ins for Stage 1
// (Will be replaced with custom SVG icons in a later pass)
const TAB_ICONS: Record<string, { active: string; inactive: string }> = {
  today:     { active: '◆', inactive: '◇' },
  vision:    { active: '◉', inactive: '○' },
  goals:     { active: '▲', inactive: '△' },
  community: { active: '●', inactive: '○' },
  explore:   { active: '✦', inactive: '✧' },
};

const TAB_LABELS: Record<string, string> = {
  today:     'Today',
  vision:    'Vision',
  goals:     'Goals',
  community: 'Community',
  explore:   'Explore',
};

const ROUTES = ['today', 'vision', 'goals', 'community', 'explore'] as const;

export function VTabBar() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const pathname = usePathname();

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
      {ROUTES.map((routeName) => {
        const isFocused = pathname === `/(tabs)/${routeName}`;
        const icon = TAB_ICONS[routeName];
        const label = TAB_LABELS[routeName];

        const onPress = async () => {
          await Haptics.selectionAsync();
          if (!isFocused) {
            router.push(`/(tabs)/${routeName}` as any);
          }
        };

        return (
          <Pressable
            key={routeName}
            onPress={onPress}
            style={styles.tab}
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : {}}
            accessibilityLabel={label}
          >
            <VText
              style={[
                styles.icon,
                {
                  color: isFocused ? colors.accent : colors.textTertiary,
                  fontSize: isFocused ? 14 : 13,
                },
              ]}
            >
              {isFocused ? icon.active : icon.inactive}
            </VText>
            <VText
              variant="micro"
              style={[
                styles.tabLabel,
                {
                  color: isFocused ? colors.accent : colors.textTertiary,
                  fontFamily: isFocused
                    ? Typography.fontSansSemiBold
                    : Typography.fontSans,
                },
              ]}
            >
              {label}
            </VText>
            {isFocused && (
              <View
                style={[styles.activeIndicator, { backgroundColor: colors.accent }]}
              />
            )}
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
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
    paddingTop: Spacing.xs,
  },
  icon: {
    letterSpacing: 0,
  },
  tabLabel: {
    textTransform: 'uppercase',
  },
  activeIndicator: {
    position: 'absolute',
    top: -Spacing.sm,
    width: 20,
    height: 2,
    borderRadius: 1,
    opacity: 0.8,
  },
});
