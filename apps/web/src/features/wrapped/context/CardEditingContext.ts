import { createContext, useContext } from 'react';

export interface CardEditor {
  editText: (field: string, text: string) => void;
  pickMonth: () => void;
  editLinks: () => void;
  hasPhoto: boolean;
  uploadPhoto: (file: File) => void;
  removePhoto: () => void;
}

// Set while a card is open in the spotlight, where its text is editable;
// null in the gallery, where cards only display their text.
export const CardEditingContext = createContext<CardEditor | null>(null);

export const useCardEditor = () => useContext(CardEditingContext);
