import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import ExportStage from '../components/ExportStage';
import { sampleDeck } from '../data/sampleDeck';

describe('ExportStage', () => {
  it('renders the given cards then the promo card, in both formats', () => {
    const cards = sampleDeck.cards.slice(0, 2);
    const { container } = render(
      <ExportStage ref={null} deck={sampleDeck} cards={cards} />,
    );

    for (const format of ['story', 'slide']) {
      const set = container.querySelectorAll(
        `[data-format="${format}"] > .card`,
      );
      expect(set).toHaveLength(3);
      expect(set[2]).toHaveClass('promo', format);
      expect(set[1].querySelector('.index')).toHaveTextContent('02 / 02');
    }
  });

  it('is hidden from assistive tech and keyboard focus', () => {
    const { container } = render(
      <ExportStage ref={null} deck={sampleDeck} cards={[]} />,
    );
    const stage = container.firstElementChild;

    expect(stage).toHaveAttribute('aria-hidden', 'true');
    expect(stage).toHaveAttribute('inert');
  });
});
