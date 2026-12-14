import { vi } from 'vitest';

export const FAKE_JPEG = 'data:image/jpeg;base64,ZmFrZQ==';

// jsdom has no image decoding or canvas drawing, so stand in for both.
export const stubPhotoPipeline = ({ width = 3000, height = 2000 } = {}) => {
  const close = vi.fn();
  const decode = vi.fn().mockResolvedValue({ width, height, close });
  vi.stubGlobal('createImageBitmap', decode);
  const drawImage = vi.fn();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
    drawImage,
  } as unknown as CanvasRenderingContext2D);
  const toDataURL = vi
    .spyOn(HTMLCanvasElement.prototype, 'toDataURL')
    .mockReturnValue(FAKE_JPEG);
  return { decode, drawImage, toDataURL, close };
};

export const imageFile = (name = 'me.png', type = 'image/png', size = 1024) =>
  new File([new Uint8Array(size)], name, { type });
