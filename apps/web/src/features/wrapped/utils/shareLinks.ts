import { SHARE_TEXT, SHARE_URL } from '../constants';

export type ComposerTarget = 'linkedin' | 'facebook' | 'whatsapp' | 'instagram';

const message = `${SHARE_TEXT} ${SHARE_URL}`;

// Where each network lets a website start a post. None of them accept
// images from a URL, so the cards are saved for the user to attach.
export const COMPOSER_URL: Record<ComposerTarget, string> = {
  linkedin: `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(message)}`,
  facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(SHARE_URL)}`,
  whatsapp: `https://wa.me/?text=${encodeURIComponent(message)}`,
  instagram: 'https://www.instagram.com/',
};

export const SHARE_DATA = { title: 'My Job Search Wrapped', text: message };

// The OS share sheet (phones, some desktops) can post the images straight
// into LinkedIn, Instagram, WhatsApp and the rest.
export const canShareFiles = (files: File[]) =>
  typeof navigator.canShare === 'function' && navigator.canShare({ files });

export const openComposer = (target: ComposerTarget) => {
  window.open(COMPOSER_URL[target], '_blank', 'noopener,noreferrer');
};
