import { describe, it, expect } from 'vitest';
import {
  artShapeStyle,
  cardThemeStyle,
  formatCardIndex,
  formatListRank,
  padNumber,
  swatchVar,
  toChartBars,
} from '../utils/cardUtils';

describe('swatchVar', () => {
  it('maps a swatch to its CSS variable', () => {
    expect(swatchVar('magenta')).toBe('var(--magenta)');
  });
});

describe('padNumber', () => {
  it('pads single digits to two characters', () => {
    expect(padNumber(3)).toBe('03');
  });

  it('leaves two-digit numbers unchanged', () => {
    expect(padNumber(12)).toBe('12');
  });
});

describe('formatCardIndex', () => {
  it('formats position over total', () => {
    expect(formatCardIndex(1, 12)).toBe('01 / 12');
  });
});

describe('formatListRank', () => {
  it('starts ranking at 02 because the hero is #1', () => {
    expect(formatListRank(0)).toBe('02');
    expect(formatListRank(3)).toBe('05');
  });
});

describe('toChartBars', () => {
  it('scales bars so the peak reaches 85% and flags it', () => {
    const bars = toChartBars([
      { label: 'J', count: 108 },
      { label: 'O', count: 197 },
      { label: 'D', count: 26 },
    ]);

    expect(bars).toEqual([
      { label: 'J', height: '46.6%', isPeak: false },
      { label: 'O', height: '85.0%', isPeak: true },
      { label: 'D', height: '11.2%', isPeak: false },
    ]);
  });

  it('flags only the first of tied peaks', () => {
    const bars = toChartBars([
      { label: 'A', count: 5 },
      { label: 'B', count: 5 },
    ]);

    expect(bars.map((bar) => bar.isPeak)).toEqual([true, false]);
  });

  it('renders flat, unflagged bars when every count is zero', () => {
    expect(toChartBars([{ label: 'J', count: 0 }])).toEqual([
      { label: 'J', height: '0.0%', isPeak: false },
    ]);
  });

  it('returns no bars for no months', () => {
    expect(toChartBars([])).toEqual([]);
  });
});

describe('artShapeStyle', () => {
  it('builds positioned, colored, rotated styles', () => {
    expect(
      artShapeStyle({
        kind: 'pill',
        width: 1100,
        height: 230,
        right: -640,
        top: -170,
        color: 'tangerine',
        rotate: -24,
      }),
    ).toEqual({
      width: 1100,
      height: 230,
      right: -640,
      top: -170,
      left: undefined,
      bottom: undefined,
      opacity: undefined,
      background: 'var(--tangerine)',
      transform: 'rotate(-24deg)',
    });
  });

  it('leaves background and transform unset for an uncolored ring', () => {
    const style = artShapeStyle({
      kind: 'ring',
      width: 900,
      height: 900,
      left: -550,
    });

    expect(style.background).toBeUndefined();
    expect(style.transform).toBeUndefined();
  });
});

describe('cardThemeStyle', () => {
  it('sets accent and shade variables', () => {
    expect(cardThemeStyle('lime', 'violet')).toEqual({
      '--accent': 'var(--lime)',
      '--shade': 'var(--violet)',
    });
  });
});
