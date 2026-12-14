import type { IconType } from 'react-icons';
import {
  FaFacebook,
  FaFilePdf,
  FaInstagram,
  FaLinkedin,
  FaWhatsapp,
} from 'react-icons/fa';
import type { CardImage } from './exportFiles';
import { saveImages, savePdf } from './saveFiles';
import { openComposer } from './shareLinks';

export interface ShareAction {
  id: string;
  label: string;
  icon: IconType;
  run: (images: CardImage[]) => void;
}

// Each saves the cards, then opens the network's composer in a new tab.
// Both happen inside the click, so popup blockers let the tab through.
export const SHARE_ACTIONS: ShareAction[] = [
  {
    id: 'linkedin-pdf',
    label: 'LinkedIn carousel (PDF)',
    icon: FaFilePdf,
    run: (images) => {
      savePdf(images);
      openComposer('linkedin');
    },
  },
  {
    id: 'linkedin-images',
    label: 'LinkedIn images',
    icon: FaLinkedin,
    run: (images) => {
      saveImages(images);
      openComposer('linkedin');
    },
  },
  {
    id: 'facebook',
    label: 'Facebook',
    icon: FaFacebook,
    run: (images) => {
      saveImages(images);
      openComposer('facebook');
    },
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    icon: FaWhatsapp,
    run: (images) => {
      saveImages(images);
      openComposer('whatsapp');
    },
  },
  {
    id: 'instagram',
    label: 'Instagram',
    icon: FaInstagram,
    run: (images) => {
      saveImages(images);
      openComposer('instagram');
    },
  },
];
