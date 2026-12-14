import type { Ref } from 'react';
import type { CardFormat, WrappedCardData, WrappedDeck } from '../types';
import PromoCard from './PromoCard';
import WrappedCard from './WrappedCard';

const FORMATS: CardFormat[] = ['story', 'slide'];

interface ExportStageProps {
  ref: Ref<HTMLDivElement>;
  deck: WrappedDeck;
  cards: WrappedCardData[];
}

// The shared cards at full size, off screen but inside the page so the
// theme and fonts apply. Numbered among themselves, promo card last.
const ExportStage = ({ ref, deck, cards }: ExportStageProps) => (
  <div ref={ref} className="export-stage" aria-hidden="true" inert>
    {FORMATS.map((format) => (
      <div key={format} data-format={format} className="export-stage-set">
        {cards.map((card, index) => (
          <WrappedCard
            key={card.id}
            card={card}
            deck={deck}
            format={format}
            position={index + 1}
            total={cards.length}
          />
        ))}
        <PromoCard deck={deck} format={format} />
      </div>
    ))}
  </div>
);

export default ExportStage;
