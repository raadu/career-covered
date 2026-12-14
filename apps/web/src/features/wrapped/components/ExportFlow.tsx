import { useRef } from 'react';
import { useCardExport } from '../hooks/useCardExport';
import type { CardFormat, WrappedCardData, WrappedDeck } from '../types';
import ExportDialog, { type ExportMode } from './ExportDialog';
import ExportStage from './ExportStage';

const PROMO_FILE_LABEL = 'Make your own';

interface ExportFlowProps {
  mode: ExportMode;
  format: CardFormat;
  deck: WrappedDeck;
  cards: WrappedCardData[];
  onClose: () => void;
}

const ExportFlow = ({
  mode,
  format,
  deck,
  cards,
  onClose,
}: ExportFlowProps) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const labels = [...cards.map((card) => card.kicker), PROMO_FILE_LABEL];
  const { progress, capture } = useCardExport(stageRef, labels);

  return (
    <>
      <ExportStage ref={stageRef} deck={deck} cards={cards} />
      <ExportDialog
        mode={mode}
        format={format}
        progress={progress}
        capture={capture}
        onDismiss={onClose}
      />
    </>
  );
};

export default ExportFlow;
