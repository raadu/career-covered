import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import WrappedCard from '../components/WrappedCard';
import { openingArt } from '../data/art';
import type {
  CardFormat,
  ContactCardData,
  StatBody,
  StatCardData,
} from '../types';

const deck = { title: 'Job Search Wrapped', year: '2026', author: 'Ada' };

const statCard = (overrides: Partial<StatCardData> = {}): StatCardData => ({
  id: 'card',
  type: 'stat',
  accent: 'lime',
  shade: 'magenta',
  art: openingArt,
  kicker: 'Jobs applied',
  hero: '1,217',
  fitHero: false,
  heroLabel: 'applications sent this year',
  body: { kind: 'none' },
  ...overrides,
});

const contactCard: ContactCardData = {
  id: 'contact',
  type: 'contact',
  accent: 'lime',
  shade: 'magenta',
  art: openingArt,
  kicker: 'Want to change my 2027?',
  headline: "Let's make it",
  headlineEmphasis: 'offer #1',
  name: 'Ada Lovelace',
  tagline: 'Engines and ideas',
  photoSrc: 'photo.jpg',
  sticker: 'Open to work',
  footerLabel: 'Scan to connect',
  links: [
    {
      label: 'LinkedIn',
      url: 'linkedin.com/in/ada',
      highlighted: false,
    },
    { label: 'Website', url: 'ada.dev', highlighted: true },
  ],
};

const renderCard = (
  card: StatCardData | ContactCardData,
  format: CardFormat = 'story',
) =>
  render(
    <WrappedCard
      card={card}
      deck={deck}
      format={format}
      position={1}
      total={12}
    />,
  );

const statsBody: StatBody = {
  kind: 'stats',
  stats: [
    { label: 'Rejections', value: '253', dot: 'magenta' },
    { label: 'Ghosted', value: '964', dot: 'violet' },
  ],
};

describe('WrappedCard frame', () => {
  it('renders the top bar, author footer and card index', () => {
    renderCard(statCard());

    expect(screen.getByText('Job Search Wrapped')).toBeInTheDocument();
    expect(screen.getByText('2026')).toBeInTheDocument();
    expect(screen.getByText('Ada')).toBeInTheDocument();
    expect(screen.getByText('01 / 12')).toBeInTheDocument();
  });

  it('applies the format and theme to the card element', () => {
    renderCard(statCard({ accent: 'tangerine', shade: 'violet' }), 'slide');
    const card = screen.getByRole('region', {
      name: 'Jobs applied card, slide size',
    });

    expect(card).toHaveClass('card', 'slide');
    expect(card.style.getPropertyValue('--accent')).toBe('var(--tangerine)');
    expect(card.style.getPropertyValue('--shade')).toBe('var(--violet)');
  });

  it('draws the background art for the chosen format', () => {
    const { container } = renderCard(statCard(), 'slide');

    expect(container.querySelectorAll('.art > *')).toHaveLength(
      openingArt.slide.length,
    );
  });
});

describe('WrappedCard stat content', () => {
  it('renders kicker, hero and label', () => {
    renderCard(statCard());

    expect(screen.getByText('Jobs applied').closest('.kicker')).not.toBeNull();
    expect(screen.getByText('1,217').closest('.hero')).not.toBeNull();
    expect(
      screen.getByText('applications sent this year').closest('.hero-label'),
    ).not.toBeNull();
  });

  it('nests stats inside the content column on stories', () => {
    const { container } = renderCard(statCard({ body: statsBody }), 'story');

    expect(container.querySelector('.content > .stats')).not.toBeNull();
  });

  it('pins stats outside the content column on slides', () => {
    const { container } = renderCard(statCard({ body: statsBody }), 'slide');

    expect(container.querySelector('.content > .stats')).toBeNull();
    expect(container.querySelector('.card > .stats')).not.toBeNull();
  });

  it('renders dot stats with their values', () => {
    renderCard(statCard({ body: statsBody }));

    expect(screen.getByText('Rejections')).toBeInTheDocument();
    expect(screen.getByText('964').closest('.num')).not.toBeNull();
  });

  it('ranks list items from 02 and marks the content as a list', () => {
    const { container } = renderCard(
      statCard({ body: { kind: 'list', items: ['Legora', 'Cisco'] } }),
    );

    expect(container.querySelector('.content.has-list')).not.toBeNull();
    expect(
      [...container.querySelectorAll('.rank')].map((el) => el.textContent),
    ).toEqual(['02', '03']);
    expect(screen.getByText('Cisco')).toBeInTheDocument();
  });

  it('highlights the busiest month in a chart', () => {
    const { container } = renderCard(
      statCard({
        body: {
          kind: 'chart',
          months: [
            { label: 'S', count: 147 },
            { label: 'O', count: 197 },
          ],
        },
      }),
    );

    expect(container.querySelector('.b.on em')).toHaveTextContent('O');
  });

  it('keeps the line break in multi-line heroes and tightens their leading', () => {
    renderCard(statCard({ hero: 'Veo\nTechnologies', fitHero: true }));
    const hero = document.querySelector('.hero');

    expect(hero).toHaveClass('fit', 'multiline');
    expect(hero?.textContent).toBe('Veo\nTechnologies');
  });

  it('still renders an emptied hero label, so it can be filled again', () => {
    const { container } = renderCard(statCard({ heroLabel: '' }));

    expect(container.querySelector('.hero-label')).not.toBeNull();
  });

  it('renders the note with its emphasized line', () => {
    renderCard(
      statCard({
        heroLabel: undefined,
        note: { text: 'Still not demotivated.', emphasis: '2027, I am ready.' },
      }),
    );

    expect(screen.getByText('2027, I am ready.').closest('b')).not.toBeNull();
  });
});

describe('WrappedCard contact content', () => {
  it('uses the contact footer label instead of the author', () => {
    renderCard(contactCard);

    expect(screen.getByText('Scan to connect')).toBeInTheDocument();
    expect(screen.queryByText('Ada')).not.toBeInTheDocument();
  });

  it('renders headline, name, sticker and QR links', () => {
    renderCard(contactCard);

    expect(screen.getByText('offer #1').closest('em')).not.toBeNull();
    expect(screen.getByText('Ada Lovelace').closest('.role')).not.toBeNull();
    expect(screen.getByText('Open to work').closest('.sticker')).not.toBeNull();
    expect(
      screen.getByRole('img', { name: 'QR code for LinkedIn' }),
    ).toBeInTheDocument();
    expect(screen.getByText('ada.dev').closest('.link')).toHaveClass('alt');
  });

  it('keeps the photo in the content column on stories', () => {
    const { container } = renderCard(contactCard, 'story');

    expect(container.querySelector('.content > .photo-wrap')).not.toBeNull();
    expect(container.querySelector('.contact-side')).toBeNull();
  });

  it('moves photo and links to the side column on slides', () => {
    const { container } = renderCard(contactCard, 'slide');

    expect(
      container.querySelector('.contact-side > .photo-wrap'),
    ).not.toBeNull();
    expect(container.querySelector('.contact-side > .links')).not.toBeNull();
  });
});
