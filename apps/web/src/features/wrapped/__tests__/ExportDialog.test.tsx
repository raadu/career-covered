import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ExportDialog from '../components/ExportDialog';
import { CONSENT_TEXT } from '../constants';
import type { CardImage } from '../utils/exportFiles';

const saveZip = vi.hoisted(() => vi.fn());
vi.mock('../utils/saveFiles', () => ({
  saveZip,
  savePdf: vi.fn(),
  saveImages: vi.fn(),
}));

const image: CardImage = {
  name: '01-a.jpg',
  bytes: new Uint8Array([1]),
  width: 1080,
  height: 1920,
};

const renderDialog = (mode: 'share' | 'download') => {
  const capture = vi.fn(async () => ({ story: [image], slide: [image] }));
  const onDismiss = vi.fn();
  render(
    <ExportDialog
      mode={mode}
      format="story"
      progress={null}
      capture={capture}
      onDismiss={onDismiss}
    />,
  );
  return { capture, onDismiss };
};

const consent = () => screen.getByRole('checkbox', { name: CONSENT_TEXT });

describe('ExportDialog', () => {
  beforeEach(() => {
    saveZip.mockClear();
  });

  it('needs the consent ticked before downloading', async () => {
    const { capture, onDismiss } = renderDialog('download');
    const download = screen.getByRole('button', { name: 'Download zip' });
    expect(download).toBeDisabled();

    await userEvent.click(consent());
    await userEvent.click(download);

    expect(capture).toHaveBeenCalledWith(['story', 'slide']);
    expect(saveZip).toHaveBeenCalledWith({ story: [image], slide: [image] });
    expect(onDismiss).toHaveBeenCalled();
  });

  it('asks stories or slides, then shows where to share', async () => {
    const { capture } = renderDialog('share');
    const create = screen.getByRole('button', { name: 'Create my images' });
    expect(create).toBeDisabled();

    await userEvent.click(consent());
    await userEvent.click(screen.getByRole('button', { name: 'Slide' }));
    await userEvent.click(create);

    expect(capture).toHaveBeenCalledWith(['slide']);
    expect(
      await screen.findByRole('button', { name: 'LinkedIn carousel (PDF)' }),
    ).toBeInTheDocument();
    ['LinkedIn images', 'Facebook', 'WhatsApp', 'Instagram'].forEach((name) =>
      expect(screen.getByRole('button', { name })).toBeInTheDocument(),
    );
  });

  it('can only be closed while no images are being made', async () => {
    const onDismiss = vi.fn();
    render(
      <ExportDialog
        mode="download"
        format="story"
        progress={{ done: 1, total: 4 }}
        capture={vi.fn()}
        onDismiss={onDismiss}
      />,
    );

    expect(screen.getByText('Creating images… 1 / 4')).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(onDismiss).not.toHaveBeenCalled();
  });
});
