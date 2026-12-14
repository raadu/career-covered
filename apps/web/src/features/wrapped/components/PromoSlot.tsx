import type { CardFormat, WrappedDeck } from '../types';
import PromoCard from './PromoCard';
import ScaledCard from './ScaledCard';

interface PromoSlotProps {
  deck: Pick<WrappedDeck, 'title' | 'year'>;
  format: CardFormat;
  columnWidth: number | null;
}

// Always last, alone and centred on its own row; it can't be dragged,
// opened or removed.
const PromoSlot = ({ deck, format, columnWidth }: PromoSlotProps) => (
  <div
    className="promo-slot"
    role="listitem"
    style={columnWidth ? { width: columnWidth } : undefined}
  >
    <ScaledCard format={format}>
      <PromoCard deck={deck} format={format} />
    </ScaledCard>
  </div>
);

export default PromoSlot;
