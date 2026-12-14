import type { WrappedDeck } from '../types';

// The photo is drawn at most ~380 card pixels wide, so 800px on its short
// side stays sharp; the long side is capped so panoramas stay small too.
const MAX_SHORT_SIDE = 800;
const MAX_LONG_SIDE = 1600;
const JPEG_QUALITY = 0.85;
export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
// A downscaled JPEG is well under this; anything bigger isn't one of ours.
export const MAX_STORED_PHOTO_LENGTH = 2 * 1024 * 1024;

const STORED_PHOTO_PREFIX = 'data:image/jpeg;base64,';

export class PhotoError extends Error {}

export const fitPhotoSize = (width: number, height: number) => {
  const scale = Math.min(
    1,
    MAX_SHORT_SIDE / Math.min(width, height),
    MAX_LONG_SIDE / Math.max(width, height),
  );
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
};

// Stored photos come from localStorage, so they are untrusted: only a JPEG
// data URL this page produced is ever used as an image source.
export const isStoredPhoto = (value: unknown): value is string =>
  typeof value === 'string' &&
  value.startsWith(STORED_PHOTO_PREFIX) &&
  value.length <= MAX_STORED_PHOTO_LENGTH &&
  /^[A-Za-z0-9+/]+=*$/.test(value.slice(STORED_PHOTO_PREFIX.length));

// Re-encoding through a canvas shrinks the photo enough for localStorage,
// applies its EXIF rotation, and strips its metadata (camera, GPS).
export const preparePhoto = async (file: File): Promise<string> => {
  // Some pickers leave the type empty, so only a declared non-image is turned
  // away here; anything else that isn't a photo fails to decode below.
  if (file.type && !file.type.startsWith('image/')) {
    throw new PhotoError('That file is not an image.');
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new PhotoError('That photo is too large. Try one under 25 MB.');
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    throw new PhotoError(
      "This browser can't read that photo. Try a JPEG or PNG.",
    );
  }

  const { width, height } = fitPhotoSize(bitmap.width, bitmap.height);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new PhotoError("Couldn't process that photo.");
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  return canvas.toDataURL('image/jpeg', JPEG_QUALITY);
};

export const applyPhoto = (
  deck: WrappedDeck,
  photo: string | null,
): WrappedDeck =>
  photo
    ? {
        ...deck,
        cards: deck.cards.map((card) =>
          card.type === 'contact' ? { ...card, photoSrc: photo } : card,
        ),
      }
    : deck;
