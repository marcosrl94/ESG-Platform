/**
 * Design tokens unificados - ESG Platform 360
 * Una sola fuente de verdad para colores, tipografía y espaciado
 */

export type ThemeMode = 'dark' | 'light';

export const tokens = {
  colors: {
    accent: {
      primary: { dark: '#00ff88', light: '#0066cc' },
      secondary: { dark: '#00a8ff', light: '#3b82f6' },
      warning: { dark: '#ffb800', light: '#f59e0b' },
    },
    bg: {
      primary: { dark: '#000000', light: '#ffffff' },
      secondary: { dark: '#0a0a0a', light: '#f8fafc' },
      tertiary: { dark: '#111111', light: '#f1f5f9' },
      card: { dark: '#0a0a0a', light: '#ffffff' },
    },
    border: {
      default: { dark: '#1a1a1a', light: '#e2e8f0' },
      hover: { dark: '#2a2a2a', light: '#cbd5e1' },
    },
    text: {
      primary: { dark: '#ffffff', light: '#0f172a' },
      secondary: { dark: '#c0c0c0', light: '#475569' },
      muted: { dark: '#777777', light: '#94a3b8' },
      success: { dark: '#00ff88', light: '#10b981' },
      danger: { dark: '#ef4444', light: '#dc2626' },
      warning: { dark: '#ffb800', light: '#f59e0b' },
    },
  },
  font: {
    mono: "'JetBrains Mono', 'Fira Code', 'Roboto Mono', monospace",
    sans: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  radius: {
    sm: '0.25rem',
    md: '0.5rem',
    lg: '0.75rem',
    xl: '1rem',
  },
} as const;

export function getColorToken(category: keyof typeof tokens.colors, key: string, mode: ThemeMode): string {
  const cat = tokens.colors[category as keyof typeof tokens.colors] as Record<string, { dark: string; light: string }>;
  const k = cat?.[key];
  return (k && typeof k === 'object') ? k[mode] : '';
}
