/**
 * Toggle dark/light - uso en headerActions de LayoutShell
 */
import React from 'react';
import { useESGTheme } from './ThemeProvider';

export const ThemeToggle: React.FC = () => {
  const { theme, toggleTheme } = useESGTheme();
  const isDark = theme === 'dark';
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
        isDark
          ? 'bg-[#111111] text-[#00ff88] border border-[#1a1a1a] hover:bg-[#1a1a1a]'
          : 'bg-gray-100 text-[#0066cc] border border-gray-200 hover:bg-gray-200'
      }`}
    >
      {isDark ? '☀️ Claro' : '🌙 Oscuro'}
    </button>
  );
};
