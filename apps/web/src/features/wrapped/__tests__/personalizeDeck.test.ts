import { describe, it, expect } from 'vitest';
import { sampleDeck } from '../data/sampleDeck';
import { personalizeDeck } from '../utils/personalizeDeck';

const contactCard = (deck: typeof sampleDeck) =>
  deck.cards.find((card) => card.type === 'contact');

describe('personalizeDeck', () => {
  it('returns the deck untouched when there is no name yet', () => {
    expect(personalizeDeck(sampleDeck, null)).toBe(sampleDeck);
  });

  it('puts the name in the footer of every card and on the contact card', () => {
    const deck = personalizeDeck(sampleDeck, 'Ada Lovelace');

    expect(deck.author).toBe('Ada Lovelace');
    expect(contactCard(deck)).toMatchObject({ name: 'Ada Lovelace' });
  });

  it('blanks every name when the user hides it', () => {
    const deck = personalizeDeck(sampleDeck, 'Ada Lovelace', true);

    expect(deck.author).toBe('');
    expect(contactCard(deck)).toMatchObject({ name: '' });
  });

  it('leaves the other cards and the original deck unchanged', () => {
    const deck = personalizeDeck(sampleDeck, 'Ada Lovelace');

    expect(deck.cards[0]).toBe(sampleDeck.cards[0]);
    expect(sampleDeck.author).toBe('Raiyad Raad');
    expect(contactCard(sampleDeck)).toMatchObject({ name: 'Raiyad Raad' });
  });
});
