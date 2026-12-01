// Design tokens mirrored from the web app's global CSS design system.
// Values are converted to React Native friendly units (px numbers).

export const lightColors = {
  forest: '#183d33',
  forestHover: '#0f241d',
  forestMid: '#2a4f3f',
  forestSoft: '#3f7f67',

  ink: '#0f241d',
  primary: '#0f241d',
  muted: 'rgba(24, 61, 51, 0.72)',
  mutedSoft: 'rgba(24, 61, 51, 0.52)',

  white: '#ffffff',
  bg: '#ffffff',
  surface: '#ffffff',
  surfaceSubtle: '#e7ede7',
  surfaceMist: '#f3f6f3',
  selected: '#e7ede7',

  line: '#d9e2da',
  borderWarm: '#d9e2da',
  lightText: '#d9e2da',
  brass: '#d9e2da',

  accent: '#183d33',
  accentHover: '#0f241d',

  success: '#6b7e6b',
  warning: '#b8862f',
  error: '#b42318',
} as const;

// Spacing scale in pixels (1rem = 16px)
export const spacing = {
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  7: 28,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
  20: 80,
  24: 96,
} as const;

export const fontSizes = {
  xs: 12,
  sm: 14,
  base: 16,
  md: 17,
  lg: 18,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40, // clamped range in web; base value used here
  '5xl': 48,
} as const;

export const fontWeights = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
} as const;

export const lineHeights = {
  none: 1,
  tight: 1.18,
  snug: 1.35,
  normal: 1.55,
  relaxed: 1.68,
} as const;

export const radii = {
  none: 0,
  xs: 2,
  sm: 4,
  md: 6,
  lg: 8,
  xl: 12,
  full: 9999,
} as const;

export const fontFamilies = {
  display: 'Fraunces',
  sans: 'HankenGrotesk',
  mono: 'monospace',
} as const;

export const colors = lightColors;

export type ColorPalette = { [K in keyof typeof lightColors]: string };

export const darkColors = {
  forest: '#3f7f67',
  forestHover: '#2a4f3f',
  forestMid: '#2a4f3f',
  forestSoft: '#6b9f8a',

  ink: '#e7ede7',
  primary: '#e7ede7',
  muted: 'rgba(231, 237, 231, 0.72)',
  mutedSoft: 'rgba(231, 237, 231, 0.52)',

  white: '#ffffff',
  bg: '#0f1a16',
  surface: '#182620',
  surfaceSubtle: '#22332b',
  surfaceMist: '#22332b',
  selected: '#22332b',

  line: '#2f453a',
  borderWarm: '#2f453a',
  lightText: '#2f453a',
  brass: '#2f453a',

  accent: '#3f7f67',
  accentHover: '#6b9f8a',

  success: '#6b7e6b',
  warning: '#d4a03a',
  error: '#f07167',
} as const;

export const theme = {
  colors,
  spacing,
  fontSizes,
  fontWeights,
  lineHeights,
  radii,
  fontFamilies,
};

// Seasonal branding helper (Christmas / New Year window).
export function isFestiveSeason(date: Date = new Date()): boolean {
  const m = date.getMonth(); // 0-based
  const d = date.getDate();
  if (m === 11 && d >= 15) return true; // Dec 15-31
  if (m === 0 && d <= 7) return true; // Jan 1-7
  return false;
}

export default theme;
