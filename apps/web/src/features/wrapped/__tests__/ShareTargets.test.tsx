import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ShareTargets from '../components/ShareTargets';
import { COMPOSER_URL } from '../utils/shareLinks';

const saves = vi.hoisted(() => ({ savePdf: vi.fn(), saveImages: vi.fn() }));
vi.mock('../utils/saveFiles', () => ({ ...saves, saveZip: vi.fn() }));

const images = [
  { name: '01-a.jpg', bytes: new Uint8Array([1]), width: 1080, height: 1920 },
];

describe('ShareTargets', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('saves the PDF and opens LinkedIn for the carousel', async () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    render(<ShareTargets images={images} />);

    await userEvent.click(
      screen.getByRole('button', { name: 'LinkedIn carousel (PDF)' }),
    );

    expect(saves.savePdf).toHaveBeenCalledWith(images);
    expect(open).toHaveBeenCalledWith(
      COMPOSER_URL.linkedin,
      '_blank',
      'noopener,noreferrer',
    );
  });

  it('saves the images and opens WhatsApp', async () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    render(<ShareTargets images={images} />);

    await userEvent.click(screen.getByRole('button', { name: 'WhatsApp' }));

    expect(saves.saveImages).toHaveBeenCalledWith(images);
    expect(open).toHaveBeenCalledWith(
      COMPOSER_URL.whatsapp,
      '_blank',
      'noopener,noreferrer',
    );
  });

  it('offers the share sheet with the image files where supported', async () => {
    const share = vi.fn(async () => undefined);
    vi.stubGlobal('navigator', { ...navigator, canShare: () => true, share });
    render(<ShareTargets images={images} />);

    await userEvent.click(
      screen.getByRole('button', { name: 'Share to an app' }),
    );

    expect(share).toHaveBeenCalledWith(
      expect.objectContaining({ files: [expect.any(File)] }),
    );
  });

  it('hides the share sheet where files cannot be shared', () => {
    render(<ShareTargets images={images} />);

    expect(
      screen.queryByRole('button', { name: 'Share to an app' }),
    ).not.toBeInTheDocument();
  });
});
