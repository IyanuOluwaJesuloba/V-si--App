/**
 * Explore screen — editorial layout for stories, resources and mentors.
 * Curated, never algorithmic. Quality over quantity.
 */
import React, { useState } from 'react';
import {
  View,
  ScrollView,
  Pressable,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../src/context/ThemeContext';
import {
  Colors,
  Spacing,
  Radii,
  Shadows,
  TRACKS,
  Typography,
} from '../../src/constants/theme';
import { VText } from '../../src/components/ui/Text';
import { GoldDivider } from '../../src/components/ui/GoldDivider';
import { TrackPill } from '../../src/components/ui/TrackPill';
import { BackgroundTexture } from '../../src/components/ui/BackgroundTexture';
import type { TrackId } from '../../src/constants/theme';

const { width: SCREEN_W } = Dimensions.get('window');

// ─── Mock data ────────────────────────────────────────────────────────────────

type ContentTab = 'stories' | 'resources' | 'mentors';

type MockStory = {
  id: string;
  title: string;
  excerpt: string;
  trackId: TrackId;
  readTime: string;
  reflectionPrompt: string;
  color: string;
  featured?: boolean;
};

type MockResource = {
  id: string;
  title: string;
  author: string;
  type: 'book' | 'course' | 'article';
  trackId: TrackId;
  description: string;
  color: string;
};

type MockMentor = {
  id: string;
  name: string;
  role: string;
  trackIds: TrackId[];
  bio: string;
  whyMatch: string;
  color: string;
};

const MOCK_STORIES: MockStory[] = [
  {
    id: 's1',
    title: 'The Weight of a Crown',
    excerpt: 'How one heir found peace between inherited duty and personal calling — including the setbacks that shaped him.',
    trackId: 'legacy',
    readTime: '6 min read',
    reflectionPrompt: 'Which part of your path is truly yours, and which did you inherit?',
    color: '#1A2A14',
    featured: true,
  },
  {
    id: 's2',
    title: 'Silence as Strategy',
    excerpt: 'On the power of spiritual discipline in a world that rewards noise.',
    trackId: 'spiritual',
    readTime: '4 min read',
    reflectionPrompt: 'When did silence last serve you better than words?',
    color: '#2A1A3A',
  },
  {
    id: 's3',
    title: 'The Stewarding Mindset',
    excerpt: 'Reframing inherited wealth from burden to responsibility — a conversation about legacy finance.',
    trackId: 'finance',
    readTime: '5 min read',
    reflectionPrompt: 'What does responsible stewardship look like for you, specifically?',
    color: '#1A3A1E',
  },
];

const MOCK_RESOURCES: MockResource[] = [
  {
    id: 'r1',
    title: 'The Almanack of Naval Ravikant',
    author: 'Eric Jorgenson',
    type: 'book',
    trackId: 'finance',
    description: 'On building wealth and happiness with long-term thinking.',
    color: '#1E2A14',
  },
  {
    id: 'r2',
    title: 'Man\'s Search for Meaning',
    author: 'Viktor E. Frankl',
    type: 'book',
    trackId: 'spiritual',
    description: 'On finding purpose through the most demanding circumstances.',
    color: '#2A1E3A',
  },
  {
    id: 'r3',
    title: 'The Art of Possibility',
    author: 'Rosamund & Benjamin Zander',
    type: 'book',
    trackId: 'career',
    description: 'Transformative practices for leadership, creativity and possibility.',
    color: '#1E3A1A',
  },
];

const MOCK_MENTORS: MockMentor[] = [
  {
    id: 'mt1',
    name: 'Dr. Ngozi Okonjo-Iweala',
    role: 'Economist · Public Servant · WTO Director-General',
    trackIds: ['career', 'finance', 'community'],
    bio: 'A lifetime of service at the intersection of finance, governance and Africa\'s future.',
    whyMatch: 'You have Finance and Legacy as priority tracks. Her work on economic stewardship is directly relevant.',
    color: '#1E2A14',
  },
  {
    id: 'mt2',
    name: 'Aliko Dangote',
    role: 'Industrialist · Philanthropist',
    trackIds: ['career', 'finance', 'legacy'],
    bio: 'Africa\'s most prominent industrialist, with decades of work building institutions that outlast individuals.',
    whyMatch: 'Your Relationships and Legacy tracks align closely with his philosophy of building through people.',
    color: '#2A1E14',
  },
];

// ─── Featured story ───────────────────────────────────────────────────────────

function FeaturedStory({ story }: { story: MockStory }) {
  const [reflectOpen, setReflectOpen] = useState(false);
  const { colors } = useTheme();

  return (
    <Pressable
      onPress={() => setReflectOpen(r => !r)}
      style={[styles.featuredCard, { backgroundColor: story.color }]}
    >
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.75)']}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.featuredContent}>
        <View style={styles.featuredMeta}>
          <TrackPill trackId={story.trackId} />
          <VText variant="caption" color={Colors.ivory + 'AA'}>
            {story.readTime}
          </VText>
        </View>
        <VText variant="h2" serif color={Colors.ivory} style={styles.featuredTitle}>
          {story.title}
        </VText>
        <VText variant="bodySmall" color={Colors.ivory + 'CC'} style={styles.featuredExcerpt}>
          {story.excerpt}
        </VText>
        {reflectOpen && (
          <View style={[styles.reflectionBox, { backgroundColor: Colors.goldDim }]}>
            <VText variant="caption" color={Colors.gold} weight="medium">
              Reflect →
            </VText>
            <VText variant="bodySmall" serif italic color={Colors.ivory}>
              {story.reflectionPrompt}
            </VText>
          </View>
        )}
        <VText variant="caption" color={Colors.gold}>
          {reflectOpen ? 'Close reflection ↑' : 'Read & reflect ↓'}
        </VText>
      </View>
    </Pressable>
  );
}

// ─── Story card (small) ───────────────────────────────────────────────────────

function StoryCard({ story }: { story: MockStory }) {
  const { colors } = useTheme();
  const cardW = (SCREEN_W - Spacing.screen * 2 - Spacing.md) / 2;

  return (
    <Pressable
      style={[styles.storyCard, { backgroundColor: story.color, width: cardW }]}
    >
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.65)']}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.storyCardContent}>
        <TrackPill trackId={story.trackId} />
        <VText variant="bodySmall" serif color={Colors.ivory} style={styles.storyTitle}>
          {story.title}
        </VText>
        <VText variant="caption" color={Colors.ivory + '88'}>
          {story.readTime}
        </VText>
      </View>
    </Pressable>
  );
}

// ─── Resource card ────────────────────────────────────────────────────────────

function ResourceCard({ item }: { item: MockResource }) {
  const { colors } = useTheme();
  return (
    <Pressable style={[styles.resourceCard, { backgroundColor: colors.surface, ...Shadows.sm }]}>
      <View style={[styles.resourceCover, { backgroundColor: item.color }]}>
        <VText variant="h3" color={Colors.ivory + '55'}>
          {item.type === 'book' ? '📖' : item.type === 'course' ? '🎓' : '📰'}
        </VText>
      </View>
      <View style={styles.resourceInfo}>
        <VText variant="overline" color={colors.textTertiary}>{item.type}</VText>
        <VText variant="bodySmall" weight="semibold" color={colors.text}>
          {item.title}
        </VText>
        <VText variant="caption" color={colors.textSecondary}>{item.author}</VText>
        <VText variant="caption" color={colors.textTertiary} numberOfLines={2}>
          {item.description}
        </VText>
        <TrackPill trackId={item.trackId} />
      </View>
    </Pressable>
  );
}

// ─── Mentor card ──────────────────────────────────────────────────────────────

function MentorCard({ mentor }: { mentor: MockMentor }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.mentorCard, { backgroundColor: colors.surface, ...Shadows.sm }]}>
      {/* Colour block avatar */}
      <View style={[styles.mentorAvatar, { backgroundColor: mentor.color }]}>
        <VText variant="h3" color={Colors.ivory + '66'}>
          {mentor.name.charAt(0)}
        </VText>
      </View>
      <View style={styles.mentorInfo}>
        <VText variant="h4" weight="semibold" color={colors.text}>
          {mentor.name}
        </VText>
        <VText variant="caption" color={colors.textSecondary}>
          {mentor.role}
        </VText>
        <View style={styles.mentorTracks}>
          {mentor.trackIds.slice(0, 3).map(id => (
            <TrackPill key={id} trackId={id} />
          ))}
        </View>
        <View style={[styles.whyMatchBox, { backgroundColor: Colors.goldDim }]}>
          <VText variant="caption" color={Colors.gold} weight="medium">
            Why this matches you
          </VText>
          <VText variant="bodySmall" color={colors.text}>
            {mentor.whyMatch}
          </VText>
        </View>
        <VText variant="caption" color={colors.accent}>
          View their work ↗
        </VText>
        <VText variant="micro" color={colors.textTertiary}>
          Vīsiō does not partner with or represent this person.
        </VText>
      </View>
    </View>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function ExploreScreen() {
  const { colors } = useTheme();
  const [activeTab, setActiveTab] = useState<ContentTab>('stories');

  const TABS: { key: ContentTab; label: string }[] = [
    { key: 'stories', label: 'Stories' },
    { key: 'resources', label: 'Resources' },
    { key: 'mentors', label: 'Mentors' },
  ];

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
          <VText variant="h1" serif weight="semibold">Explore</VText>
          <VText variant="bodySmall" color={colors.textSecondary}>
            Curated for your tracks and goals
          </VText>
        </View>

        {/* Tab row */}
        <View style={[styles.tabRow, { backgroundColor: colors.backgroundSecondary }]}>
          {TABS.map(t => (
            <Pressable
              key={t.key}
              onPress={() => setActiveTab(t.key)}
              style={[
                styles.tabItem,
                activeTab === t.key && {
                  backgroundColor: colors.surface,
                  ...Shadows.sm,
                },
              ]}
            >
              <VText
                variant="bodySmall"
                weight={activeTab === t.key ? 'semibold' : 'regular'}
                color={activeTab === t.key ? colors.text : colors.textTertiary}
              >
                {t.label}
              </VText>
            </Pressable>
          ))}
        </View>

        {/* Stories */}
        {activeTab === 'stories' && (
          <View style={styles.storiesSection}>
            <FeaturedStory story={MOCK_STORIES[0]} />
            <View style={styles.storiesGrid}>
              {MOCK_STORIES.slice(1).map(s => (
                <StoryCard key={s.id} story={s} />
              ))}
            </View>
          </View>
        )}

        {/* Resources */}
        {activeTab === 'resources' && (
          <View style={styles.resourcesSection}>
            {MOCK_RESOURCES.map(r => (
              <ResourceCard key={r.id} item={r} />
            ))}
          </View>
        )}

        {/* Mentors */}
        {activeTab === 'mentors' && (
          <View style={styles.mentorsSection}>
            <View style={[styles.mentorDisclaimer, { borderColor: colors.border }]}>
              <VText variant="caption" color={colors.textTertiary}>
                These recommendations are based on your tracks and goals.
                Mentors do not have accounts on Vīsiō and have not endorsed the app.
                Links shown are publicly available professional profiles.
              </VText>
            </View>
            {MOCK_MENTORS.map(m => (
              <MentorCard key={m.id} mentor={m} />
            ))}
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
  storiesSection: {
    gap: Spacing.lg,
  },
  featuredCard: {
    height: 340,
    borderRadius: Radii.xl,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  featuredContent: {
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  featuredMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  featuredTitle: {
    lineHeight: 40,
  },
  featuredExcerpt: {
    lineHeight: 22,
  },
  reflectionBox: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    gap: Spacing.xs,
  },
  storiesGrid: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  storyCard: {
    height: 220,
    borderRadius: Radii.lg,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  storyCardContent: {
    padding: Spacing.md,
    gap: Spacing.xs,
  },
  storyTitle: {
    lineHeight: 22,
  },
  resourcesSection: {
    gap: Spacing.lg,
  },
  resourceCard: {
    flexDirection: 'row',
    borderRadius: Radii.xl,
    overflow: 'hidden',
    gap: Spacing.md,
  },
  resourceCover: {
    width: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resourceInfo: {
    flex: 1,
    padding: Spacing.md,
    gap: Spacing.xs,
  },
  mentorsSection: {
    gap: Spacing.lg,
  },
  mentorDisclaimer: {
    borderWidth: 1,
    borderRadius: Radii.lg,
    padding: Spacing.md,
  },
  mentorCard: {
    borderRadius: Radii.xl,
    overflow: 'hidden',
    gap: Spacing.md,
  },
  mentorAvatar: {
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mentorInfo: {
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  mentorTracks: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  whyMatchBox: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    gap: Spacing.xs,
  },
});



