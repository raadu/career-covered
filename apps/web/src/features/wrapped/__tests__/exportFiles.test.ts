import { describe, it, expect, vi } from 'vitest';
import { unzipSync } from 'fflate';
import {
  buildCarouselPdf,
  buildZip,
  imageName,
  slugify,
  toFiles,
  type CardImage,
} from '../utils/exportFiles';

const pdf = vi.hoisted(() => ({
  addImage: vi.fn(),
  addPage: vi.fn(),
  output: vi.fn(() => new Blob(['%PDF'])),
  options: vi.fn(),
}));
vi.mock('jspdf', () => ({
  jsPDF: class {
    constructor(options: unknown) {
      pdf.options(options);
    }
    addImage = pdf.addImage;
    addPage = pdf.addPage;
    output = pdf.output;
  },
}));

const image = (name: string, width = 1080, height = 1920): CardImage => ({
  name,
  bytes: new Uint8Array([1, 2, 3]),
  width,
  height,
});

describe('slugify', () => {
  it('keeps letters and digits joined by dashes', () => {
    expect(slugify('  Jobs applied: 2026! ')).toBe('jobs-applied-2026');
  });

  it('drops accents and anything unsafe in a file name', () => {
    expect(slugify('Café ../<script>')).toBe('cafe-script');
  });

  it('falls back to "card" when nothing is left', () => {
    expect(slugify('🎉🎉')).toBe('card');
  });

  it('caps the length without a trailing dash', () => {
    const slug = slugify(`${'a'.repeat(39)} bbbb`);
    expect(slug).toBe('a'.repeat(39));
  });
});

describe('imageName', () => {
  it('numbers the file so it sorts in card order', () => {
    expect(imageName(3, 'Top countries')).toBe('03-top-countries.jpg');
  });
});

describe('buildZip', () => {
  it('puts stories and slides in their own folders', () => {
    const zip = unzipSync(
      buildZip({
        story: [image('01-a.jpg')],
        slide: [image('01-a.jpg', 1920, 1080)],
      }),
    );

    const files = Object.keys(zip).filter((path) => !path.endsWith('/'));
    expect(files.sort()).toEqual(['slides/01-a.jpg', 'stories/01-a.jpg']);
    expect([...zip['stories/01-a.jpg']]).toEqual([1, 2, 3]);
  });
});

describe('buildCarouselPdf', () => {
  it('makes one page per card at the card size', () => {
    buildCarouselPdf([image('a'), image('b'), image('c')]);

    expect(pdf.options).toHaveBeenCalledWith(
      expect.objectContaining({
        format: [1080, 1920],
        orientation: 'portrait',
      }),
    );
    expect(pdf.addPage).toHaveBeenCalledTimes(2);
    expect(pdf.addImage).toHaveBeenCalledTimes(3);
    expect(pdf.addImage).toHaveBeenCalledWith(
      expect.any(Uint8Array),
      'JPEG',
      0,
      0,
      1080,
      1920,
    );
  });

  it('uses landscape pages for slides', () => {
    buildCarouselPdf([image('a', 1920, 1080)]);

    expect(pdf.options).toHaveBeenLastCalledWith(
      expect.objectContaining({ orientation: 'landscape' }),
    );
  });
});

describe('toFiles', () => {
  it('turns images into named JPEG files', () => {
    const [file] = toFiles([image('01-a.jpg')]);

    expect(file.name).toBe('01-a.jpg');
    expect(file.type).toBe('image/jpeg');
  });
});
