import { FaArrowDown, FaArrowRight } from 'react-icons/fa';
import { PROMO_LINK_TEXT, PROMO_QR_URL } from '../constants';
import { promoArt } from '../data/art';
import type { CardFormat, WrappedDeck } from '../types';
import CardFrame from './CardFrame';
import QrCode from './QrCode';

interface PromoCardProps {
  deck: Pick<WrappedDeck, 'title' | 'year'>;
  format: CardFormat;
}

// The closing card of every deck: invites whoever sees it to make their own.
const PromoCard = ({ deck, format }: PromoCardProps) => {
  const isStory = format === 'story';
  const scanTo = (
    <div className="promo-qr-wrap">
      <span className="promo-sticker">Free · No sign-up</span>
      <div className="promo-qr">
        <QrCode url={PROMO_QR_URL} label="Make your own wrapped" />
      </div>
      <span className="promo-url">{PROMO_LINK_TEXT}</span>
    </div>
  );

  return (
    <CardFrame
      format={format}
      label={`Make your own wrapped card, ${format} size`}
      accent="lime"
      shade="magenta"
      art={promoArt}
      title={deck.title}
      year={deck.year}
      variant="promo"
    >
      <div className="content promo-content">
        <p className="promo-headline">
          Want to make
          <br />
          <em>your own?</em>
        </p>
        <p className="promo-try">
          Try it here
          {isStory ? (
            <FaArrowDown aria-hidden="true" />
          ) : (
            <FaArrowRight aria-hidden="true" />
          )}
        </p>
        {isStory && scanTo}
      </div>
      {!isStory && <div className="promo-side">{scanTo}</div>}
    </CardFrame>
  );
};

export default PromoCard;
