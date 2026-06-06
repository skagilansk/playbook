// Theme color definitions
export const THEMES = {
  red: {
    label: 'Red',
    emoji: '🔴',
    accent: '#ef4444',
    accentLight: '#f87171',
    accentDark: '#dc2626',
    accentRgb: '239,68,68',
  },
  amber: {
    label: 'Amber',
    emoji: '🟡',
    accent: '#f59e0b',
    accentLight: '#fbbf24',
    accentDark: '#d97706',
    accentRgb: '245,158,11',
  },
  emerald: {
    label: 'Green',
    emoji: '🟢',
    accent: '#10b981',
    accentLight: '#34d399',
    accentDark: '#059669',
    accentRgb: '16,185,129',
  },
  blue: {
    label: 'Blue',
    emoji: '🔵',
    accent: '#3b82f6',
    accentLight: '#60a5fa',
    accentDark: '#2563eb',
    accentRgb: '59,130,246',
  },
  purple: {
    label: 'Purple',
    emoji: '🟣',
    accent: '#8b5cf6',
    accentLight: '#a78bfa',
    accentDark: '#7c3aed',
    accentRgb: '139,92,246',
  },
  cyan: {
    label: 'Cyan',
    emoji: '🩵',
    accent: '#06b6d4',
    accentLight: '#22d3ee',
    accentDark: '#0891b2',
    accentRgb: '6,182,212',
  },
};

export const DEFAULT_THEME = 'red';

export function applyTheme(themeKey) {
  const theme = THEMES[themeKey] || THEMES[DEFAULT_THEME];
  const root = document.documentElement;
  root.style.setProperty('--accent', theme.accent);
  root.style.setProperty('--accent-light', theme.accentLight);
  root.style.setProperty('--accent-dark', theme.accentDark);
  root.style.setProperty('--accent-rgb', theme.accentRgb);
}
