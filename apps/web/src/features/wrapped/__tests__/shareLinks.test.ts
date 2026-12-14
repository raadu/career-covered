import { describe, it, expect, vi, afterEach } from 'vitest';
import { COMPOSER_URL, canShareFiles, openComposer } from '../utils/shareLinks';

describe('COMPOSER_URL', () => {
  it('prefills a LinkedIn post with the message and link', () => {
    const url = new URL(COMPOSER_URL.linkedin);

    expect(url.origin).toBe('https://www.linkedin.com');
    expect(url.searchParams.get('shareActive')).toBe('true');
    expect(url.searchParams.get('text')).toContain(
      'https://www.careercovered.com/wrapped',
    );
  });

  it('shares the link on Facebook and WhatsApp', () => {
    expect(new URL(COMPOSER_URL.facebook).searchParams.get('u')).toBe(
      'https://www.careercovered.com/wrapped',
    );
    expect(new URL(COMPOSER_URL.whatsapp).searchParams.get('text')).toMatch(
      /Make your own: https:\/\/www\.careercovered\.com\/wrapped$/,
    );
  });
});

describe('canShareFiles', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('is false where the browser cannot share files', () => {
    vi.stubGlobal('navigator', {});
    expect(canShareFiles([])).toBe(false);
  });

  it('asks the browser when it can', () => {
    const canShare = vi.fn(() => true);
    vi.stubGlobal('navigator', { canShare });
    const files = [new File(['x'], 'a.jpg')];

    expect(canShareFiles(files)).toBe(true);
    expect(canShare).toHaveBeenCalledWith({ files });
  });
});

describe('openComposer', () => {
  it('opens the composer in a new tab without an opener', () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null);

    openComposer('whatsapp');

    expect(open).toHaveBeenCalledWith(
      COMPOSER_URL.whatsapp,
      '_blank',
      'noopener,noreferrer',
    );
    open.mockRestore();
  });
});
