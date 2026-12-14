import { useRef } from 'react';
import {
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';

// A small drag threshold keeps plain clicks free for opening the card.
const DRAG_ACTIVATION_DISTANCE = 8;

// Space picks a card up; Enter is left free to open it.
const KEYBOARD_CODES = {
  start: ['Space'],
  cancel: ['Escape'],
  end: ['Space', 'Enter'],
};

export const useCardDragAndDrop = (
  onSwap: (firstId: string, secondId: string) => void,
) => {
  // Dropping a card back on itself also fires a click; this swallows it.
  const isDragActiveRef = useRef(false);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: DRAG_ACTIVATION_DISTANCE },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
      keyboardCodes: KEYBOARD_CODES,
    }),
  );

  const finishDrag = () => {
    setTimeout(() => {
      isDragActiveRef.current = false;
    });
  };

  const dndHandlers = {
    onDragStart: () => {
      isDragActiveRef.current = true;
    },
    onDragEnd: ({ active, over }: DragEndEvent) => {
      if (over && active.id !== over.id) {
        onSwap(String(active.id), String(over.id));
      }
      finishDrag();
    },
    onDragCancel: finishDrag,
  };

  const isDragActive = () => isDragActiveRef.current;

  return { sensors, dndHandlers, isDragActive };
};
