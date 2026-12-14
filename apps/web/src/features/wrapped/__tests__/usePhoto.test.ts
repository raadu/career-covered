import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { showToast } from 'components/common/Toast';
import { usePhoto } from '../hooks/usePhoto';
import { FAKE_JPEG, imageFile, stubPhotoPipeline } from './photoPipelineStub';

vi.mock('components/common/Toast', () => ({ showToast: vi.fn() }));

const STORAGE_KEY = 'cl_wrapped_photo';

describe('usePhoto', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.mocked(showToast).mockClear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('starts without a photo', () => {
    const { result } = renderHook(() => usePhoto());

    expect(result.current.photo).toBeNull();
  });

  it('saves an uploaded photo so it survives a reload', async () => {
    stubPhotoPipeline();
    const first = renderHook(() => usePhoto());

    await act(() => first.result.current.uploadPhoto(imageFile()));

    expect(first.result.current.photo).toBe(FAKE_JPEG);
    first.unmount();
    expect(renderHook(() => usePhoto()).result.current.photo).toBe(FAKE_JPEG);
  });

  it('removes the photo', async () => {
    stubPhotoPipeline();
    const { result } = renderHook(() => usePhoto());
    await act(() => result.current.uploadPhoto(imageFile()));

    act(() => result.current.removePhoto());

    expect(result.current.photo).toBeNull();
    expect(localStorage.getItem(STORAGE_KEY)).toBe('null');
  });

  it('ignores a stored value that is not a photo it made', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify('javascript:alert(1)'));

    expect(renderHook(() => usePhoto()).result.current.photo).toBeNull();
  });

  it('tells the user when a file is not usable', async () => {
    const { result } = renderHook(() => usePhoto());

    await act(() =>
      result.current.uploadPhoto(imageFile('notes.pdf', 'application/pdf')),
    );

    expect(result.current.photo).toBeNull();
    expect(showToast).toHaveBeenCalledWith('That file is not an image.', {
      type: 'error',
      duration: 4000,
    });
  });

  it('keeps the old photo and says so when storage is full', async () => {
    stubPhotoPipeline();
    const { result } = renderHook(() => usePhoto());
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });

    await act(() => result.current.uploadPhoto(imageFile()));

    expect(result.current.photo).toBeNull();
    expect(showToast).toHaveBeenCalledWith(
      'Not enough browser storage to keep that photo.',
      { type: 'error', duration: 4000 },
    );
  });
});
