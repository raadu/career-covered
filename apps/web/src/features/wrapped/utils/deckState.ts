export const MAX_AUTHOR_NAME_LENGTH = 40;

export interface DeckState {
  order: string[];
  disabled: string[];
  // null until the user is asked for their name on first opening a card.
  authorName: string | null;
  // The user chose to keep their name off every card.
  hidesName: boolean;
}

export const defaultDeckState = (knownIds: string[]): DeckState => ({
  order: knownIds,
  disabled: [],
  authorName: null,
  hidesName: false,
});

export const normalizeAuthorName = (value: unknown): string | null => {
  if (typeof value !== 'string') return null;
  const name = value.trim().replace(/\s+/g, ' ');
  return name ? name.slice(0, MAX_AUTHOR_NAME_LENGTH) : null;
};

const knownStringIds = (value: unknown, known: Set<string>): string[] =>
  Array.isArray(value)
    ? [
        ...new Set(
          value.filter(
            (id): id is string => typeof id === 'string' && known.has(id),
          ),
        ),
      ]
    : [];

// Stored state comes from localStorage, so it is untrusted: keep only known
// ids, once each, and append any card the stored order doesn't mention yet.
export const sanitizeDeckState = (
  stored: unknown,
  knownIds: string[],
): DeckState => {
  if (typeof stored !== 'object' || stored === null) {
    return defaultDeckState(knownIds);
  }

  const known = new Set(knownIds);
  const { order, disabled, authorName, hidesName } = stored as Partial<
    Record<keyof DeckState, unknown>
  >;
  const storedOrder = knownStringIds(order, known);
  const missing = knownIds.filter((id) => !storedOrder.includes(id));

  return {
    order: [...storedOrder, ...missing],
    disabled: knownStringIds(disabled, known),
    authorName: normalizeAuthorName(authorName),
    hidesName: hidesName === true,
  };
};

export const orderCards = <T extends { id: string }>(
  cards: T[],
  ids: string[],
): T[] => {
  const cardsById = new Map(cards.map((card) => [card.id, card]));
  return ids.flatMap((id) => cardsById.get(id) ?? []);
};

export const swapCardIds = (
  ids: string[],
  firstId: string,
  secondId: string,
): string[] => {
  const first = ids.indexOf(firstId);
  const second = ids.indexOf(secondId);
  if (first === -1 || second === -1 || first === second) return ids;

  const swapped = [...ids];
  [swapped[first], swapped[second]] = [swapped[second], swapped[first]];
  return swapped;
};
