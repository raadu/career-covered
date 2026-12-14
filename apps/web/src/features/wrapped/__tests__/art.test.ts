import { describe, it, expect } from 'vitest';
import { contactArt, openingArt, presetArt } from '../data/art';
import type { Swatch } from '../types';

const palette: { pills: [Swatch, Swatch]; glows: [Swatch, Swatch] } = {
  pills: ['lime', 'violet'],
  glows: ['magenta', 'tangerine'],
};

describe('presetArt', () => {
  it.each(['A', 'B'] as const)(
    'variant %s gives both formats two glows, two pills and two rings',
    (variant) => {
      const art = presetArt(variant, palette);

      for (const shapes of [art.story, art.slide]) {
        expect(shapes.map((shape) => shape.kind)).toEqual([
          'glow',
          'glow',
          'pill',
          'pill',
          'ring',
          'ring',
        ]);
      }
    },
  );

  it('applies glow then pill colors in order, leaving rings uncolored', () => {
    const { story } = presetArt('A', palette);

    expect(story.map((shape) => shape.color)).toEqual([
      'magenta',
      'tangerine',
      'lime',
      'violet',
      undefined,
      undefined,
    ]);
  });

  it('mirrors the pills between variants', () => {
    const pillA = presetArt('A', palette).slide[2];
    const pillB = presetArt('B', palette).slide[2];

    expect(pillA.right).toBeDefined();
    expect(pillB.left).toBeDefined();
    expect(Math.sign(pillA.rotate ?? 0)).toBe(-Math.sign(pillB.rotate ?? 0));
  });
});

describe('hand-placed art', () => {
  it.each([
    ['opening', openingArt],
    ['contact', contactArt],
  ])('%s art defines shapes for both formats', (_, art) => {
    expect(art.story.length).toBeGreaterThan(0);
    expect(art.slide.length).toBeGreaterThan(0);
  });
});
