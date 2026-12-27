/**
 * Vīsiō Design System
 * Every visual decision in the app flows from this file.
 * Colours, typography, spacing, and motion are defined once here
 * and referenced everywhere else — never hardcoded inline.
 */

export const Colors = {
  // Primary palette — deep olive green replaces navy
  navy: '#1E2614',      // deep olive + faint ivory warmth (was #1A2410)
  ivory: '#F7F3EA',
  gold: '#C6A664',

  // Blended background — olive + ivory mix for light mode surfaces
  ivoryOlive: '#F2EEE3',    // page background
  ivoryOlive50: '#E8E4D6',  // secondary surface
  ivoryOlive100: '#DDD9C8', // tertiary surface

  // Olive scale — for layered surfaces in dark mode (ivory-tinted)
  navy50: '#262F17',    // mid olive + ivory warmth  (was #232E14)
  navy100: '#303C20',   // lifted surface             (was #2D3A1C)
  navy200: '#3C4A2A',   // border / subtle separator  (was #384826)

  // Ivory scale — for layered surfaces in light mode
  ivory50: '#F0EBE0',
  ivory100: '#E8E2D6',
  ivory200: '#DDD5C5',

  // Semantic
  success: '#5A8A6A',
  error: '#A05050',
  warning: '#B88A3A',

  // Transparency layers
  overlayLight: 'rgba(247, 243, 234, 0.08)',
  overlayDark: 'rgba(30, 38, 20, 0.72)',   // olive-ivory tinted overlay
  goldDim: 'rgba(198, 166, 100, 0.18)',

  // Pure
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
} as const;

export const LightTheme = {
  background: '#F2EEE3',          // ivory + olive tint — warm, grounded page background
  backgroundSecondary: '#E8E4D6', // recessed areas, slightly more olive
  backgroundTertiary: '#DDD9C8',  // deepest light surface — clearly olive-warm
  surface: '#F8F5EC',             // cards and modals — lifts cleanly off background
  text: Colors.navy,
  textSecondary: '#4A5540',       // olive-adjusted secondary (was blue-grey #4A5568)
  textTertiary: '#6E7A60',        // olive-adjusted tertiary (was #718096)
  textInverse: '#F2EEE3',
  accent: Colors.gold,
  border: '#D8D4C0',              // olive-warm border (was pure ivory200)
  borderSubtle: '#E4E0CC',        // subtle border — warm not grey
  tabBar: '#F5F1E6',              // tab bar matches warm background register
  tabBarBorder: '#E4E0CC',
  statusBar: 'dark' as const,
  transparent: Colors.transparent,
} as const;

export const DarkTheme = {
  background: '#1E2614',          // deep olive + ivory warmth — not pure black-green
  backgroundSecondary: '#262F17', // lifted surface, faint ivory undertone
  backgroundTertiary: '#303C20',  // deepest card bg in dark mode
  surface: '#262F17',             // cards sit just above the page
  text: Colors.ivory,
  textSecondary: '#C4CEB0',       // sage-ivory — readable, warm (lightened slightly)
  textTertiary: '#8A9A78',        // muted olive-ivory
  textInverse: '#1E2614',
  accent: Colors.gold,
  border: '#3C4A2A',              // olive border, warm not grey
  borderSubtle: '#303C20',
  tabBar: '#232B15',              // tab bar: slightly darker than surface for separation
  tabBarBorder: '#303C20',
  statusBar: 'light' as const,
  transparent: Colors.transparent,
} as const;

export type ThemeColors = typeof LightTheme;

export const Typography = {
  // Font families — loaded via expo-google-fonts
  fontSerif: 'CormorantGaramond_400Regular',
  fontSerifMedium: 'CormorantGaramond_500Medium',
  fontSerifSemiBold: 'CormorantGaramond_600SemiBold',
  fontSerifItalic: 'CormorantGaramond_400Regular_Italic',
  fontSans: 'Inter_400Regular',
  fontSansMedium: 'Inter_500Medium',
  fontSansSemiBold: 'Inter_600SemiBold',

  // Type scale — px values, applied as fontSize
  display: 48,     // Hero statements
  h1: 36,          // Page titles
  h2: 28,          // Section headers
  h3: 22,          // Card titles
  h4: 18,          // Sub-section labels
  body: 16,        // Primary reading text
  bodySmall: 14,   // Supporting text
  caption: 12,     // Labels, metadata
  micro: 10,       // Badges, overlines

  // Line heights
  displayLineHeight: 56,
  h1LineHeight: 44,
  h2LineHeight: 36,
  h3LineHeight: 30,
  bodyLineHeight: 24,
  bodySmallLineHeight: 20,
  captionLineHeight: 16,

  // Letter spacing
  displayLetterSpacing: 1.5,
  headingLetterSpacing: 0.5,
  bodyLetterSpacing: 0.1,
  captionLetterSpacing: 0.8,
  overlineLetterSpacing: 2.0,
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
  screen: 24,       // Horizontal page margin
  screenWide: 32,   // Wider page margin for larger content
} as const;

export const Radii = {
  sm: 6,
  md: 12,
  lg: 20,
  xl: 28,
  full: 999,
} as const;

export const Motion = {
  // Duration in ms — slow and deliberate per PRD (250–400ms)
  fast: 200,
  standard: 300,
  slow: 400,
  verySlow: 600,

  // Spring configs for Reanimated
  spring: {
    damping: 20,
    stiffness: 90,
    mass: 1,
  },
  springGentle: {
    damping: 28,
    stiffness: 60,
    mass: 1,
  },
} as const;

export const Shadows = {
  sm: {
    shadowColor: '#0A0F06',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#0A0F06',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.10,
    shadowRadius: 12,
    elevation: 4,
  },
  lg: {
    shadowColor: '#0A0F06',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.14,
    shadowRadius: 24,
    elevation: 8,
  },
  gold: {
    shadowColor: Colors.gold,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.30,
    shadowRadius: 8,
    elevation: 4,
  },
} as const;

// Eight built-in life tracks
export const TRACKS = [
  { id: 'career',        label: 'Career',        emoji: '💼', color: '#4A7FA5' },
  { id: 'spiritual',     label: 'Spiritual',      emoji: '✨', color: '#8A6FA0' },
  { id: 'finance',       label: 'Finance',        emoji: '🏛️', color: '#5A8A6A' },
  { id: 'health',        label: 'Health',         emoji: '🌿', color: '#6A9A7A' },
  { id: 'relationships', label: 'Relationships',  emoji: '🤝', color: '#A07A5A' },
  { id: 'education',     label: 'Education',      emoji: '📖', color: '#5A70A0' },
  { id: 'community',     label: 'Community',      emoji: '🌍', color: '#7A8A6A' },
  { id: 'legacy',        label: 'Legacy',         emoji: '👑', color: '#B8956A' },
] as const;

export type TrackId = typeof TRACKS[number]['id'];
