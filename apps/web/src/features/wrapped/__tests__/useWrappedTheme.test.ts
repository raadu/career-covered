import { describe, it, expect, beforeEach } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useWrappedTheme } from '../hooks/useWrappedTheme';

const STORAGE_KEY = 'cl_wrapped_theme';

describe('useWrappedTheme', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('starts on the classic theme', () => {
    const { result } = renderHook(() => useWrappedTheme());

    expect(result.current.theme).toBe('classic');
  });

  it('saves the chosen theme', () => {
    const { result } = renderHook(() => useWrappedTheme());

    act(() => result.current.setTheme('riso'));

    expect(result.current.theme).toBe('riso');
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')).toBe(
      'riso',
    );
  });

  it('restores a saved theme', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify('linkedin'));

    const { result } = renderHook(() => useWrappedTheme());

    expect(result.current.theme).toBe('linkedin');
  });

  it('falls back to classic for an unknown stored value', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify('<script>'));

    const { result } = renderHook(() => useWrappedTheme());

    expect(result.current.theme).toBe('classic');
  });

  it('resets to classic', () => {
    const { result } = renderHook(() => useWrappedTheme());
    act(() => result.current.setTheme('linkedin'));

    act(() => result.current.resetTheme());

    expect(result.current.theme).toBe('classic');
  });
});
