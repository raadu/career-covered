import { describe, it, expect, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useCardExport } from '../hooks/useCardExport';

vi.mock('../utils/captureCard', () => ({
  captureCard: vi.fn(async () => new Uint8Array([7])),
  waitForPaint: vi.fn(async () => undefined),
}));

const stageWith = (count: number) => {
  const stage = document.createElement('div');
  for (const format of ['story', 'slide']) {
    const set = document.createElement('div');
    set.dataset.format = format;
    for (let i = 0; i < count; i += 1) {
      const card = document.createElement('section');
      card.className = 'card';
      set.append(card);
    }
    stage.append(set);
  }
  return stage;
};

describe('useCardExport', () => {
  it('captures each format in stage order, named after the labels', async () => {
    const ref = { current: stageWith(2) };
    const { result } = renderHook(() =>
      useCardExport(ref, ['Jobs applied', 'Make your own']),
    );

    let sets: Awaited<ReturnType<typeof result.current.capture>> = {};
    await act(async () => {
      sets = await result.current.capture(['story', 'slide']);
    });

    expect(sets.story?.map((image) => image.name)).toEqual([
      '01-jobs-applied.jpg',
      '02-make-your-own.jpg',
    ]);
    expect(sets.slide?.[0]).toMatchObject({ width: 1920, height: 1080 });
    expect(result.current.progress).toBeNull();
  });

  it('fails when the stage is not mounted', async () => {
    const { result } = renderHook(() => useCardExport({ current: null }, []));

    await expect(result.current.capture(['story'])).rejects.toThrow();
  });
});
