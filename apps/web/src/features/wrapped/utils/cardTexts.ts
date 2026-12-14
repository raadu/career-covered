import type {
  ContactCardData,
  StatBody,
  StatCardData,
  WrappedCardData,
  WrappedDeck,
} from '../types';

export const MAX_TEXT_LENGTH = 280;

// The name lives in the deck state (it drives the first-open prompt), so
// fields bound to it are routed there instead of into the stored texts.
export const AUTHOR_FIELD = 'author';
const DECK_TEXT_FIELDS = ['title', 'year'] as const;

export type DeckTextField = (typeof DECK_TEXT_FIELDS)[number];
export type TextFields = Record<string, string>;

// Every editable text, grouped by card: `deck` holds the texts shown on all
// cards, `cards` maps each card id to its own fields.
export interface DeckTexts {
  deck: TextFields;
  cards: Record<string, TextFields>;
}

export const statFieldKey = (index: number, part: 'label' | 'value') =>
  `stats.${index}.${part}`;
export const listItemKey = (index: number) => `items.${index}`;
// Link labels are fixed (LinkedIn, Website); only the URLs are the user's.
export const linkUrlKey = (index: number) => `links.${index}.url`;

export const isDeckTextField = (field: string): field is DeckTextField =>
  (DECK_TEXT_FIELDS as readonly string[]).includes(field);

// ─── Reading texts out of a card ───

const bodyTexts = (body: StatBody): TextFields => {
  switch (body.kind) {
    case 'stats':
      return Object.fromEntries(
        body.stats.flatMap((stat, index) => [
          [statFieldKey(index, 'label'), stat.label],
          [statFieldKey(index, 'value'), stat.value],
        ]),
      );
    case 'list':
      return Object.fromEntries(
        body.items.map((item, index) => [listItemKey(index), item]),
      );
    default:
      return {};
  }
};

const statCardTexts = (card: StatCardData): TextFields => ({
  kicker: card.kicker,
  hero: card.hero,
  ...(card.heroLabel !== undefined && { heroLabel: card.heroLabel }),
  ...(card.note && {
    'note.text': card.note.text,
    'note.emphasis': card.note.emphasis,
  }),
  ...bodyTexts(card.body),
});

const contactCardTexts = (card: ContactCardData): TextFields => ({
  kicker: card.kicker,
  headline: card.headline,
  headlineEmphasis: card.headlineEmphasis,
  tagline: card.tagline,
  sticker: card.sticker,
  footerLabel: card.footerLabel,
  ...Object.fromEntries(
    card.links.map((link, index) => [linkUrlKey(index), link.url]),
  ),
});

export const cardTexts = (card: WrappedCardData): TextFields =>
  card.type === 'contact' ? contactCardTexts(card) : statCardTexts(card);

export const defaultDeckTexts = (deck: WrappedDeck): DeckTexts => ({
  deck: { title: deck.title, year: deck.year },
  cards: Object.fromEntries(
    deck.cards.map((card) => [card.id, cardTexts(card)]),
  ),
});

// ─── Stored texts ───

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const pickFields = (stored: unknown, defaults: TextFields): TextFields => {
  const source = isRecord(stored) ? stored : {};
  return Object.fromEntries(
    Object.entries(defaults).map(([field, fallback]) => {
      const value = source[field];
      return [
        field,
        typeof value === 'string' ? value.slice(0, MAX_TEXT_LENGTH) : fallback,
      ];
    }),
  );
};

// Stored texts come from localStorage, so they are untrusted: only fields the
// defaults know about survive, as capped strings; anything missing or
// malformed falls back to its default text.
export const sanitizeDeckTexts = (
  stored: unknown,
  defaults: DeckTexts,
): DeckTexts => {
  const source = isRecord(stored) ? stored : {};
  const storedCards = isRecord(source.cards) ? source.cards : {};

  return {
    deck: pickFields(source.deck, defaults.deck),
    cards: Object.fromEntries(
      Object.entries(defaults.cards).map(([id, fields]) => [
        id,
        pickFields(storedCards[id], fields),
      ]),
    ),
  };
};

const withField = (fields: TextFields, field: string, text: string) =>
  Object.hasOwn(fields, field)
    ? { ...fields, [field]: text.slice(0, MAX_TEXT_LENGTH) }
    : fields;

export const withDeckText = (
  texts: DeckTexts,
  field: DeckTextField,
  text: string,
): DeckTexts => ({ ...texts, deck: withField(texts.deck, field, text) });

// Several fields in one go, so a multi-field save (both links) can't lose
// one change to another made from the same stale state.
export const withCardTexts = (
  texts: DeckTexts,
  cardId: string,
  changes: TextFields,
): DeckTexts => {
  const fields = texts.cards[cardId];
  if (!fields) return texts;
  const updated = Object.entries(changes).reduce(
    (current, [field, text]) => withField(current, field, text),
    fields,
  );
  return { ...texts, cards: { ...texts.cards, [cardId]: updated } };
};

// ─── Writing texts back into a card ───

const applyBodyTexts = (body: StatBody, fields: TextFields): StatBody => {
  switch (body.kind) {
    case 'stats':
      return {
        ...body,
        stats: body.stats.map((stat, index) => ({
          ...stat,
          label: fields[statFieldKey(index, 'label')] ?? stat.label,
          value: fields[statFieldKey(index, 'value')] ?? stat.value,
        })),
      };
    case 'list':
      return {
        ...body,
        items: body.items.map(
          (item, index) => fields[listItemKey(index)] ?? item,
        ),
      };
    default:
      return body;
  }
};

const applyStatCardTexts = (
  card: StatCardData,
  fields: TextFields,
): StatCardData => ({
  ...card,
  kicker: fields.kicker ?? card.kicker,
  hero: fields.hero ?? card.hero,
  heroLabel:
    card.heroLabel === undefined
      ? undefined
      : (fields.heroLabel ?? card.heroLabel),
  note: card.note && {
    text: fields['note.text'] ?? card.note.text,
    emphasis: fields['note.emphasis'] ?? card.note.emphasis,
  },
  body: applyBodyTexts(card.body, fields),
});

const applyContactCardTexts = (
  card: ContactCardData,
  fields: TextFields,
): ContactCardData => ({
  ...card,
  kicker: fields.kicker ?? card.kicker,
  headline: fields.headline ?? card.headline,
  headlineEmphasis: fields.headlineEmphasis ?? card.headlineEmphasis,
  tagline: fields.tagline ?? card.tagline,
  sticker: fields.sticker ?? card.sticker,
  footerLabel: fields.footerLabel ?? card.footerLabel,
  links: card.links.map((link, index) => ({
    ...link,
    url: fields[linkUrlKey(index)] ?? link.url,
  })),
});

export const applyDeckTexts = (
  deck: WrappedDeck,
  texts: DeckTexts,
): WrappedDeck => ({
  ...deck,
  title: texts.deck.title ?? deck.title,
  year: texts.deck.year ?? deck.year,
  cards: deck.cards.map((card) => {
    const fields = texts.cards[card.id] ?? {};
    return card.type === 'contact'
      ? applyContactCardTexts(card, fields)
      : applyStatCardTexts(card, fields);
  }),
});
