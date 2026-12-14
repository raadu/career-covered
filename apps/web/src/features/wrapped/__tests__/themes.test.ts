import { describe, it, expect } from 'vitest';
import { DEFAULT_THEME, THEMES, isThemeId } from '../themes';

describe('isThemeId', () => {
  it('accepts every listed theme', () => {
    THEMES.forEach((theme) => expect(isThemeId(theme.id)).toBe(true));
  });

  it('rejects anything else', () => {
    ['dark', '', null, 42, { id: 'classic' }].forEach((value) =>
      expect(isThemeId(value)).toBe(false),
    );
  });

  it('defaults to a listed theme', () => {
    expect(isThemeId(DEFAULT_THEME)).toBe(true);
  });
});
