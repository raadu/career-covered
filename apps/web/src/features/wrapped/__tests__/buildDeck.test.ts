import { describe, it, expect } from 'vitest';
import { sampleDeck } from '../data/sampleDeck';
import type { ContactCardData, StatCardData } from '../types';
import { buildDeck } from '../utils/buildDeck';
import { defaultDeckTexts, withDeckText } from '../utils/cardTexts';
import { peakMonth, randomMonthPick } from '../utils/monthPicks';
import { FAKE_JPEG } from './photoPipelineStub';

const defaults = defaultDeckTexts(sampleDeck);

describe('buildDeck', () => {
  it('is the sample deck when nothing is customized', () => {
    expect(
      buildDeck(sampleDeck, {
        authorName: null,
        hidesName: false,
        texts: defaults,
        picks: {},
        photo: null,
      }),
    ).toEqual(sampleDeck);
  });

  it('layers the name, texts, month pick and photo together', () => {
    const deck = buildDeck(sampleDeck, {
      authorName: 'Ada',
      hidesName: false,
      texts: withDeckText(defaults, 'title', 'My Hunt'),
      picks: { 'busiest-month': randomMonthPick(1) },
      photo: FAKE_JPEG,
    });
    const byId = <T>(id: string) =>
      deck.cards.find((card) => card.id === id) as T;
    const chart = byId<StatCardData>('busiest-month').body;
    const contact = byId<ContactCardData>('contact');

    expect(deck.author).toBe('Ada');
    expect(deck.title).toBe('My Hunt');
    expect(chart.kind === 'chart' && peakMonth(chart.months)).toBe(1);
    expect(contact).toMatchObject({ name: 'Ada', photoSrc: FAKE_JPEG });
  });
});
