import { CustomTheme, ThemeType } from '../types';

export const PRESENT_THEMES: Record<ThemeType, CustomTheme> = {
  light: {
    background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
    cardBg: 'rgba(255, 255, 255, 0.8)',
    textColor: '#0f172a',
    accentColor: '#2563eb', // Vivid Blue
    borderColors: 'rgba(15, 23, 42, 0.08)',
    bgBlur: 8,
    bgOpacity: 95,
    bgImage: null,
  },
  dark: {
    background: 'linear-gradient(135deg, #090d16 0%, #111827 100%)',
    cardBg: 'rgba(17, 24, 39, 0.65)',
    textColor: '#f3f4f6',
    accentColor: '#3b82f6', // Bright Blue
    borderColors: 'rgba(255, 255, 255, 0.06)',
    bgBlur: 14,
    bgOpacity: 70,
    bgImage: 'glassy-gradient',
  },
  custom_mystic: {
    background: 'linear-gradient(135deg, #2e1065 0%, #0f052d 50%, #03001e 100%)',
    cardBg: 'rgba(76, 29, 149, 0.25)',
    textColor: '#f5f3ff',
    accentColor: '#a855f7', // Mystic Purple
    borderColors: 'rgba(168, 85, 247, 0.15)',
    bgBlur: 16,
    bgOpacity: 60,
    bgImage: 'cosmic-aurora',
  },
  custom_warm: {
    background: 'linear-gradient(135deg, #fdf6e2 0%, #f4ebd0 100%)',
    cardBg: 'rgba(253, 246, 226, 0.85)',
    textColor: '#3f3f46',
    accentColor: '#d97706', // Warm Amber
    borderColors: 'rgba(217, 119, 6, 0.12)',
    bgBlur: 6,
    bgOpacity: 90,
    bgImage: 'vintage-paper',
  },
  geometric: {
    background: '#0A0A0A',
    cardBg: '#121212',
    textColor: '#E0E0E0',
    accentColor: '#F59E0B', // Accent Amber
    borderColors: '#2A2A2A',
    bgBlur: 0,
    bgOpacity: 100,
    bgImage: null,
  },
  custom: {
    background: 'linear-gradient(135deg, #180828 0%, #0c0414 100%)',
    cardBg: 'rgba(30, 10, 50, 0.4)',
    textColor: '#f8fafc',
    accentColor: '#ec4899', // Custom pink
    borderColors: 'rgba(236, 72, 153, 0.15)',
    bgBlur: 10,
    bgOpacity: 70,
    bgImage: null,
  },
};

export const AVAILABLE_FONTS = [
  'Inter',
  'JetBrains Mono',
  'Georgia',
  'Courier New',
  'System-UI',
  'Space Grotesk',
  'Playfair Display'
];

export const AVAILABLE_ICONS = [
  'Music',      // General Music
  'Music2',     // Sheet style
  'Radio',      // Modern
  'HeartCrash', // Emotional
  'Mic',        // Vocalists/Stage
  'Disc',       // Records/Retro
  'Flame',      // Hot hits
  'Coffee',     // Cafe acoustic
  'Glasses',    // Nerd vintage
  'Star',       // High tier stars
  'Guitar',     // Strings
  'Sparkles'    // Magical/VIP
];
