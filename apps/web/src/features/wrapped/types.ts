export type CardFormat = 'story' | 'slide';

export type Swatch = 'cream' | 'lime' | 'magenta' | 'violet' | 'tangerine';

export interface ArtShape {
  kind: 'glow' | 'pill' | 'ring';
  width: number;
  height: number;
  left?: number;
  right?: number;
  top?: number;
  bottom?: number;
  color?: Swatch;
  opacity?: number;
  rotate?: number;
}

export type CardArt = Record<CardFormat, ArtShape[]>;

export interface DotStat {
  label: string;
  value: string;
  dot: Swatch;
}

export interface MonthCount {
  label: string;
  count: number;
}

export type StatBody =
  | { kind: 'none' }
  | { kind: 'stats'; stats: DotStat[] }
  | { kind: 'list'; items: string[] }
  | { kind: 'chart'; months: MonthCount[] };

export interface CardNote {
  text: string;
  emphasis: string;
}

interface CardBase {
  id: string;
  accent: Swatch;
  shade: Swatch;
  art: CardArt;
}

export interface StatCardData extends CardBase {
  type: 'stat';
  kicker: string;
  hero: string;
  fitHero: boolean;
  heroLabel?: string;
  note?: CardNote;
  body: StatBody;
}

export interface ContactLink {
  label: string;
  url: string;
  highlighted: boolean;
}

export interface ContactCardData extends CardBase {
  type: 'contact';
  kicker: string;
  headline: string;
  headlineEmphasis: string;
  name: string;
  tagline: string;
  photoSrc: string;
  sticker: string;
  links: ContactLink[];
  footerLabel: string;
}

export type WrappedCardData = StatCardData | ContactCardData;

export interface WrappedDeck {
  title: string;
  year: string;
  author: string;
  cards: WrappedCardData[];
}
