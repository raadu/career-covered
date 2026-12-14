import type { CardFormat, WrappedCardData, WrappedDeck } from '../types';
import { AUTHOR_FIELD } from '../utils/cardTexts';
import { formatCardIndex } from '../utils/cardUtils';
import CardFrame from './CardFrame';
import ContactCardContent from './ContactCardContent';
import StatCardContent from './StatCardContent';

interface WrappedCardProps {
  card: WrappedCardData;
  deck: Pick<WrappedDeck, 'title' | 'year' | 'author'>;
  format: CardFormat;
  position: number;
  total: number;
}

const WrappedCard = ({
  card,
  deck,
  format,
  position,
  total,
}: WrappedCardProps) => {
  const isContact = card.type === 'contact';

  return (
    <CardFrame
      format={format}
      label={`${card.kicker} card, ${format} size`}
      accent={card.accent}
      shade={card.shade}
      art={card.art}
      title={deck.title}
      year={deck.year}
      footerLabel={isContact ? card.footerLabel : deck.author}
      footerField={isContact ? 'footerLabel' : AUTHOR_FIELD}
      index={formatCardIndex(position, total)}
      variant={isContact ? 'contact' : undefined}
    >
      {isContact ? (
        <ContactCardContent card={card} format={format} />
      ) : (
        <StatCardContent card={card} format={format} />
      )}
    </CardFrame>
  );
};

export default WrappedCard;
