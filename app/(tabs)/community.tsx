/**
 * Community screen — calm check-ins, no public like counts, no endless feed.
 * Invite-only groups. Privacy is the default.
 */
import React, { useState } from 'react';
import {
  View,
  ScrollView,
  Pressable,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../src/context/ThemeContext';
import {
  Colors,
  Spacing,
  Radii,
  Shadows,
  Typography,
} from '../../src/constants/theme';
import { VText } from '../../src/components/ui/Text';
import { GoldDivider } from '../../src/components/ui/GoldDivider';
import { VButton } from '../../src/components/ui/Button';
import { TrackPill } from '../../src/components/ui/TrackPill';
import { BackgroundTexture } from '../../src/components/ui/BackgroundTexture';
import type { TrackId } from '../../src/constants/theme';

// ─── Mock data ────────────────────────────────────────────────────────────────

type MockGroup = {
  id: string;
  name: string;
  description: string;
  trackId: TrackId;
  memberCount: number;
  recentCheckIn: string;
  joined: boolean;
};

type MockCheckIn = {
  id: string;
  groupName: string;
  author: string; // display name / pseudonym
  content: string;
  timeAgo: string;
  trackId: TrackId;
};

const MOCK_GROUPS: MockGroup[] = [
  {
    id: 'cg1',
    name: 'The Heirs Circle',
    description: 'A quiet space for those navigating legacy and leadership transitions.',
    trackId: 'legacy',
    memberCount: 12,
    recentCheckIn: '2 hours ago',
    joined: true,
  },
  {
    id: 'cg2',
    name: 'Financial Stewards',
    description: 'Intentional conversations around building and preserving wealth.',
    trackId: 'finance',
    memberCount: 8,
    recentCheckIn: '1 day ago',
    joined: true,
  },
];

const MOCK_CHECKINS: MockCheckIn[] = [
  {
    id: 'ci1',
    groupName: 'The Heirs Circle',
    author: 'A.O.',
    content: 'Completed my morning reflection and revisited my legacy statement. Small progress, but steady.',
    timeAgo: '2h ago',
    trackId: 'legacy',
  },
  {
    id: 'ci2',
    groupName: 'The Heirs Circle',
    author: 'T.A.',
    content: 'Had a difficult conversation with my father about the succession plan. Needed this group today.',
    timeAgo: '5h ago',
    trackId: 'legacy',
  },
  {
    id: 'ci3',
    groupName: 'Financial Stewards',
    author: 'D.B.',
    content: 'Reviewed Q4 figures. The discipline is becoming habit.',
    timeAgo: '1d ago',
    trackId: 'finance',
  },
];

// ─── Check-in card ────────────────────────────────────────────────────────────

function CheckInCard({ item }: { item: MockCheckIn }) {
  const { colors } = useTheme();

  return (
    <View style={[styles.checkInCard, { backgroundColor: colors.surface, ...Shadows.sm }]}>
      {/* Author row */}
      <View style={styles.checkInHeader}>
        {/* Avatar — initials */}
        <View style={[styles.avatar, { backgroundColor: Colors.navy50 }]}>
          <VText variant="caption" weight="semibold" color={Colors.ivory}>
            {item.author}
          </VText>
        </View>
        <View style={styles.checkInMeta}>
          <VText variant="bodySmall" weight="medium" color={colors.text}>
            {item.author}
          </VText>
          <VText variant="caption" color={colors.textTertiary}>
            {item.groupName} · {item.timeAgo}
          </VText>
        </View>
        <TrackPill trackId={item.trackId} />
      </View>

      {/* Content */}
      <VText
        variant="body"
        color={colors.textSecondary}
        style={styles.checkInContent}
      >
        {item.content}
      </VText>

      {/* No like counts — just a quiet response option */}
      <Pressable style={styles.respondButton}>
        <VText variant="caption" color={colors.textTertiary}>
          Respond privately ↗
        </VText>
      </Pressable>
    </View>
  );
}

// ─── Group card ───────────────────────────────────────────────────────────────

function GroupCard({ group }: { group: MockGroup }) {
  const { colors } = useTheme();

  return (
    <Pressable style={[styles.groupCard, { backgroundColor: colors.surface, ...Shadows.sm }]}>
      <View style={styles.groupHeader}>
        <VText variant="h4" weight="semibold" color={colors.text}>
          {group.name}
        </VText>
        <TrackPill trackId={group.trackId} selected={group.joined} />
      </View>
      <VText variant="bodySmall" color={colors.textSecondary}>
        {group.description}
      </VText>
      <View style={styles.groupFooter}>
        <VText variant="caption" color={colors.textTertiary}>
          {group.memberCount} members · Last check-in {group.recentCheckIn}
        </VText>
        {group.joined && (
          <View style={[styles.joinedBadge, { borderColor: Colors.gold + '44' }]}>
            <VText variant="micro" color={Colors.gold}>JOINED</VText>
          </View>
        )}
      </View>
    </Pressable>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────

type Tab = 'feed' | 'groups';

export default function CommunityScreen() {
  const { colors } = useTheme();
  const [activeTab, setActiveTab] = useState<Tab>('feed');

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.background }]}
      edges={['top']}
    >
      <BackgroundTexture />
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <VText variant="h1" serif weight="semibold">Community</VText>
          <VText variant="bodySmall" color={colors.textSecondary}>
            Invite-only. Private by default.
          </VText>
        </View>

        {/* Privacy note */}
        <View style={[styles.privacyNote, { backgroundColor: Colors.goldDim }]}>
          <VText variant="caption" color={Colors.gold} weight="medium">
            🔒  Your participation here is visible only to group members.{'\n'}
            You choose what you share, and when.
          </VText>
        </View>

        {/* Tab switcher */}
        <View style={[styles.tabRow, { backgroundColor: colors.backgroundSecondary }]}>
          {(['feed', 'groups'] as Tab[]).map(t => (
            <Pressable
              key={t}
              onPress={() => setActiveTab(t)}
              style={[
                styles.tabItem,
                activeTab === t && {
                  backgroundColor: colors.surface,
                  ...Shadows.sm,
                },
              ]}
            >
              <VText
                variant="bodySmall"
                weight={activeTab === t ? 'semibold' : 'regular'}
                color={activeTab === t ? colors.text : colors.textTertiary}
              >
                {t === 'feed' ? 'Check-ins' : 'My Groups'}
              </VText>
            </Pressable>
          ))}
        </View>

        {/* Feed */}
        {activeTab === 'feed' && (
          <View style={styles.feedSection}>
            {/* Post check-in */}
            <Pressable
              style={[
                styles.postPrompt,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  ...Shadows.sm,
                },
              ]}
            >
              <VText variant="body" color={colors.textTertiary}>
                Share a check-in with your group…
              </VText>
              <VText variant="bodySmall" color={colors.accent}>Post →</VText>
            </Pressable>

            {MOCK_CHECKINS.map(ci => (
              <CheckInCard key={ci.id} item={ci} />
            ))}
          </View>
        )}

        {/* Groups */}
        {activeTab === 'groups' && (
          <View style={styles.groupsSection}>
            {MOCK_GROUPS.map(g => (
              <GroupCard key={g.id} group={g} />
            ))}
            <VButton
              label="Request to Join a Group"
              variant="secondary"
              fullWidth
              onPress={() => {}}
            />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: {
    paddingHorizontal: Spacing.screen,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.xl,
  },
  header: {
    paddingTop: Spacing.xl,
    gap: Spacing.xs,
  },
  privacyNote: {
    padding: Spacing.md,
    borderRadius: Radii.lg,
  },
  tabRow: {
    flexDirection: 'row',
    borderRadius: Radii.full,
    padding: 4,
  },
  tabItem: {
    flex: 1,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
    borderRadius: Radii.full,
  },
  feedSection: {
    gap: Spacing.lg,
  },
  postPrompt: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: Radii.lg,
    borderWidth: 1,
  },
  checkInCard: {
    borderRadius: Radii.xl,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  checkInHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkInMeta: {
    flex: 1,
    gap: 1,
  },
  checkInContent: {
    lineHeight: 24,
  },
  respondButton: {
    alignSelf: 'flex-start',
  },
  groupsSection: {
    gap: Spacing.lg,
  },
  groupCard: {
    borderRadius: Radii.xl,
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  groupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  groupFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  joinedBadge: {
    borderWidth: 1,
    borderRadius: Radii.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
  },
});



