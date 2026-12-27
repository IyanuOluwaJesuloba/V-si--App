/**
 * Vīsiō — shared TypeScript types
 * Mirrors the data model in the PRD (section 12).
 */

import type { TrackId } from '../constants/theme';

// ─── Auth / User ────────────────────────────────────────────────────────────

export type User = {
  id: string;
  email: string;
  displayName: string;      // pseudonym option
  avatarUrl?: string;
  createdAt: string;
  membershipTier: 'free' | 'paid';
};

// ─── Vision ─────────────────────────────────────────────────────────────────

export type VisionEntryPoint = 'know' | 'rough' | 'discover';

export type Vision = {
  id: string;
  userId: string;
  title: string;              // renamed from statement for clarity
  statement: string;          // keeping for backward compatibility during migration
  entryPoint: VisionEntryPoint;
  coverImageUrl?: string;
  image_url?: string;
  image_path?: string;
  isPrimary: boolean;         // NEW: only one primary vision per user
  activeTracks: TrackId[];    // NEW: user-selected tracks (renamed from tracks)
  tracks: TrackId[];          // keeping for backward compatibility
  createdAt: string;
  updatedAt: string;
  quarterlyReviewDue?: string;
};

// ─── Discovery Journey ───────────────────────────────────────────────────────

export type DiscoveryStep =
  | 'life_audit'
  | 'values'
  | 'energy'
  | 'legacy'
  | 'ordinary_day'
  | 'mine_or_expected'
  | 'draft'
  | 'test';

export type LifeArea = {
  id: string;
  label: string;
  satisfaction: number;   // 1–10
  importance: number;     // 1–10
};

export type DiscoveryJourney = {
  id: string;
  userId: string;
  currentStep: DiscoveryStep;
  completedSteps: DiscoveryStep[];
  lifeAreas?: LifeArea[];
  coreValues?: string[];
  energyNotes?: string;
  legacyStatement?: string;
  ordinaryDayNotes?: string;
  ambitions?: Ambition[];
  draftStatement?: string;
  startedAt: string;
  updatedAt: string;
};

export type Ambition = {
  id: string;
  label: string;
  origin: 'chosen' | 'inherited' | 'both';
};

// ─── Board ───────────────────────────────────────────────────────────────────

export type BoardItem = {
  id: string;
  visionId: string;
  trackId: TrackId;
  imageUrl?: string;
  caption?: string;
  goalId?: string;
  position: { x: number; y: number };
  createdAt: string;
};

// ─── Goals & Actions ─────────────────────────────────────────────────────────

export type Goal = {
  id: string;
  visionId: string;
  userId: string;             // NEW: added for direct user queries
  trackId: TrackId;           // UPDATED: now required - links to one of 8 life tracks
  title: string;
  measure: string;
  startDate?: string;         // NEW: when to start working on this goal
  targetDate: string;
  status: 'active' | 'paused' | 'completed';
  createdAt: string;
};

export type Milestone = {
  id: string;
  goalId: string;
  title: string;
  dueDate?: string;
  completed: boolean;
  completedAt?: string;
};

export type Action = {
  id: string;
  goalId: string;
  title: string;
  frequency: 'daily' | 'weekly';
  ifThenPlan?: string;
  createdAt: string;
};

// ─── Check-ins ───────────────────────────────────────────────────────────────

export type CheckInStatus = 'done' | 'partial' | 'skipped';

export type CheckIn = {
  id: string;
  actionId: string;
  date: string;         // ISO date string YYYY-MM-DD
  status: CheckInStatus;
  note?: string;
  syncedAt?: string;    // null = pending sync
};

// ─── Mentor ──────────────────────────────────────────────────────────────────

export type Mentor = {
  id: string;
  name: string;
  bio: string;
  trackIds: TrackId[];
  expertise: string[];
  profileUrl: string;   // public profile only
  imageUrl?: string;
  whyMatch?: string;    // generated per user
};

// ─── Story / Resource ────────────────────────────────────────────────────────

export type Story = {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  trackIds: TrackId[];
  imageUrl?: string;
  source: string;
  reflectionPrompt: string;
  publishedAt: string;
};

export type Resource = {
  id: string;
  title: string;
  author: string;
  type: 'book' | 'course' | 'article';
  trackIds: TrackId[];
  url: string;
  coverUrl?: string;
  description: string;
};

// ─── Mock auth state ─────────────────────────────────────────────────────────

export type AuthState = {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
};
