import { describe, it, expect } from 'vitest';
import { sampleDeck } from '../data/sampleDeck';
import type { StatCardData } from '../types';
import {
  PEAK_COUNT,
  applyMonthPicks,
  monthLabel,
  peakMonth,
  randomMonthPick,
  sanitizeMonthPicks,
} from '../utils/monthPicks';

const CHART_IDS = ['busiest-month'];
const validPick = randomMonthPick(2, () => 0.5);

const chartMonths = (deck: typeof sampleDeck) => {
  const card = deck.cards.find((c) => c.id === 'busiest-month') as StatCardData;
  if (card.body.kind !== 'chart') throw new Error('not a chart card');
  return card.body.months;
};

describe('monthLabel / peakMonth', () => {
  it('labels months by their initial', () => {
    expect(monthLabel(0)).toBe('J');
    expect(monthLabel(8)).toBe('S');
  });

  it('finds the highest month', () => {
    expect(peakMonth(chartMonths(sampleDeck))).toBe(9);
  });
});

describe('randomMonthPick', () => {
  it('makes the picked month the single highest bar', () => {
    for (const roll of [0, 0.5, 0.999999]) {
      const { month, counts } = randomMonthPick(4, () => roll);
      const others = counts.filter((_, index) => index !== 4);

      expect(month).toBe(4);
      expect(counts).toHaveLength(12);
      expect(counts[4]).toBe(PEAK_COUNT);
      others.forEach((count) => {
        expect(count).toBeGreaterThan(0);
        expect(count).toBeLessThan(PEAK_COUNT);
      });
    }
  });

  it('draws a fresh height for every other month', () => {
    let calls = 0;
    randomMonthPick(0, () => {
      calls += 1;
      return 0.3;
    });

    expect(calls).toBe(11);
  });
});

describe('sanitizeMonthPicks', () => {
  it('keeps a valid pick for a chart card', () => {
    expect(
      sanitizeMonthPicks({ 'busiest-month': validPick }, CHART_IDS),
    ).toEqual({ 'busiest-month': validPick });
  });

  it('drops anything malformed or not for a chart card', () => {
    const notPeak = { ...validPick, counts: [...validPick.counts] };
    notPeak.counts[5] = PEAK_COUNT;

    const cases: unknown[] = [
      null,
      'junk',
      { 'busiest-month': { month: 12, counts: validPick.counts } },
      { 'busiest-month': { month: 2, counts: [1, 2, 3] } },
      { 'busiest-month': notPeak },
      { 'busiest-month': { month: 2.5, counts: validPick.counts } },
      { 'jobs-applied': validPick },
      JSON.parse(`{"__proto__": ${JSON.stringify(validPick)}}`),
    ];
    cases.forEach((stored) =>
      expect(sanitizeMonthPicks(stored, CHART_IDS)).toEqual({}),
    );
  });
});

describe('applyMonthPicks', () => {
  it('leaves the sample chart alone without a pick', () => {
    expect(applyMonthPicks(sampleDeck, {})).toEqual(sampleDeck);
  });

  it('draws the picked counts with month initials', () => {
    const deck = applyMonthPicks(sampleDeck, { 'busiest-month': validPick });
    const months = chartMonths(deck);

    expect(months.map((month) => month.label).join('')).toBe('JFMAMJJASOND');
    expect(months.map((month) => month.count)).toEqual(validPick.counts);
    expect(peakMonth(months)).toBe(2);
  });

  it('ignores a pick on a card without a chart', () => {
    expect(applyMonthPicks(sampleDeck, { 'jobs-applied': validPick })).toEqual(
      sampleDeck,
    );
  });
});
