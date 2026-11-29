import { createContext } from 'react';
import type { ResolvedTheme, ThemePreference } from '@/utils/theme';

export type ThemeContextValue = {
  preference: ThemePreference;
  theme: ResolvedTheme;
  setPreference: (preference: ThemePreference) => void;
};

export const ThemeContext = createContext<ThemeContextValue | null>(null);
