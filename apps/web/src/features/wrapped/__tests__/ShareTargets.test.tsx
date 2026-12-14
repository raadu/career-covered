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
    vi.restoreAllMocks();
    saves.savePdf.mockClear();
    saves.saveImages.mockClear();
  });

  it('saves the images without opening a tab, then opens the site on request', async () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    render(<ShareTargets images={images} />);

    await userEvent.click(screen.getByRole('button', { name: 'WhatsApp' }));

    expect(saves.saveImages).toHaveBeenCalledWith(images);
    expect(open).not.toHaveBeenCalled();
    expect(screen.getByRole('status')).toHaveTextContent(
      'Your 1 cards are downloading.',
    );

    await userEvent.click(
      screen.getByRole('button', { name: 'Open WhatsApp' }),
    );

    expect(open).toHaveBeenCalledWith(
      COMPOSER_URL.whatsapp,
      '_blank',
      'noopener,noreferrer',
    );
  });

  it('saves the carousel PDF for LinkedIn', async () => {
    vi.spyOn(window, 'open').mockReturnValue(null);
    render(<ShareTargets images={images} />);

    await userEvent.click(
      screen.getByRole('button', { name: 'LinkedIn carousel (PDF)' }),
    );

    expect(saves.savePdf).toHaveBeenCalledWith(images);
    expect(saves.saveImages).not.toHaveBeenCalled();
    expect(
      screen.getByRole('button', { name: 'Open LinkedIn' }),
    ).toBeInTheDocument();
  });

  it('goes back to every option', async () => {
    render(<ShareTargets images={images} />);
    await userEvent.click(screen.getByRole('button', { name: 'Facebook' }));

    await userEvent.click(
      screen.getByRole('button', { name: 'Other options' }),
    );

    expect(
      screen.getByRole('button', { name: 'Instagram' }),
    ).toBeInTheDocument();
  });
});
