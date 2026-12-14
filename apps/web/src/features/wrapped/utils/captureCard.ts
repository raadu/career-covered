import { domToBlob } from 'modern-screenshot';
import { CARD_SIZE } from '../constants';
import type { CardFormat } from '../types';
import { IMAGE_TYPE } from './exportFiles';

const JPEG_QUALITY = 0.92;

// Draws one full-size card element to a JPEG, in the browser.
export const captureCard = async (node: HTMLElement, format: CardFormat) => {
  const { width, height } = CARD_SIZE[format];
  const blob = await domToBlob(node, {
    width,
    height,
    scale: 1,
    type: IMAGE_TYPE,
    quality: JPEG_QUALITY,
  });
  return new Uint8Array(await blob.arrayBuffer());
};

// Lets fonts load and freshly mounted cards lay out (and fit their text)
// before they are drawn.
export const waitForPaint = async () => {
  await document.fonts.ready;
  await new Promise((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(resolve)),
  );
};
