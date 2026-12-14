import type { CardFormat } from './types';

export const CARD_SIZE: Record<CardFormat, { width: number; height: number }> =
  {
    story: { width: 1080, height: 1920 },
    slide: { width: 1920, height: 1080 },
  };

export const FORMAT_LABEL: Record<CardFormat, string> = {
  story: 'Story',
  slide: 'Slide',
};

// Headlines shrink in steps until they fit their column, but never below this.
export const MIN_FIT_FONT_SIZE = 60;
export const FIT_FONT_STEP = 4;

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

// Where people make their own wrap: shown on every card and on the closing
// promo card, whose QR code opens the hash route directly.
export const WATERMARK_TEXT = 'Make your own: www.careercovered.com/wrapped';
export const PROMO_LINK_TEXT = 'careercovered.com/wrapped';
export const PROMO_QR_URL = 'www.careercovered.com/#/wrapped';

export const SHARE_URL = 'https://www.careercovered.com/wrapped';
export const SHARE_TEXT = 'My job search year, wrapped. Make your own:';
export const EXPORT_BASENAME = 'job-search-wrapped';
export const CREATOR_URL = 'https://raadu.github.io';
export const CONSENT_TEXT =
  'I assure that all the information I have given here are true. Only I take the responsibilities of the information I am going to share in the social media.';
