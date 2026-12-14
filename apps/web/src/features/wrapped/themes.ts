export const THEMES = [
  { id: 'classic', label: 'Classic' },
  { id: 'linkedin', label: 'LinkedIn' },
  { id: 'riso', label: 'Riso print' },
] as const;

export type ThemeId = (typeof THEMES)[number]['id'];

export const DEFAULT_THEME: ThemeId = 'classic';

export const isThemeId = (value: unknown): value is ThemeId =>
  THEMES.some((theme) => theme.id === value);
