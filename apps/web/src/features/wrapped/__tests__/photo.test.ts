import { afterEach, describe, it, expect, vi } from 'vitest';
import { sampleDeck } from '../data/sampleDeck';
import type { ContactCardData } from '../types';
import {
  MAX_STORED_PHOTO_LENGTH,
  MAX_UPLOAD_BYTES,
  PhotoError,
  applyPhoto,
  fitPhotoSize,
  isStoredPhoto,
  preparePhoto,
} from '../utils/photo';
import { FAKE_JPEG, imageFile, stubPhotoPipeline } from './photoPipelineStub';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('fitPhotoSize', () => {
  it('keeps a small photo as it is', () => {
    expect(fitPhotoSize(640, 480)).toEqual({ width: 640, height: 480 });
  });

  it('shrinks a large photo to 800px on its short side', () => {
    expect(fitPhotoSize(4000, 3000)).toEqual({ width: 1067, height: 800 });
    expect(fitPhotoSize(3000, 4000)).toEqual({ width: 800, height: 1067 });
  });

  it('caps the long side of a panorama', () => {
    expect(fitPhotoSize(12000, 1000)).toEqual({ width: 1600, height: 133 });
  });
});

describe('isStoredPhoto', () => {
  it('accepts a JPEG data URL', () => {
    expect(isStoredPhoto(FAKE_JPEG)).toBe(true);
  });

  it('rejects anything else', () => {
    [
      null,
      42,
      'javascript:alert(1)',
      'https://example.com/me.jpg',
      'data:image/svg+xml;base64,PHN2Zz4=',
      'data:image/jpeg;base64,abc"onerror="x',
      `data:image/jpeg;base64,${'A'.repeat(MAX_STORED_PHOTO_LENGTH)}`,
    ].forEach((value) => expect(isStoredPhoto(value)).toBe(false));
  });
});

describe('applyPhoto', () => {
  it('keeps the placeholder without a photo', () => {
    expect(applyPhoto(sampleDeck, null)).toBe(sampleDeck);
  });

  it('puts the photo on the contact card only', () => {
    const deck = applyPhoto(sampleDeck, FAKE_JPEG);
    const contact = deck.cards.find(
      (card) => card.type === 'contact',
    ) as ContactCardData;

    expect(contact.photoSrc).toBe(FAKE_JPEG);
    expect(deck.cards.filter((card) => card !== contact)).toEqual(
      sampleDeck.cards.filter((card) => card.type !== 'contact'),
    );
  });
});

describe('preparePhoto', () => {
  it('re-encodes the photo as a downscaled JPEG', async () => {
    const { decode, drawImage, toDataURL, close } = stubPhotoPipeline({
      width: 4000,
      height: 3000,
    });
    const file = imageFile();

    await expect(preparePhoto(file)).resolves.toBe(FAKE_JPEG);

    expect(decode).toHaveBeenCalledWith(file, {
      imageOrientation: 'from-image',
    });
    expect(drawImage).toHaveBeenCalledWith(expect.anything(), 0, 0, 1067, 800);
    expect(toDataURL).toHaveBeenCalledWith('image/jpeg', 0.85);
    expect(close).toHaveBeenCalledOnce();
  });

  it('refuses a file that is not an image', async () => {
    await expect(
      preparePhoto(imageFile('notes.pdf', 'application/pdf')),
    ).rejects.toThrow(new PhotoError('That file is not an image.'));
  });

  it('still tries a file whose picker left its type empty', async () => {
    const { decode } = stubPhotoPipeline();

    await expect(preparePhoto(imageFile('me.jpg', ''))).resolves.toBe(
      FAKE_JPEG,
    );
    expect(decode).toHaveBeenCalledOnce();
  });

  it('refuses a file over the size limit before decoding it', async () => {
    const { decode } = stubPhotoPipeline();

    await expect(
      preparePhoto(imageFile('huge.jpg', 'image/jpeg', MAX_UPLOAD_BYTES + 1)),
    ).rejects.toBeInstanceOf(PhotoError);
    expect(decode).not.toHaveBeenCalled();
  });

  it('explains when the browser cannot read the photo', async () => {
    stubPhotoPipeline();
    vi.stubGlobal('createImageBitmap', vi.fn().mockRejectedValue(new Error()));

    await expect(
      preparePhoto(imageFile('me.heic', 'image/heic')),
    ).rejects.toThrow("This browser can't read that photo. Try a JPEG or PNG.");
  });
});
