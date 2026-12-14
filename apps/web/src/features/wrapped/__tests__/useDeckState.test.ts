import { describe, it, expect, beforeEach } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { DECK_STORAGE_KEY, useDeckState } from '../hooks/useDeckState';

const DEFAULT_IDS = ['a', 'b', 'c'];
const STORAGE_KEY = `cl_${DECK_STORAGE_KEY}`;

const storedDeck = () =>
  JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');

const renderDeck = () => renderHook(() => useDeckState(DEFAULT_IDS));

beforeEach(() => {
  localStorage.clear();
});

describe('useDeckState', () => {
  it('starts with every card, in default order, enabled', () => {
    const { result } = renderDeck();

    expect(result.current.cardIds).toEqual(DEFAULT_IDS);
    expect(result.current.disabledIds).toEqual([]);
  });

  it('restores a stored deck', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ order: ['c', 'b', 'a'], disabled: ['b'] }),
    );
    const { result } = renderDeck();

    expect(result.current.cardIds).toEqual(['c', 'b', 'a']);
    expect(result.current.disabledIds).toEqual(['b']);
  });

  it('ignores a corrupted stored value', () => {
    localStorage.setItem(STORAGE_KEY, '{not json');
    const { result } = renderDeck();

    expect(result.current.cardIds).toEqual(DEFAULT_IDS);
  });

  it('swaps two cards and persists the result', () => {
    const { result } = renderDeck();

    act(() => result.current.swapCards('a', 'c'));

    expect(result.current.cardIds).toEqual(['c', 'b', 'a']);
    expect(storedDeck()).toEqual({
      order: ['c', 'b', 'a'],
      disabled: [],
      authorName: null,
      hidesName: false,
    });
  });

  it('disables a card without removing it, once', () => {
    const { result } = renderDeck();

    act(() => result.current.disableCard('b'));
    act(() => result.current.disableCard('b'));

    expect(result.current.cardIds).toEqual(DEFAULT_IDS);
    expect(result.current.disabledIds).toEqual(['b']);
    expect(storedDeck().disabled).toEqual(['b']);
  });

  it('enables a disabled card again', () => {
    const { result } = renderDeck();

    act(() => result.current.disableCard('b'));
    act(() => result.current.enableCard('b'));

    expect(result.current.disabledIds).toEqual([]);
  });

  it('keeps order and disabled cards independent', () => {
    const { result } = renderDeck();

    act(() => result.current.disableCard('a'));
    act(() => result.current.swapCards('a', 'c'));

    expect(storedDeck()).toEqual({
      order: ['c', 'b', 'a'],
      disabled: ['a'],
      authorName: null,
      hidesName: false,
    });
  });

  it('saves a normalized author name', () => {
    const { result } = renderDeck();

    act(() => result.current.setAuthorName('  Ada  Lovelace '));

    expect(result.current.authorName).toBe('Ada Lovelace');
    expect(storedDeck().authorName).toBe('Ada Lovelace');
  });

  it('hides the name, and a new name shows it again', () => {
    const { result } = renderDeck();
    act(() => result.current.setAuthorName('Ada'));

    act(() => result.current.hideAuthorName());

    expect(result.current.authorName).toBeNull();
    expect(result.current.hidesName).toBe(true);
    expect(storedDeck().hidesName).toBe(true);

    act(() => result.current.setAuthorName('Ada'));

    expect(result.current.hidesName).toBe(false);
  });

  it('resets order, disabled cards and the name', () => {
    const { result } = renderDeck();

    act(() => result.current.setAuthorName('Ada'));

    act(() => result.current.swapCards('a', 'c'));
    act(() => result.current.disableCard('b'));
    act(() => result.current.resetDeck());

    expect(result.current.cardIds).toEqual(DEFAULT_IDS);
    expect(result.current.disabledIds).toEqual([]);
    expect(result.current.authorName).toBeNull();
    expect(storedDeck()).toEqual({
      order: DEFAULT_IDS,
      disabled: [],
      authorName: null,
      hidesName: false,
    });
  });
});
