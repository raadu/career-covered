import type { ArtShape, CardArt, Swatch } from '../types';

export type ArtVariant = 'A' | 'B';

interface ArtColors {
  pills: [Swatch, Swatch];
  glows: [Swatch, Swatch];
}

const glow = (
  size: number,
  position: Partial<ArtShape>,
  color: Swatch,
  opacity?: number,
): ArtShape => ({
  kind: 'glow',
  width: size,
  height: size,
  color,
  opacity,
  ...position,
});

const pill = (
  width: number,
  height: number,
  position: Partial<ArtShape>,
  color: Swatch,
  rotate: number,
): ArtShape => ({ kind: 'pill', width, height, color, rotate, ...position });

const ring = (size: number, position: Partial<ArtShape>): ArtShape => ({
  kind: 'ring',
  width: size,
  height: size,
  ...position,
});

// Two mirrored compositions; consecutive cards alternate between them.
export const presetArt = (
  variant: ArtVariant,
  { pills: [p1, p2], glows: [g1, g2] }: ArtColors,
): CardArt =>
  variant === 'A'
    ? {
        story: [
          glow(900, { left: -260, top: 980 }, g1),
          glow(700, { right: -240, top: 560 }, g2, 0.7),
          pill(1100, 230, { right: -640, top: -170 }, p1, -24),
          pill(900, 150, { right: -560, top: 0 }, p2, -24),
          ring(1300, { left: -640, bottom: -760 }),
          ring(1000, { left: -490, bottom: -610 }),
        ],
        slide: [
          glow(900, { right: -200, top: -300 }, g2, 0.7),
          glow(900, { left: -300, bottom: -500 }, g1),
          pill(1200, 220, { right: -640, top: -60 }, p1, -18),
          pill(1000, 140, { right: -600, top: 120 }, p2, -18),
          ring(1200, { left: -700, bottom: -800 }),
          ring(900, { left: -550, bottom: -650 }),
        ],
      }
    : {
        story: [
          glow(900, { right: -300, top: 900 }, g1),
          glow(700, { left: -300, top: 420 }, g2, 0.6),
          pill(900, 220, { left: -560, bottom: -170 }, p1, 28),
          pill(700, 140, { left: -480, bottom: -10 }, p2, 28),
          ring(1100, { right: -620, top: -620 }),
          ring(820, { right: -480, top: -480 }),
        ],
        slide: [
          glow(900, { right: -300, bottom: -500 }, g1),
          glow(800, { left: 200, top: -500 }, g2, 0.55),
          pill(1100, 200, { left: -640, bottom: -140 }, p1, 18),
          pill(900, 130, { left: -600, bottom: 20 }, p2, 18),
          ring(1200, { right: -700, top: -760 }),
          ring(900, { right: -550, top: -610 }),
        ],
      };

export const openingArt: CardArt = {
  story: [
    glow(900, { left: -260, top: 980 }, 'violet'),
    glow(700, { right: -240, top: 560 }, 'magenta', 0.7),
    pill(1100, 230, { right: -600, top: -90 }, 'tangerine', -24),
    pill(900, 150, { right: -520, top: 80 }, 'magenta', -24),
    ring(1300, { left: -640, bottom: -760 }),
    ring(1000, { left: -490, bottom: -610 }),
  ],
  slide: [
    glow(900, { right: -200, top: -300 }, 'magenta', 0.7),
    glow(900, { left: -300, bottom: -500 }, 'violet'),
    pill(1200, 220, { right: -380, top: 40 }, 'tangerine', -18),
    pill(1000, 140, { right: -360, top: 250 }, 'magenta', -18),
    ring(1200, { left: -700, bottom: -800 }),
    ring(900, { left: -550, bottom: -650 }),
  ],
};

export const contactArt: CardArt = {
  story: [
    glow(900, { left: -300, top: 900 }, 'violet'),
    glow(800, { right: -300, top: -200 }, 'magenta', 0.75),
    pill(1100, 230, { right: -660, top: 150 }, 'tangerine', -24),
    pill(900, 150, { right: -580, top: 320 }, 'magenta', -24),
    ring(1300, { left: -640, bottom: -760 }),
  ],
  slide: [
    glow(900, { right: -200, bottom: -400 }, 'violet'),
    glow(800, { left: -300, top: -400 }, 'magenta', 0.6),
    pill(1000, 200, { left: -560, bottom: -110 }, 'tangerine', 18),
    ring(1100, { right: -700, top: -760 }),
  ],
};

export const promoArt: CardArt = presetArt('A', {
  pills: ['magenta', 'violet'],
  glows: ['violet', 'magenta'],
});
