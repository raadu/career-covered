import type { WrappedDeck } from '../types';
import { applyDeckTexts, type DeckTexts } from './cardTexts';
import { applyMonthPicks, type MonthPicks } from './monthPicks';
import { personalizeDeck } from './personalizeDeck';
import { applyPhoto } from './photo';

export interface DeckCustomizations {
  authorName: string | null;
  hidesName: boolean;
  texts: DeckTexts;
  picks: MonthPicks;
  photo: string | null;
}

// Layers everything the user saved over the sample deck.
export const buildDeck = (
  base: WrappedDeck,
  { authorName, hidesName, texts, picks, photo }: DeckCustomizations,
): WrappedDeck =>
  applyPhoto(
    applyMonthPicks(
      applyDeckTexts(personalizeDeck(base, authorName, hidesName), texts),
      picks,
    ),
    photo,
  );
