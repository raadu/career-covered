import { describe, it, expect } from 'vitest';
import { sampleDeck } from '../data/sampleDeck';
import type { ContactCardData, StatCardData } from '../types';
import {
  AUTHOR_FIELD,
  MAX_TEXT_LENGTH,
  applyDeckTexts,
  cardTexts,
  defaultDeckTexts,
  isDeckTextField,
  linkUrlKey,
  listItemKey,
  sanitizeDeckTexts,
  statFieldKey,
  withCardTexts,
  withDeckText,
} from '../utils/cardTexts';

const cardById = <T>(id: string) =>
  sampleDeck.cards.find((card) => card.id === id) as T;

const jobsApplied = cardById<StatCardData>('jobs-applied');
const contact = cardById<ContactCardData>('contact');
const defaults = defaultDeckTexts(sampleDeck);

describe('field keys', () => {
  it('index stats, list items and links', () => {
    expect(statFieldKey(1, 'value')).toBe('stats.1.value');
    expect(listItemKey(0)).toBe('items.0');
    expect(linkUrlKey(2)).toBe('links.2.url');
  });

  it('tells deck-wide fields from card fields', () => {
    expect(isDeckTextField('title')).toBe(true);
    expect(isDeckTextField('year')).toBe(true);
    expect(isDeckTextField('kicker')).toBe(false);
    expect(isDeckTextField(AUTHOR_FIELD)).toBe(false);
  });
});

describe('cardTexts', () => {
  it('reads every text of a stat card', () => {
    expect(cardTexts(jobsApplied)).toEqual({
      kicker: 'Jobs applied',
      hero: '1,217',
      heroLabel: 'applications sent this year',
      'stats.0.label': 'Rejections',
      'stats.0.value': '253',
      'stats.1.label': 'Ghosted',
      'stats.1.value': '964',
    });
  });

  it('reads list items and notes', () => {
    const list = cardTexts(cardById('most-applied-companies'));
    expect(list['items.1']).toBe('Cisco');

    const withNote = sampleDeck.cards.find(
      (card) => card.type === 'stat' && card.note,
    ) as StatCardData;
    expect(cardTexts(withNote)['note.text']).toBe(withNote.note?.text);
  });

  it('reads the contact card, leaving the name to the deck state', () => {
    const texts = cardTexts(contact);

    expect(texts.headline).toBe(contact.headline);
    expect(texts[linkUrlKey(0)]).toBe(contact.links[0].url);
    expect(texts).not.toHaveProperty('name');
    expect(texts).not.toHaveProperty('links.0.label');
  });
});

describe('defaultDeckTexts', () => {
  it('groups the texts by card, plus the deck-wide ones', () => {
    expect(defaults.deck).toEqual({
      title: 'Job Search Wrapped',
      year: '2026',
    });
    expect(Object.keys(defaults.cards)).toEqual(
      sampleDeck.cards.map((card) => card.id),
    );
  });
});

describe('sanitizeDeckTexts', () => {
  it('falls back to the defaults for anything that is not stored texts', () => {
    expect(sanitizeDeckTexts(null, defaults)).toEqual(defaults);
    expect(sanitizeDeckTexts('junk', defaults)).toEqual(defaults);
    expect(sanitizeDeckTexts({ cards: [] }, defaults)).toEqual(defaults);
  });

  it('keeps stored strings for known fields only', () => {
    const texts = sanitizeDeckTexts(
      {
        deck: { title: 'My Year', subtitle: 'unknown' },
        cards: {
          'jobs-applied': { kicker: 'Jobs chased', hero: 42, extra: 'x' },
          'not-a-card': { kicker: 'x' },
        },
      },
      defaults,
    );

    expect(texts.deck).toEqual({ title: 'My Year', year: '2026' });
    expect(texts.cards['jobs-applied']).toEqual({
      ...defaults.cards['jobs-applied'],
      kicker: 'Jobs chased',
    });
    expect(texts.cards).not.toHaveProperty('not-a-card');
  });

  it('keeps an emptied field empty and caps long text', () => {
    const texts = sanitizeDeckTexts(
      { cards: { 'jobs-applied': { heroLabel: '', kicker: 'a'.repeat(500) } } },
      defaults,
    );

    expect(texts.cards['jobs-applied'].heroLabel).toBe('');
    expect(texts.cards['jobs-applied'].kicker).toHaveLength(MAX_TEXT_LENGTH);
  });

  it('ignores inherited keys', () => {
    const texts = sanitizeDeckTexts(
      JSON.parse('{"cards": {"__proto__": {"kicker": "x"}}}'),
      defaults,
    );

    expect(texts).toEqual(defaults);
  });
});

describe('withDeckText / withCardTexts', () => {
  it('replaces one deck-wide text', () => {
    expect(withDeckText(defaults, 'year', '2027').deck.year).toBe('2027');
  });

  it('replaces one field of one card and leaves the rest', () => {
    const texts = withCardTexts(defaults, 'jobs-applied', { hero: '99' });

    expect(texts.cards['jobs-applied'].hero).toBe('99');
    expect(texts.cards['jobs-applied'].kicker).toBe('Jobs applied');
    expect(texts.cards.contact).toBe(defaults.cards.contact);
  });

  it('replaces several fields of a card at once', () => {
    const texts = withCardTexts(defaults, 'contact', {
      [linkUrlKey(0)]: '',
      [linkUrlKey(1)]: 'ada.dev',
    });

    expect(texts.cards.contact[linkUrlKey(0)]).toBe('');
    expect(texts.cards.contact[linkUrlKey(1)]).toBe('ada.dev');
  });

  it('ignores unknown cards and fields', () => {
    expect(withCardTexts(defaults, 'nope', { hero: '1' })).toBe(defaults);
    expect(withCardTexts(defaults, 'jobs-applied', { name: 'x' })).toEqual(
      defaults,
    );
  });

  it('caps the stored text', () => {
    const texts = withCardTexts(defaults, 'contact', {
      tagline: 'a'.repeat(400),
    });

    expect(texts.cards.contact.tagline).toHaveLength(MAX_TEXT_LENGTH);
  });
});

describe('applyDeckTexts', () => {
  it('gives back the same texts for the defaults', () => {
    expect(applyDeckTexts(sampleDeck, defaults)).toEqual(sampleDeck);
  });

  it('writes edited texts into the deck and its cards', () => {
    let texts = withDeckText(defaults, 'title', 'Hunt Recap');
    texts = withCardTexts(texts, 'jobs-applied', {
      [statFieldKey(1, 'value')]: '1k',
    });
    texts = withCardTexts(texts, 'most-applied-companies', {
      [listItemKey(0)]: 'Acme',
    });
    texts = withCardTexts(texts, 'contact', { [linkUrlKey(1)]: 'ada.dev' });

    const deck = applyDeckTexts(sampleDeck, texts);
    const byId = (id: string) => deck.cards.find((card) => card.id === id);

    expect(deck.title).toBe('Hunt Recap');
    expect(byId('jobs-applied')).toMatchObject({
      body: { stats: [{ value: '253' }, { value: '1k' }] },
    });
    expect(byId('most-applied-companies')).toMatchObject({
      body: { items: ['Acme', 'Cisco'] },
    });
    expect((byId('contact') as ContactCardData).links[1].url).toBe('ada.dev');
  });

  it('keeps an emptied optional label as an empty, still-editable field', () => {
    const texts = withCardTexts(defaults, 'jobs-applied', { heroLabel: '' });
    const card = applyDeckTexts(sampleDeck, texts).cards[0] as StatCardData;

    expect(card.heroLabel).toBe('');
  });
});
