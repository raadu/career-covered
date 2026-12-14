import { describe, it, expect, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useCardOpening } from '../hooks/useCardOpening';

describe('useCardOpening', () => {
  it('opens a card straight away once the name is known', () => {
    const { result } = renderHook(() => useCardOpening(true, vi.fn(), vi.fn()));

    act(() => result.current.requestOpen('top-countries'));

    expect(result.current.openCardId).toBe('top-countries');
    expect(result.current.isAskingName).toBe(false);
  });

  it('asks for the name first when it is not known', () => {
    const { result } = renderHook(() =>
      useCardOpening(false, vi.fn(), vi.fn()),
    );

    act(() => result.current.requestOpen('top-countries'));

    expect(result.current.isAskingName).toBe(true);
    expect(result.current.openCardId).toBeNull();
  });

  it('saves the name and then opens the card that was clicked', () => {
    const saveName = vi.fn();
    const { result } = renderHook(() =>
      useCardOpening(false, saveName, vi.fn()),
    );

    act(() => result.current.requestOpen('top-countries'));
    act(() => result.current.submitName('Ada'));

    expect(saveName).toHaveBeenCalledWith('Ada');
    expect(result.current.isAskingName).toBe(false);
    expect(result.current.openCardId).toBe('top-countries');
  });

  it('hides the name and then opens the card that was clicked', () => {
    const hideName = vi.fn();
    const { result } = renderHook(() =>
      useCardOpening(false, vi.fn(), hideName),
    );

    act(() => result.current.requestOpen('top-countries'));
    act(() => result.current.skipName());

    expect(hideName).toHaveBeenCalledOnce();
    expect(result.current.isAskingName).toBe(false);
    expect(result.current.openCardId).toBe('top-countries');
  });

  it('opens nothing when the name prompt is dismissed', () => {
    const saveName = vi.fn();
    const { result } = renderHook(() =>
      useCardOpening(false, saveName, vi.fn()),
    );

    act(() => result.current.requestOpen('top-countries'));
    act(() => result.current.dismissName());

    expect(saveName).not.toHaveBeenCalled();
    expect(result.current.isAskingName).toBe(false);
    expect(result.current.openCardId).toBeNull();
  });

  it('closes the open card', () => {
    const { result } = renderHook(() => useCardOpening(true, vi.fn(), vi.fn()));

    act(() => result.current.requestOpen('top-countries'));
    act(() => result.current.closeCard());

    expect(result.current.openCardId).toBeNull();
  });
});
