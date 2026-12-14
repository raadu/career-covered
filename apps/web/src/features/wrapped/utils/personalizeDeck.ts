import type { WrappedDeck } from '../types';

const withName = (deck: WrappedDeck, name: string): WrappedDeck => ({
  ...deck,
  author: name,
  cards: deck.cards.map((card) =>
    card.type === 'contact' ? { ...card, name } : card,
  ),
});

// Puts the user's name everywhere a card shows one: the footer of every
// stat card and the contact card's name line. A hidden name is blanked out
// there, and blank names aren't rendered.
export const personalizeDeck = (
  deck: WrappedDeck,
  authorName: string | null,
  hidesName = false,
): WrappedDeck => {
  if (hidesName) return withName(deck, '');
  return authorName ? withName(deck, authorName) : deck;
};
