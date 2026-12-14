import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { DOWNLOAD_GAP_MS, saveImages, saveZip } from '../utils/saveFiles';

const saveAs = vi.hoisted(() => vi.fn());
vi.mock('file-saver', () => ({ saveAs }));

const image = (name: string) => ({
  name,
  bytes: new Uint8Array([1]),
  width: 1080,
  height: 1920,
});

describe('saveFiles', () => {
  beforeEach(() => {
    saveAs.mockClear();
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('saves the zip under the export name', () => {
    saveZip({ story: [image('01-a.jpg')] });

    expect(saveAs).toHaveBeenCalledWith(
      expect.any(Blob),
      'job-search-wrapped.zip',
    );
  });

  it('saves images one after another, spaced out', () => {
    saveImages([image('01-a.jpg'), image('02-b.jpg')]);

    vi.advanceTimersByTime(0);
    expect(saveAs).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(DOWNLOAD_GAP_MS);
    expect(saveAs).toHaveBeenCalledTimes(2);
    expect(saveAs).toHaveBeenLastCalledWith(expect.any(Blob), '02-b.jpg');
  });
});
