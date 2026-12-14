import { describe, it, expect } from 'vitest';
import {
  defaultDeckState,
  normalizeAuthorName,
  orderCards,
  sanitizeDeckState,
  swapCardIds,
} from '../utils/deckState';

const KNOWN = ['a', 'b', 'c'];

describe('defaultDeckState', () => {
  it('keeps the given order with nothing disabled', () => {
    expect(defaultDeckState(KNOWN)).toEqual({
      order: KNOWN,
      disabled: [],
      authorName: null,
      hidesName: false,
    });
  });
});

describe('sanitizeDeckState', () => {
  it('keeps a valid stored deck', () => {
    expect(
      sanitizeDeckState({ order: ['c', 'a', 'b'], disabled: ['a'] }, KNOWN),
    ).toEqual({
      order: ['c', 'a', 'b'],
      disabled: ['a'],
      authorName: null,
      hidesName: false,
    });
  });

  it('drops unknown, duplicate and non-string ids', () => {
    expect(
      sanitizeDeckState(
        { order: ['b', 'zzz', 'b', 4, 'a', 'c'], disabled: ['zzz', 'c', 'c'] },
        KNOWN,
      ),
    ).toEqual({
      order: ['b', 'a', 'c'],
      disabled: ['c'],
      authorName: null,
      hidesName: false,
    });
  });

  it('appends cards the stored order does not mention', () => {
    expect(
      sanitizeDeckState({ order: ['c'], disabled: [] }, KNOWN).order,
    ).toEqual(['c', 'a', 'b']);
  });

  it('treats a missing or malformed field as empty', () => {
    expect(sanitizeDeckState({ order: 'c,a' }, KNOWN)).toEqual({
      order: KNOWN,
      disabled: [],
      authorName: null,
      hidesName: false,
    });
  });

  it.each([null, 'a,b', ['a', 'b'], 42])(
    'falls back to the default deck for %s',
    (stored) => {
      expect(sanitizeDeckState(stored, KNOWN)).toEqual(defaultDeckState(KNOWN));
    },
  );
});

describe('sanitizeDeckState author name', () => {
  it('keeps a stored name, normalized', () => {
    expect(
      sanitizeDeckState({ authorName: '  Ada   Lovelace ' }, KNOWN).authorName,
    ).toBe('Ada Lovelace');
  });

  it('keeps the choice to hide the name, and only a real true', () => {
    expect(sanitizeDeckState({ hidesName: true }, KNOWN).hidesName).toBe(true);
    expect(sanitizeDeckState({ hidesName: 'yes' }, KNOWN).hidesName).toBe(
      false,
    );
  });

  it.each([42, '', '   ', null])('drops an invalid name (%s)', (authorName) => {
    expect(sanitizeDeckState({ authorName }, KNOWN).authorName).toBeNull();
  });
});

describe('normalizeAuthorName', () => {
  it('trims and collapses whitespace', () => {
    expect(normalizeAuthorName('  Ada \n  Lovelace  ')).toBe('Ada Lovelace');
  });

  it('caps the length at 40 characters', () => {
    expect(normalizeAuthorName('x'.repeat(60))).toHaveLength(40);
  });

  it.each(['', '   ', undefined, 7])('returns null for %s', (value) => {
    expect(normalizeAuthorName(value)).toBeNull();
  });
});

describe('orderCards', () => {
  const cards = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];

  it('returns cards in id order', () => {
    expect(orderCards(cards, ['c', 'a', 'b'])).toEqual([
      { id: 'c' },
      { id: 'a' },
      { id: 'b' },
    ]);
  });

  it('ignores ids with no matching card', () => {
    expect(orderCards(cards, ['x', 'b'])).toEqual([{ id: 'b' }]);
  });
});

describe('swapCardIds', () => {
  it('swaps two cards and leaves the rest in place', () => {
    expect(swapCardIds(['a', 'b', 'c', 'd'], 'a', 'c')).toEqual([
      'c',
      'b',
      'a',
      'd',
    ]);
  });

  it('does not mutate the input', () => {
    const ids = ['a', 'b'];
    swapCardIds(ids, 'a', 'b');
    expect(ids).toEqual(['a', 'b']);
  });

  it.each([
    ['a', 'missing'],
    ['a', 'a'],
  ])('returns the same order for %s / %s', (first, second) => {
    const ids = ['a', 'b'];
    expect(swapCardIds(ids, first, second)).toBe(ids);
  });
});
