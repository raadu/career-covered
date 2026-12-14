import { createContext, useContext } from 'react';
import { DEFAULT_THEME, type ThemeId } from '../themes';

// Lets portaled dialogs (outside .wrapped-root) and fitted text follow the
// page's theme.
export const ThemeContext = createContext<ThemeId>(DEFAULT_THEME);

export const useThemeId = () => useContext(ThemeContext);
