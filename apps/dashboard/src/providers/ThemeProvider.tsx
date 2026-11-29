import { type ReactNode, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { ThemeContext, type ThemeContextValue } from '@/context/theme.context';
import {
  isSystemThemeDark,
  readThemePreference,
  resolveTheme,
  saveThemePreference,
  subscribeToSystemTheme,
  type ThemePreference,
} from '@/utils/theme';

export type ThemeProviderProps = { children: ReactNode };

export const ThemeProvider = ({ children }: ThemeProviderProps) => {
  const [preference, setPreferenceState] = useState(readThemePreference);
  const isSystemDark = useSyncExternalStore(subscribeToSystemTheme, isSystemThemeDark);
  const theme = resolveTheme(preference, isSystemDark);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      preference,
      theme,
      setPreference: (next: ThemePreference) => {
        saveThemePreference(next);
        setPreferenceState(next);
      },
    }),
    [preference, theme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};
