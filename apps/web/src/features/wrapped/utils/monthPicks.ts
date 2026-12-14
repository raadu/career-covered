import { MONTH_NAMES } from '../constants';
import type { MonthCount, WrappedDeck } from '../types';

export const PEAK_COUNT = 100;
const MIN_OTHER_COUNT = 15;
const MAX_OTHER_COUNT = 85;

// The month picked as busiest plus the random bar heights drawn for the rest.
export interface MonthPick {
  month: number;
  counts: number[];
}

export type MonthPicks = Record<string, MonthPick>;

export const monthLabel = (month: number) => MONTH_NAMES[month].charAt(0);

export const peakMonth = (months: MonthCount[]) => {
  const counts = months.map((month) => month.count);
  return counts.indexOf(Math.max(...counts));
};

// Every other month gets a random height strictly below the picked one, so
// the picked month is always the single highest bar.
export const randomMonthPick = (
  month: number,
  random: () => number = Math.random,
): MonthPick => ({
  month,
  counts: MONTH_NAMES.map((_, index) =>
    index === month
      ? PEAK_COUNT
      : MIN_OTHER_COUNT +
        Math.floor(random() * (MAX_OTHER_COUNT - MIN_OTHER_COUNT + 1)),
  ),
});

const isMonth = (value: unknown): value is number =>
  Number.isInteger(value) &&
  (value as number) >= 0 &&
  (value as number) < MONTH_NAMES.length;

const isValidPick = (value: unknown): value is MonthPick => {
  if (typeof value !== 'object' || value === null) return false;
  const { month, counts } = value as Partial<Record<keyof MonthPick, unknown>>;
  return (
    isMonth(month) &&
    Array.isArray(counts) &&
    counts.length === MONTH_NAMES.length &&
    counts.every(
      (count, index) =>
        Number.isInteger(count) &&
        (index === month
          ? count === PEAK_COUNT
          : count >= 0 && count < PEAK_COUNT),
    )
  );
};

// Stored picks come from localStorage, so they are untrusted: keep only
// well-formed picks for cards that actually have a month chart.
export const sanitizeMonthPicks = (
  stored: unknown,
  chartCardIds: string[],
): MonthPicks => {
  if (typeof stored !== 'object' || stored === null) return {};
  const source = stored as Record<string, unknown>;
  return Object.fromEntries(
    chartCardIds.flatMap((id) =>
      Object.hasOwn(source, id) && isValidPick(source[id])
        ? [[id, source[id]]]
        : [],
    ),
  );
};

export const applyMonthPicks = (
  deck: WrappedDeck,
  picks: MonthPicks,
): WrappedDeck => ({
  ...deck,
  cards: deck.cards.map((card) => {
    const pick = picks[card.id];
    if (!pick || card.type !== 'stat' || card.body.kind !== 'chart') {
      return card;
    }
    return {
      ...card,
      body: {
        kind: 'chart',
        months: pick.counts.map((count, index) => ({
          label: monthLabel(index),
          count,
        })),
      },
    };
  }),
});
