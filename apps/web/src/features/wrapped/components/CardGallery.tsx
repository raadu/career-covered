import { DndContext, closestCenter } from '@dnd-kit/core';
import { SortableContext, rectSwappingStrategy } from '@dnd-kit/sortable';
import type { CardFormat, WrappedCardData, WrappedDeck } from '../types';
import { useCardDragAndDrop } from '../hooks/useCardDragAndDrop';
import { useColumnWidth } from '../hooks/useColumnWidth';
import PromoSlot from './PromoSlot';
import SortableCard from './SortableCard';
import WrappedCard from './WrappedCard';

interface CardGalleryProps {
  deck: WrappedDeck;
  cards: WrappedCardData[];
  format: CardFormat;
  disabledIds: string[];
  onSwap: (firstId: string, secondId: string) => void;
  onRemoveRequest: (card: WrappedCardData) => void;
  onRestore: (id: string) => void;
  onOpen: (id: string) => void;
}

const CardGallery = ({
  deck,
  cards,
  format,
  disabledIds,
  onSwap,
  onRemoveRequest,
  onRestore,
  onOpen,
}: CardGalleryProps) => {
  const { sensors, dndHandlers, isDragActive } = useCardDragAndDrop(onSwap);
  const { ref: gridRef, width: columnWidth } = useColumnWidth<HTMLDivElement>();

  const openUnlessDragging = (id: string) => {
    if (!isDragActive()) onOpen(id);
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      {...dndHandlers}
    >
      <SortableContext
        items={cards.map((card) => card.id)}
        strategy={rectSwappingStrategy}
      >
        <div
          ref={gridRef}
          className={`wrapped-gallery is-${format}`}
          role="list"
        >
          {cards.map((card, index) => {
            const isDisabled = disabledIds.includes(card.id);
            return (
              <SortableCard
                key={card.id}
                id={card.id}
                label={card.kicker}
                format={format}
                isDisabled={isDisabled}
                onToggle={() =>
                  isDisabled ? onRestore(card.id) : onRemoveRequest(card)
                }
                onOpen={() => openUnlessDragging(card.id)}
              >
                <WrappedCard
                  card={card}
                  deck={deck}
                  format={format}
                  position={index + 1}
                  total={cards.length}
                />
              </SortableCard>
            );
          })}
          <PromoSlot deck={deck} format={format} columnWidth={columnWidth} />
        </div>
      </SortableContext>
    </DndContext>
  );
};

export default CardGallery;
