import { saveAs } from 'file-saver';
import { EXPORT_BASENAME } from '../constants';
import {
  IMAGE_TYPE,
  buildCarouselPdf,
  buildZip,
  type CardImage,
  type CardImageSets,
} from './exportFiles';

// Browsers drop downloads fired in the same instant; space them out.
export const DOWNLOAD_GAP_MS = 250;

export const saveZip = (sets: CardImageSets) =>
  saveAs(
    new Blob([buildZip(sets) as BlobPart], { type: 'application/zip' }),
    `${EXPORT_BASENAME}.zip`,
  );

export const savePdf = (images: CardImage[]) =>
  saveAs(buildCarouselPdf(images), `${EXPORT_BASENAME}.pdf`);

export const saveImages = (images: CardImage[]) =>
  images.forEach((image, index) =>
    setTimeout(
      () =>
        saveAs(
          new Blob([image.bytes as BlobPart], { type: IMAGE_TYPE }),
          image.name,
        ),
      index * DOWNLOAD_GAP_MS,
    ),
  );
