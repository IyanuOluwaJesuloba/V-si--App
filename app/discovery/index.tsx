/**
 * Discovery Journey — 8-step guided vision-building process
 * Helps users discover their vision through reflection
 */
import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Pressable,
  TextInput,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../src/context/ThemeContext';
import { useAuth } from '../../src/context/AuthContext';
import { Colors, Spacing, Radii, Typography } from '../../src/constants/theme';
import { VText } from '../../src/components/ui/Text';
import { VButton } from '../../src/components/ui/Button';
import { VInput } from '../../src/components/ui/Input';
import { GoldDivider } from '../../src/components/ui/GoldDivider';
import { BackgroundTexture } from '../../src/components/ui/BackgroundTexture';
import { getDiscoveryProgress, saveDiscoveryProgress, markDiscoveryComplete, markDiscoverySkipped } from '../../src/lib/onboarding';
import type { DiscoveryStep } from '../../src/types';

// Life areas for the audit step
const LIFE_AREAS = [
  { id: 'health', label: 'Health & Vitality' },
  { id: 'relationships', label: 'Relationships' },
  { id: 'purpose', label: 'Purpose & Meaning' },
  { id: 'wealth', label: 'Wealth & Resources' },
  { id: 'growth', label: 'Personal Growth' },
  { id: 'contribution', label: 'Contribution & Impact' },
];

// Step configuration
const STEPS: Array<{
  id: DiscoveryStep;
  title: string;
  subtitle: string;
  icon: string;
}> = [
  {
    id: 'life_audit',
    title: 'Life Audit',
    subtitle: 'Where are you now across different life areas?',
    icon: '📊',
  },
  {
    id: 'values',
    title: 'Core Values',
    subtitle: 'What principles guide your decisions?',
    icon: '💎',
  },
  {
    id: 'energy',
    title: 'Energy & Strengths',
    subtitle: 'What energizes you? What comes naturally?',
    icon: '⚡',
  },
  {
    id: 'legacy',
    title: 'Legacy Vision',
    subtitle: 'What do you want to be remembered for?',
    icon: '🌟',
  },
  {
    id: 'ordinary_day',
    title: 'Ordinary Day',
    subtitle: 'Describe your ideal typical day 5 years from now',
    icon: '☀️',
  },
  {
    id: 'mine_or_expected',
    title: 'Yours or Theirs?',
    subtitle: 'Which ambitions are truly yours?',
    icon: '🎭',
  },
  {
    id: 'draft',
    title: 'Draft Your Vision',
    subtitle: 'AI-powered vision suggestions based on your reflections',
    icon: '✍️',
  },
  {
    id: 'test',
    title: 'Test & Refine',
    subtitle: 'Does this vision feel right? Adjust as needed',
    icon: '🎯',
  },
];

export default function DiscoveryScreen() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<DiscoveryStep[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load progress from AsyncStorage
  useEffect(() => {
    loadProgress();
  }, []);

  const loadProgress = async () => {
    try {
      const progress = await getDiscoveryProgress();
      if (progress) {
        const stepIndex = STEPS.findIndex(s => s.id === progress.currentStep);
        setCurrentStepIndex(stepIndex >= 0 ? stepIndex : 0);
        setCompletedSteps(progress.completedSteps as DiscoveryStep[]);
      }
    } catch (error) {
      console.error('Failed to load discovery progress:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveProgress = async (stepId: DiscoveryStep, completed: DiscoveryStep[]) => {
    await saveDiscoveryProgress({
      currentStep: stepId,
      completedSteps: completed,
    });
  };

  const handleNext = async () => {
    const currentStep = STEPS[currentStepIndex];
    const newCompleted = [...completedSteps, currentStep.id];
    setCompletedSteps(newCompleted);

    if (currentStepIndex < STEPS.length - 1) {
      // Move to next step
      const nextIndex = currentStepIndex + 1;
      setCurrentStepIndex(nextIndex);
      await saveProgress(STEPS[nextIndex].id, newCompleted);
    } else {
      // Finished all steps
      await markDiscoveryComplete();
      router.replace('/(tabs)/vision');
    }
  };

  const handlePrevious = async () => {
    if (currentStepIndex > 0) {
      const prevIndex = currentStepIndex - 1;
      setCurrentStepIndex(prevIndex);
      await saveProgress(STEPS[prevIndex].id, completedSteps);
    }
  };

  const handleSkip = async () => {
    await markDiscoverySkipped(); // tracks that they skipped, not completed
    router.replace('/(tabs)/vision');
  };

  if (isLoading) {
    return (
      <SafeAreaView
        style={[styles.safe, { backgroundColor: colors.background }]}
        edges={['top', 'bottom']}
      >
        <BackgroundTexture />
        <View style={styles.centerContainer}>
          <VText variant="caption" color={colors.textTertiary}>
            Loading...
          </VText>
        </View>
      </SafeAreaView>
    );
  }

  const currentStep = STEPS[currentStepIndex];
  const progress = ((currentStepIndex + 1) / STEPS.length) * 100;

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.background }]}
      edges={['top', 'bottom']}
    >
      <BackgroundTexture />

      {/* Progress bar */}
      <View style={[styles.progressContainer, { backgroundColor: colors.border }]}>
        <View
          style={[
            styles.progressBar,
            { backgroundColor: Colors.gold, width: `${progress}%` },
          ]}
        />
      </View>

      {/* Header */}
      <View style={styles.header}>
        <VText variant="overline" color={colors.textTertiary}>
          STEP {currentStepIndex + 1} OF {STEPS.length}
        </VText>
        <Pressable onPress={handleSkip}>
          <VText variant="caption" color={Colors.gold}>
            Skip Journey →
          </VText>
        </Pressable>
      </View>

      {/* Step content */}
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.stepHeader}>
          <View style={[styles.iconCircle, { borderColor: Colors.gold + '33' }]}>
            <LinearGradient
              colors={[Colors.gold + '22', 'transparent']}
              style={StyleSheet.absoluteFill}
            />
            <VText variant="display" style={styles.stepIcon}>
              {currentStep.icon}
            </VText>
          </View>

          <VText variant="h2" serif weight="semibold" align="center">
            {currentStep.title}
          </VText>

          <GoldDivider width={32} style={{ alignSelf: 'center' }} />

          <VText variant="body" color={colors.textSecondary} align="center">
            {currentStep.subtitle}
          </VText>
        </View>

        {/* Step-specific content */}
        <StepContent
          stepId={currentStep.id}
          colors={colors}
        />
      </ScrollView>

      {/* Navigation */}
      <View style={[styles.footer, { backgroundColor: colors.background }]}>
        <View style={{ flex: 1 }}>
          <VButton
            label="Back"
            variant="ghost"
            onPress={handlePrevious}
            disabled={currentStepIndex === 0}
            fullWidth
          />
        </View>
        <View style={{ flex: 2 }}>
          <VButton
            label={currentStepIndex === STEPS.length - 1 ? 'Complete' : 'Next'}
            variant="primary"
            onPress={handleNext}
            fullWidth
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

// ─── Step-specific content ────────────────────────────────────────────────────

function StepContent({
  stepId,
  colors,
}: {
  stepId: DiscoveryStep;
  colors: ReturnType<typeof useTheme>['colors'];
}) {
  switch (stepId) {
    case 'life_audit':
      return <LifeAuditStep colors={colors} />;
    case 'values':
      return <ValuesStep colors={colors} />;
    case 'energy':
      return <EnergyStep colors={colors} />;
    case 'legacy':
      return <LegacyStep colors={colors} />;
    case 'ordinary_day':
      return <OrdinaryDayStep colors={colors} />;
    case 'mine_or_expected':
      return <MineOrExpectedStep colors={colors} />;
    case 'draft':
      return <DraftStep colors={colors} />;
    case 'test':
      return <TestStep colors={colors} />;
    default:
      return null;
  }
}

// ─── Life Audit Step ──────────────────────────────────────────────────────────

function LifeAuditStep({ colors }: { colors: any }) {
  const [ratings, setRatings] = useState<Record<string, number>>({});

  return (
    <View style={styles.stepContent}>
      <VText variant="caption" color={colors.textTertiary} align="center" style={styles.hint}>
        Rate each area from 1 (needs attention) to 10 (thriving)
      </VText>

      <View style={styles.auditList}>
        {LIFE_AREAS.map(area => (
          <View key={area.id} style={styles.auditItem}>
            <VText variant="body" weight="medium">
              {area.label}
            </VText>
            <View style={styles.ratingRow}>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                <Pressable
                  key={num}
                  onPress={() => setRatings({ ...ratings, [area.id]: num })}
                  style={[
                    styles.ratingButton,
                    {
                      backgroundColor:
                        ratings[area.id] === num
                          ? Colors.gold
                          : colors.backgroundSecondary,
                    },
                  ]}
                >
                  <VText
                    variant="caption"
                    color={ratings[area.id] === num ? Colors.navy : colors.textSecondary}
                    weight={ratings[area.id] === num ? 'semibold' : 'regular'}
                  >
                    {num}
                  </VText>
                </Pressable>
              ))}
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

// ─── Values Step ──────────────────────────────────────────────────────────────

const VALUE_OPTIONS = [
  'Wisdom', 'Family', 'Growth', 'Impact', 'Freedom', 'Integrity',
  'Excellence', 'Service', 'Innovation', 'Legacy', 'Courage', 'Compassion',
];

function ValuesStep({ colors }: { colors: any }) {
  const [selected, setSelected] = useState<string[]>([]);

  const toggleValue = (value: string) => {
    if (selected.includes(value)) {
      setSelected(selected.filter(v => v !== value));
    } else {
      setSelected([...selected, value]);
    }
  };

  return (
    <View style={styles.stepContent}>
      <VText variant="caption" color={colors.textTertiary} align="center" style={styles.hint}>
        Select 3-5 core values that guide your life
      </VText>

      <View style={styles.valuesGrid}>
        {VALUE_OPTIONS.map(value => {
          const isSelected = selected.includes(value);
          return (
            <Pressable
              key={value}
              onPress={() => toggleValue(value)}
              style={[
                styles.valueChip,
                {
                  backgroundColor: isSelected ? Colors.gold + '22' : colors.backgroundSecondary,
                  borderColor: isSelected ? Colors.gold : colors.border,
                  borderWidth: 1.5,
                },
              ]}
            >
              <VText
                variant="body"
                weight={isSelected ? 'semibold' : 'regular'}
                color={isSelected ? Colors.gold : colors.text}
              >
                {value}
              </VText>
            </Pressable>
          );
        })}
      </View>

      <VText variant="bodySmall" color={colors.textTertiary} align="center" style={styles.note}>
        Selected: {selected.length}
      </VText>
    </View>
  );
}

// ─── Energy Step ──────────────────────────────────────────────────────────────

function EnergyStep({ colors }: { colors: any }) {
  const [energy, setEnergy] = useState('');
  const [strengths, setStrengths] = useState('');

  return (
    <View style={styles.stepContent}>
      <View style={styles.textAreaContainer}>
        <VText variant="caption" color={colors.textSecondary} weight="medium">
          What activities energize you?
        </VText>
        <TextInput
          value={energy}
          onChangeText={setEnergy}
          placeholder="When do you feel most alive and engaged?"
          placeholderTextColor={colors.textTertiary}
          multiline
          numberOfLines={4}
          style={[
            styles.textArea,
            {
              backgroundColor: colors.backgroundSecondary,
              color: colors.text,
              borderColor: colors.border,
            },
          ]}
        />
      </View>

      <View style={styles.textAreaContainer}>
        <VText variant="caption" color={colors.textSecondary} weight="medium">
          What are your natural strengths?
        </VText>
        <TextInput
          value={strengths}
          onChangeText={setStrengths}
          placeholder="What comes easily to you that others find difficult?"
          placeholderTextColor={colors.textTertiary}
          multiline
          numberOfLines={4}
          style={[
            styles.textArea,
            {
              backgroundColor: colors.backgroundSecondary,
              color: colors.text,
              borderColor: colors.border,
            },
          ]}
        />
      </View>
    </View>
  );
}

// ─── Legacy Step ──────────────────────────────────────────────────────────────

function LegacyStep({ colors }: { colors: any }) {
  const [legacy, setLegacy] = useState('');

  return (
    <View style={styles.stepContent}>
      <VText variant="caption" color={colors.textTertiary} align="center" style={styles.hint}>
        Imagine you're 85 years old, looking back on your life
      </VText>

      <View style={styles.textAreaContainer}>
        <VText variant="caption" color={colors.textSecondary} weight="medium">
          What do you want to be remembered for?
        </VText>
        <TextInput
          value={legacy}
          onChangeText={setLegacy}
          placeholder="What impact did you have? What did you create or contribute?"
          placeholderTextColor={colors.textTertiary}
          multiline
          numberOfLines={6}
          style={[
            styles.textArea,
            {
              backgroundColor: colors.backgroundSecondary,
              color: colors.text,
              borderColor: colors.border,
              minHeight: 150,
            },
          ]}
        />
      </View>
    </View>
  );
}

// ─── Ordinary Day Step ────────────────────────────────────────────────────────

function OrdinaryDayStep({ colors }: { colors: any }) {
  const [day, setDay] = useState('');

  return (
    <View style={styles.stepContent}>
      <VText variant="caption" color={colors.textTertiary} align="center" style={styles.hint}>
        5 years from now, what does a typical Tuesday look like?
      </VText>

      <View style={styles.textAreaContainer}>
        <VText variant="caption" color={colors.textSecondary} weight="medium">
          Describe your ideal ordinary day
        </VText>
        <TextInput
          value={day}
          onChangeText={setDay}
          placeholder="Where do you wake up? What do you do? Who are you with?"
          placeholderTextColor={colors.textTertiary}
          multiline
          numberOfLines={8}
          style={[
            styles.textArea,
            {
              backgroundColor: colors.backgroundSecondary,
              color: colors.text,
              borderColor: colors.border,
              minHeight: 180,
            },
          ]}
        />
      </View>
    </View>
  );
}

// ─── Mine or Expected Step ────────────────────────────────────────────────────

const AMBITION_OPTIONS = [
  'Build a business',
  'Lead the family enterprise',
  'Pursue advanced education',
  'Create artistic work',
  'Serve in government/policy',
  'Build financial independence',
  'Focus on family',
  'Make a social impact',
];

function MineOrExpectedStep({ colors }: { colors: any }) {
  const [origins, setOrigins] = useState<Record<string, 'mine' | 'theirs' | 'both'>>({});

  const setOrigin = (ambition: string, origin: 'mine' | 'theirs' | 'both') => {
    setOrigins({ ...origins, [ambition]: origin });
  };

  return (
    <View style={styles.stepContent}>
      <VText variant="caption" color={colors.textTertiary} align="center" style={styles.hint}>
        For each ambition, is it yours, expected of you, or both?
      </VText>

      <View style={styles.ambitionList}>
        {AMBITION_OPTIONS.map(ambition => (
          <View key={ambition} style={styles.ambitionItem}>
            <VText variant="bodySmall" weight="medium" style={styles.ambitionLabel}>
              {ambition}
            </VText>
            <View style={styles.originButtons}>
              {(['mine', 'theirs', 'both'] as const).map(origin => {
                const isSelected = origins[ambition] === origin;
                return (
                  <Pressable
                    key={origin}
                    onPress={() => setOrigin(ambition, origin)}
                    style={[
                      styles.originButton,
                      {
                        backgroundColor: isSelected ? Colors.gold + '22' : colors.backgroundSecondary,
                        borderColor: isSelected ? Colors.gold : colors.border,
                        borderWidth: 1,
                      },
                    ]}
                  >
                    <VText
                      variant="caption"
                      color={isSelected ? Colors.gold : colors.textSecondary}
                      weight={isSelected ? 'semibold' : 'regular'}
                    >
                      {origin === 'mine' ? 'Mine' : origin === 'theirs' ? 'Theirs' : 'Both'}
                    </VText>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

// ─── Draft Step ───────────────────────────────────────────────────────────────

function DraftStep({ colors }: { colors: any }) {
  const [draft, setDraft] = useState(
    'To live with intention, grow continuously, and leave behind something that matters.'
  );

  return (
    <View style={styles.stepContent}>
      <VText variant="caption" color={colors.textTertiary} align="center" style={styles.hint}>
        Here's a starting point. Edit it until it feels like yours.
      </VText>

      <View style={styles.textAreaContainer}>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          multiline
          style={[
            styles.textArea,
            styles.draftTextArea,
            {
              backgroundColor: colors.backgroundSecondary,
              color: colors.text,
              borderColor: Colors.gold + '66',
            },
          ]}
        />
      </View>

      <VText variant="caption" color={colors.textTertiary} align="center" style={styles.note}>
        You can refine this further in the next step.
      </VText>
    </View>
  );
}

// ─── Test Step ────────────────────────────────────────────────────────────────

function TestStep({ colors }: { colors: any }) {
  const [customVision, setCustomVision] = useState('');

  return (
    <View style={styles.stepContent}>
      <VText variant="caption" color={colors.textTertiary} align="center" style={styles.hint}>
        Does your vision feel right? Edit it until it resonates
      </VText>

      <View style={styles.textAreaContainer}>
        <VText variant="caption" color={colors.textSecondary} weight="medium">
          Your Vision Statement
        </VText>
        <TextInput
          value={customVision}
          onChangeText={setCustomVision}
          placeholder="Refine your vision here..."
          placeholderTextColor={colors.textTertiary}
          multiline
          numberOfLines={6}
          style={[
            styles.textArea,
            {
              backgroundColor: colors.backgroundSecondary,
              color: colors.text,
              borderColor: colors.border,
              minHeight: 150,
            },
          ]}
        />
      </View>

      <View style={[styles.testQuestions, { backgroundColor: Colors.gold + '11', borderColor: Colors.gold + '33' }]}>
        <VText variant="caption" color={colors.textSecondary} weight="medium">
          Test Questions:
        </VText>
        <VText variant="bodySmall" color={colors.textTertiary}>
          • Does this inspire you?
        </VText>
        <VText variant="bodySmall" color={colors.textTertiary}>
          • Can you see yourself living this?
        </VText>
        <VText variant="bodySmall" color={colors.textTertiary}>
          • Does it reflect what truly matters to you?
        </VText>
      </View>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safe: { flex: 1 },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressContainer: {
    height: 3,
    width: '100%',
  },
  progressBar: {
    height: '100%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.screen,
    paddingVertical: Spacing.md,
  },
  scroll: {
    paddingHorizontal: Spacing.screen,
    paddingBottom: Spacing.xxxl,
  },
  stepHeader: {
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.xl,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  stepIcon: {
    fontSize: 40,
  },
  stepContent: {
    gap: Spacing.xl,
    paddingTop: Spacing.lg,
  },
  hint: {
    lineHeight: 20,
    marginBottom: Spacing.sm,
  },
  note: {
    marginTop: Spacing.sm,
    lineHeight: 18,
  },
  footer: {
    flexDirection: 'row',
    gap: Spacing.md,
    paddingHorizontal: Spacing.screen,
    paddingVertical: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: 'rgba(198, 166, 100, 0.2)',
  },
  
  // Life Audit
  auditList: {
    gap: Spacing.lg,
  },
  auditItem: {
    gap: Spacing.sm,
  },
  ratingRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  ratingButton: {
    flex: 1,
    paddingVertical: Spacing.sm,
    borderRadius: Radii.sm,
    alignItems: 'center',
  },
  
  // Values
  valuesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  valueChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radii.full,
  },
  
  // Text areas
  textAreaContainer: {
    gap: Spacing.xs,
  },
  textArea: {
    padding: Spacing.md,
    borderRadius: Radii.lg,
    borderWidth: 1,
    fontFamily: Typography.fontSans,
    fontSize: Typography.body,
    lineHeight: 24,
    textAlignVertical: 'top',
    minHeight: 120,
  },
  
  // Mine or Expected
  ambitionList: {
    gap: Spacing.md,
  },
  ambitionItem: {
    gap: Spacing.xs,
  },
  ambitionLabel: {
    marginBottom: Spacing.xs,
  },
  originButtons: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  originButton: {
    flex: 1,
    paddingVertical: Spacing.sm,
    borderRadius: Radii.md,
    alignItems: 'center',
  },
  
  // Draft
  draftList: {
    gap: Spacing.md,
  },
  draftCard: {
    padding: Spacing.lg,
    borderRadius: Radii.lg,
    position: 'relative',
  },
  draftText: {
    lineHeight: 28,
  },
  selectedBadge: {
    position: 'absolute',
    top: Spacing.sm,
    right: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.sm,
  },
  
  // Test
  testQuestions: {
    padding: Spacing.md,
    borderRadius: Radii.lg,
    borderWidth: 1,
    gap: Spacing.xs,
  },
});
