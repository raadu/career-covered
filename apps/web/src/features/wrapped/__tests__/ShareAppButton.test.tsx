import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ShareAppButton from '../components/ShareAppButton';

const images = [
  { name: '01-a.jpg', bytes: new Uint8Array([1]), width: 1080, height: 1920 },
];

describe('ShareAppButton', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shares the image files through the share sheet', async () => {
    const share = vi.fn(async () => undefined);
    vi.stubGlobal('navigator', { ...navigator, canShare: () => true, share });
    render(<ShareAppButton images={images} />);

    await userEvent.click(
      screen.getByRole('button', { name: 'Share to an app' }),
    );

    expect(share).toHaveBeenCalledWith(
      expect.objectContaining({ files: [expect.any(File)] }),
    );
  });

  it('is hidden where files cannot be shared', () => {
    const { container } = render(<ShareAppButton images={images} />);

    expect(container).toBeEmptyDOMElement();
  });
});
