import { describe, it, expect, beforeEach } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { sampleDeck } from '../data/sampleDeck';
import { useDeckTexts } from '../hooks/useDeckTexts';
import { defaultDeckTexts } from '../utils/cardTexts';

const STORAGE_KEY = 'cl_wrapped_texts';
const defaults = defaultDeckTexts(sampleDeck);

const stored = () => JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');

describe('useDeckTexts', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('stores the full default texts on first use', () => {
    const { result } = renderHook(() => useDeckTexts(defaults));

    expect(result.current.texts).toEqual(defaults);
    expect(stored()).toEqual(defaults);
  });

  it('fills in fields missing from older stored texts', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ deck: { title: 'Mine' } }),
    );
    renderHook(() => useDeckTexts(defaults));

    expect(stored()).toEqual({
      ...defaults,
      deck: { ...defaults.deck, title: 'Mine' },
    });
  });

  it('replaces the stored text on each edit', () => {
    const { result } = renderHook(() => useDeckTexts(defaults));

    act(() => result.current.editCardTexts('jobs-applied', { hero: '2,000' }));
    act(() => result.current.editDeckText('year', '2027'));

    expect(result.current.texts.cards['jobs-applied'].hero).toBe('2,000');
    expect(stored().cards['jobs-applied'].hero).toBe('2,000');
    expect(stored().deck.year).toBe('2027');
  });

  it('keeps edits across a reload', () => {
    const first = renderHook(() => useDeckTexts(defaults));
    act(() => first.result.current.editCardTexts('contact', { tagline: 'Hi' }));
    first.unmount();

    const { result } = renderHook(() => useDeckTexts(defaults));

    expect(result.current.texts.cards.contact.tagline).toBe('Hi');
  });

  it('goes back to the defaults on reset', () => {
    const { result } = renderHook(() => useDeckTexts(defaults));
    act(() => result.current.editDeckText('title', 'Mine'));

    act(() => result.current.resetTexts());

    expect(result.current.texts).toEqual(defaults);
    expect(stored()).toEqual(defaults);
  });
});
