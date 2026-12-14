import type { KeyboardEvent, ReactNode } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import clsx from 'clsx';
import type { CardFormat } from '../types';
import CardToggleButton from './CardToggleButton';
import ScaledCard from './ScaledCard';

interface SortableCardProps {
  id: string;
  label: string;
  format: CardFormat;
  isDisabled: boolean;
  onToggle: () => void;
  onOpen: () => void;
  children: ReactNode;
}

// The toggle button sits beside the drag handle, not inside it, so clicking
// or pressing Enter on it never starts a drag. On the card itself, Space
// picks it up to drag and Enter opens it.
const SortableCard = ({
  id,
  label,
  format,
  isDisabled,
  onToggle,
  onOpen,
  children,
}: SortableCardProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id,
    // dnd-kit defaults to role="button", which would hide the card's own
    // content from assistive tech.
    attributes: { role: 'listitem', roleDescription: 'draggable card' },
  });

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    listeners?.onKeyDown?.(event);
    if (event.key === 'Enter' && !isDragging) onOpen();
  };

  return (
    <div
      ref={setNodeRef}
      className={clsx(
        'sortable-card',
        isDragging && 'is-dragging',
        isDisabled && 'is-disabled',
      )}
      style={{ transform: CSS.Translate.toString(transform), transition }}
    >
      <div
        className="drag-handle"
        {...attributes}
        {...listeners}
        onKeyDown={handleKeyDown}
        onClick={onOpen}
      >
        <ScaledCard format={format}>{children}</ScaledCard>
      </div>
      <CardToggleButton
        cardLabel={label}
        isDisabled={isDisabled}
        onClick={onToggle}
      />
    </div>
  );
};

export default SortableCard;
