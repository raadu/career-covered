import { zipSync, type Zippable } from 'fflate';
import { jsPDF } from 'jspdf';
import type { CardFormat } from '../types';
import { padNumber } from './cardUtils';

export interface CardImage {
  name: string;
  bytes: Uint8Array;
  width: number;
  height: number;
}

export type CardImageSets = Partial<Record<CardFormat, CardImage[]>>;

export const IMAGE_TYPE = 'image/jpeg';

export const FORMAT_FOLDER: Record<CardFormat, string> = {
  story: 'stories',
  slide: 'slides',
};

const MAX_SLUG_LENGTH = 40;

// Card labels are user-written, so keep only what's safe in a file name.
export const slugify = (text: string) =>
  text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, MAX_SLUG_LENGTH)
    .replace(/^-+|-+$/g, '') || 'card';

export const imageName = (position: number, label: string) =>
  `${padNumber(position)}-${slugify(label)}.jpg`;

// JPEGs are already compressed, so they're stored rather than deflated.
export const buildZip = (sets: CardImageSets) => {
  const tree: Zippable = {};
  for (const [format, images] of Object.entries(sets) as [
    CardFormat,
    CardImage[],
  ][]) {
    tree[FORMAT_FOLDER[format]] = Object.fromEntries(
      images.map((image) => [image.name, image.bytes]),
    );
  }
  return zipSync(tree, { level: 0 });
};

// One card per page, at the card's own size: LinkedIn shows an uploaded
// PDF as a swipeable carousel.
export const buildCarouselPdf = (images: CardImage[]) => {
  const [first, ...rest] = images;
  const orientation = (image: CardImage) =>
    image.width > image.height ? 'landscape' : 'portrait';
  const pdf = new jsPDF({
    unit: 'px',
    format: [first.width, first.height],
    orientation: orientation(first),
    hotfixes: ['px_scaling'],
    compress: true,
  });

  pdf.addImage(first.bytes, 'JPEG', 0, 0, first.width, first.height);
  rest.forEach((image) => {
    pdf.addPage([image.width, image.height], orientation(image));
    pdf.addImage(image.bytes, 'JPEG', 0, 0, image.width, image.height);
  });

  return pdf.output('blob');
};

export const toFiles = (images: CardImage[]) =>
  images.map(
    (image) =>
      new File([image.bytes as BlobPart], image.name, { type: IMAGE_TYPE }),
  );
