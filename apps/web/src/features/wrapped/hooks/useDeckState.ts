import { useLocalStorageState } from 'hooks/useLocalStorageState';
import {
  defaultDeckState,
  normalizeAuthorName,
  sanitizeDeckState,
  swapCardIds,
  type DeckState,
} from '../utils/deckState';

// One deck for both formats: stories and slides share order, disabled cards
// and the author's name.
export const DECK_STORAGE_KEY = 'wrapped_deck';

export const useDeckState = (knownIds: string[]) => {
  const [storedDeck, setStoredDeck] = useLocalStorageState<unknown>(
    DECK_STORAGE_KEY,
    defaultDeckState(knownIds),
  );
  const deck = sanitizeDeckState(storedDeck, knownIds);

  const update = (changes: Partial<DeckState>) =>
    setStoredDeck({ ...deck, ...changes });

  const swapCards = (firstId: string, secondId: string) =>
    update({ order: swapCardIds(deck.order, firstId, secondId) });

  const disableCard = (id: string) =>
    update({ disabled: [...new Set([...deck.disabled, id])] });

  const enableCard = (id: string) =>
    update({ disabled: deck.disabled.filter((cardId) => cardId !== id) });

  const setAuthorName = (name: string) =>
    update({ authorName: normalizeAuthorName(name), hidesName: false });

  const hideAuthorName = () => update({ authorName: null, hidesName: true });

  const resetDeck = () => setStoredDeck(defaultDeckState(knownIds));

  return {
    cardIds: deck.order,
    disabledIds: deck.disabled,
    authorName: deck.authorName,
    hidesName: deck.hidesName,
    swapCards,
    disableCard,
    enableCard,
    setAuthorName,
    hideAuthorName,
    resetDeck,
  };
};
