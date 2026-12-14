import { describe, it, expect, vi } from 'vitest';
import { captureCard } from '../utils/captureCard';

const domToBlob = vi.hoisted(() =>
  // jsdom's Blob has no arrayBuffer(), so stand in for the one we read.
  vi.fn(async () => ({
    arrayBuffer: async () => new Uint8Array([9, 8]).buffer,
  })),
);
vi.mock('modern-screenshot', () => ({ domToBlob }));

describe('captureCard', () => {
  it('draws the card at its full size as a JPEG', async () => {
    const node = document.createElement('section');

    const bytes = await captureCard(node, 'slide');

    expect(domToBlob).toHaveBeenCalledWith(
      node,
      expect.objectContaining({
        width: 1920,
        height: 1080,
        scale: 1,
        type: 'image/jpeg',
      }),
    );
    expect([...bytes]).toEqual([9, 8]);
  });
});
