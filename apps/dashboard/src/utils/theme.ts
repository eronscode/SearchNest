export type ThemePreference = 'light' | 'dark' | 'system';

export type ResolvedTheme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'sn-theme';

const DARK_QUERY = '(prefers-color-scheme: dark)';

export const readThemePreference = (): ThemePreference => {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'light' || saved === 'dark' ? saved : 'system';
  } catch {
    return 'system';
  }
};

export const saveThemePreference = (preference: ThemePreference) => {
  try {
    if (preference === 'system') localStorage.removeItem(THEME_STORAGE_KEY);
    else localStorage.setItem(THEME_STORAGE_KEY, preference);
  } catch {
    return;
  }
};

export const subscribeToSystemTheme = (onChange: () => void) => {
  const query = window.matchMedia(DARK_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
};

export const isSystemThemeDark = () => window.matchMedia(DARK_QUERY).matches;

export const resolveTheme = (preference: ThemePreference, isSystemDark: boolean): ResolvedTheme => {
  if (preference !== 'system') return preference;
  return isSystemDark ? 'dark' : 'light';
};
