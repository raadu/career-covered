import type { EditorTool } from '../hooks/useOpenCardEditor';
import type { WrappedCardData } from '../types';
import { peakMonth } from '../utils/monthPicks';
import LinksDialog from './LinksDialog';
import MonthPickerDialog from './MonthPickerDialog';

interface CardToolDialogProps {
  tool: EditorTool;
  card: WrappedCardData;
  onPickMonth: (month: number) => void;
  onSaveLinks: (urls: string[]) => void;
  onDismiss: () => void;
}

// The popup a tool opens over the card, if this card has that tool.
const CardToolDialog = ({
  tool,
  card,
  onPickMonth,
  onSaveLinks,
  onDismiss,
}: CardToolDialogProps) => {
  if (tool === 'month' && card.type === 'stat' && card.body.kind === 'chart') {
    return (
      <MonthPickerDialog
        selected={peakMonth(card.body.months)}
        onPick={onPickMonth}
        onDismiss={onDismiss}
      />
    );
  }
  if (tool === 'links' && card.type === 'contact') {
    return (
      <LinksDialog
        links={card.links}
        onSave={onSaveLinks}
        onDismiss={onDismiss}
      />
    );
  }
  return null;
};

export default CardToolDialog;
