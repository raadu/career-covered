import { useEffect, useRef } from 'react';
import clsx from 'clsx';
import {
  CardEditingContext,
  type CardEditor,
} from '../context/CardEditingContext';
import type { CardFormat, WrappedCardData, WrappedDeck } from '../types';
import { useDialogDismiss } from '../hooks/useDialogDismiss';
import FormatToggle from './FormatToggle';
import ScaledCard from './ScaledCard';
import WrappedCard from './WrappedCard';

interface CardSpotlightProps {
  card: WrappedCardData;
  deck: WrappedDeck;
  format: CardFormat;
  position: number;
  total: number;
  isDisabled: boolean;
  onFormatChange: (format: CardFormat) => void;
  editor: CardEditor;
  onClose: () => void;
}

// One card, centred over a deeply blurred page. Clicking anywhere outside
// the card (or pressing Escape) closes it.
const CardSpotlight = ({
  card,
  deck,
  format,
  position,
  total,
  isDisabled,
  onFormatChange,
  editor,
  onClose,
}: CardSpotlightProps) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  useDialogDismiss(onClose);

  useEffect(() => {
    dialogRef.current?.focus();
  }, []);

  return (
    <div className="spotlight-backdrop" onClick={onClose}>
      <div
        ref={dialogRef}
        className={clsx(
          'spotlight',
          `is-${format}`,
          isDisabled && 'is-disabled',
        )}
        role="dialog"
        aria-modal="true"
        aria-label={`${card.kicker} card`}
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="spotlight-toolbar">
          <FormatToggle value={format} onChange={onFormatChange} />
        </div>
        <ScaledCard format={format}>
          <CardEditingContext.Provider value={editor}>
            <WrappedCard
              card={card}
              deck={deck}
              format={format}
              position={position}
              total={total}
            />
          </CardEditingContext.Provider>
        </ScaledCard>
      </div>
    </div>
  );
};

export default CardSpotlight;
