import { useState } from 'react';
import { MONTH_NAMES } from '../constants';
import type { CardEditor } from '../context/CardEditingContext';
import {
  AUTHOR_FIELD,
  isDeckTextField,
  linkUrlKey,
  type DeckTextField,
  type TextFields,
} from '../utils/cardTexts';
import { normalizeAuthorName } from '../utils/deckState';

export type EditorTool = 'month' | 'links';

interface OpenCardEditorOptions {
  openCardId: string | null;
  setAuthorName: (name: string) => void;
  editDeckText: (field: DeckTextField, text: string) => void;
  editCardTexts: (cardId: string, changes: TextFields) => void;
  pickMonth: (cardId: string, month: number) => void;
  photo: Pick<CardEditor, 'hasPhoto' | 'uploadPhoto' | 'removePhoto'>;
}

// Routes every edit made on the open card to where it is stored, and tracks
// which popup tool (month picker, links) is open over it.
export const useOpenCardEditor = ({
  openCardId,
  setAuthorName,
  editDeckText,
  editCardTexts,
  pickMonth,
  photo,
}: OpenCardEditorOptions) => {
  const [tool, setTool] = useState<EditorTool | null>(null);

  // An emptied name is ignored rather than saved, so the user isn't asked
  // for it again; the field shows the previous name once it loses focus.
  const editText = (field: string, text: string) => {
    if (field === AUTHOR_FIELD) {
      if (normalizeAuthorName(text)) setAuthorName(text);
    } else if (isDeckTextField(field)) {
      editDeckText(field, text);
    } else if (openCardId) {
      editCardTexts(openCardId, { [field]: text });
    }
  };

  const editor: CardEditor = {
    editText,
    pickMonth: () => setTool('month'),
    editLinks: () => setTool('links'),
    ...photo,
  };

  const closeTool = () => setTool(null);

  const chooseMonth = (month: number) => {
    if (openCardId) {
      pickMonth(openCardId, month);
      editCardTexts(openCardId, { hero: MONTH_NAMES[month] });
    }
    closeTool();
  };

  const saveLinks = (urls: string[]) => {
    if (openCardId) {
      editCardTexts(
        openCardId,
        Object.fromEntries(urls.map((url, index) => [linkUrlKey(index), url])),
      );
    }
    closeTool();
  };

  return { editor, tool, closeTool, chooseMonth, saveLinks };
};
