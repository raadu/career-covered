import { useLocalStorageState } from 'hooks/useLocalStorageState';
import { DEFAULT_THEME, isThemeId, type ThemeId } from '../themes';

export const THEME_STORAGE_KEY = 'wrapped_theme';

export const useWrappedTheme = () => {
  const [storedTheme, setStoredTheme] = useLocalStorageState<unknown>(
    THEME_STORAGE_KEY,
    DEFAULT_THEME,
  );
  const theme: ThemeId = isThemeId(storedTheme) ? storedTheme : DEFAULT_THEME;

  const setTheme = (next: ThemeId) => setStoredTheme(next);
  const resetTheme = () => setStoredTheme(DEFAULT_THEME);

  return { theme, setTheme, resetTheme };
};
