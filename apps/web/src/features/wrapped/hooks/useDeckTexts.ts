import { useEffect } from 'react';
import { useLocalStorageState } from 'hooks/useLocalStorageState';
import {
  getLocalStorageItem,
  setLocalStorageItem,
} from 'utils/localStorageUtils';
import {
  sanitizeDeckTexts,
  withCardTexts,
  withDeckText,
  type DeckTextField,
  type DeckTexts,
  type TextFields,
} from '../utils/cardTexts';

export const TEXTS_STORAGE_KEY = 'wrapped_texts';

// Storage always holds the full set of texts: the defaults are written on
// first visit, and each edit replaces its own field.
export const useDeckTexts = (defaults: DeckTexts) => {
  const [storedTexts, setStoredTexts] = useLocalStorageState<unknown>(
    TEXTS_STORAGE_KEY,
    defaults,
  );
  const texts = sanitizeDeckTexts(storedTexts, defaults);
  const serialized = JSON.stringify(texts);

  useEffect(() => {
    if (getLocalStorageItem(TEXTS_STORAGE_KEY) !== serialized) {
      setLocalStorageItem(TEXTS_STORAGE_KEY, serialized);
    }
  }, [serialized]);

  const editDeckText = (field: DeckTextField, text: string) =>
    setStoredTexts(withDeckText(texts, field, text));

  const editCardTexts = (cardId: string, changes: TextFields) =>
    setStoredTexts(withCardTexts(texts, cardId, changes));

  const resetTexts = () => setStoredTexts(defaults);

  return { texts, editDeckText, editCardTexts, resetTexts };
};
