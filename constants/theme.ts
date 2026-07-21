/**
 * LexiMate brand palette — a single, permanent dark theme (navy/black with a blue accent).
 * The app does not follow the system light/dark setting; see hooks/use-color-scheme.ts.
 */

import { Platform } from 'react-native';

const tint = '#3B82F6';

const palette = {
  text: '#F3F6FC',
  textMuted: '#9AA4BC',
  background: '#05070C',
  backgroundElevated: '#0B0F1A',
  tint,
  tintPressed: '#2563EB',
  onTint: '#F8FAFF',
  icon: '#8A93A8',
  tabIconDefault: '#5A6478',
  tabIconSelected: tint,
  border: '#1D2436',
  borderStrong: '#2A3350',
  card: '#101526',
  cardElevated: '#151C30',
  muted: '#8A93A8',
  danger: '#F87171',
  dangerMuted: '#3A1E24',
  warning: '#FBBF24',
  warningMuted: '#3A2E14',
  success: '#34D399',
  successMuted: '#123226',
} as const;

export const Colors = {
  light: palette,
  dark: palette,
};

export const Gradients = {
  hero: ['#05070C', '#0B1330', '#1D4ED8'] as const,
  brand: ['#3B82F6', '#1D4ED8'] as const,
  card: ['#141C31', '#0B0F1A'] as const,
};

export const Radius = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  full: 999,
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
