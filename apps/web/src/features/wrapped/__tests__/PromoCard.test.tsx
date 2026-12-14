import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import PromoCard from '../components/PromoCard';

const DECK = { title: 'Job Search Wrapped', year: '2026' };

describe('PromoCard', () => {
  it('invites the viewer to make their own, with link and QR code', () => {
    render(<PromoCard deck={DECK} format="story" />);

    const card = screen.getByRole('region', {
      name: 'Make your own wrapped card, story size',
    });
    expect(card).toHaveClass('card', 'story', 'promo');
    expect(screen.getByText('Try it here')).toBeInTheDocument();
    expect(screen.getByText('careercovered.com/wrapped')).toBeInTheDocument();
    expect(
      screen.getByRole('img', { name: 'QR code for Make your own wrapped' }),
    ).toBeInTheDocument();
  });

  it('has no footer and no watermark', () => {
    const { container } = render(<PromoCard deck={DECK} format="slide" />);

    expect(container.querySelector('.footer')).not.toBeInTheDocument();
    expect(container.querySelector('.watermark')).not.toBeInTheDocument();
  });

  it('puts the QR code beside the text on a slide', () => {
    const { container } = render(<PromoCard deck={DECK} format="slide" />);

    expect(container.querySelector('.promo-side .promo-qr')).not.toBeNull();
  });
});
