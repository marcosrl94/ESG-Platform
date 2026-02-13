import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ThemeMode = 'dark' | 'light';

interface ThemeState {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  toggle: () => void;
}

function applyTheme(mode: ThemeMode) {
  const root = document.documentElement;
  root.classList.remove('light', 'dark');
  root.classList.add(mode);
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      mode: 'dark',
      setMode: (mode) => {
        set({ mode });
        applyTheme(mode);
      },
      toggle: () => {
        set((s) => {
          const next = s.mode === 'dark' ? 'light' : 'dark';
          applyTheme(next);
          return { mode: next };
        });
      },
    }),
    {
      name: 'ecorisk-theme',
      onRehydrate: () => (state) => {
        if (state?.mode) applyTheme(state.mode);
      },
    }
  )
);
