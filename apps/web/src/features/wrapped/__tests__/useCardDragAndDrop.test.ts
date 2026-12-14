import { describe, it, expect, vi, afterEach } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import type { DragEndEvent } from '@dnd-kit/core';
import { useCardDragAndDrop } from '../hooks/useCardDragAndDrop';

const dragEnd = (activeId: string, overId: string | null) =>
  ({
    active: { id: activeId },
    over: overId === null ? null : { id: overId },
  }) as unknown as DragEndEvent;

afterEach(() => {
  vi.useRealTimers();
});

describe('useCardDragAndDrop', () => {
  it('swaps when a card is dropped on another card', () => {
    const onSwap = vi.fn();
    const { result } = renderHook(() => useCardDragAndDrop(onSwap));

    result.current.dndHandlers.onDragEnd(dragEnd('a', 'c'));

    expect(onSwap).toHaveBeenCalledWith('a', 'c');
  });

  it.each([
    ['on itself', 'a'],
    ['outside any card', null],
  ])('does not swap when dropped %s', (_, overId) => {
    const onSwap = vi.fn();
    const { result } = renderHook(() => useCardDragAndDrop(onSwap));

    result.current.dndHandlers.onDragEnd(dragEnd('a', overId));

    expect(onSwap).not.toHaveBeenCalled();
  });

  it('reports a drag as active until just after it ends', () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useCardDragAndDrop(() => {}));
    expect(result.current.isDragActive()).toBe(false);

    result.current.dndHandlers.onDragStart();
    expect(result.current.isDragActive()).toBe(true);

    result.current.dndHandlers.onDragEnd(dragEnd('a', 'a'));
    // Still active for the click the browser fires right after the drop.
    expect(result.current.isDragActive()).toBe(true);

    act(() => vi.runAllTimers());
    expect(result.current.isDragActive()).toBe(false);
  });

  it('clears the active drag when it is cancelled', () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useCardDragAndDrop(() => {}));

    result.current.dndHandlers.onDragStart();
    result.current.dndHandlers.onDragCancel();
    act(() => vi.runAllTimers());

    expect(result.current.isDragActive()).toBe(false);
  });
});
