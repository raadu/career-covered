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
import type { ComposerTarget } from './shareLinks';

export interface ShareAction {
  id: string;
  label: string;
  icon: IconType;
  save: (images: CardImage[]) => void;
  composer: ComposerTarget;
}

export const COMPOSER_NAME: Record<ComposerTarget, string> = {
  linkedin: 'LinkedIn',
  facebook: 'Facebook',
  whatsapp: 'WhatsApp',
  instagram: 'Instagram',
};

// Each saves the cards; the network's composer opens from a second click.
// Opening it in the same click would push this tab to the background, where
// browsers block the downloads (and hide their "allow downloads?" prompt).
export const SHARE_ACTIONS: ShareAction[] = [
  {
    id: 'linkedin-pdf',
    label: 'LinkedIn carousel (PDF)',
    icon: FaFilePdf,
    save: savePdf,
    composer: 'linkedin',
  },
  {
    id: 'linkedin-images',
    label: 'LinkedIn images',
    icon: FaLinkedin,
    save: saveImages,
    composer: 'linkedin',
  },
  {
    id: 'facebook',
    label: 'Facebook',
    icon: FaFacebook,
    save: saveImages,
    composer: 'facebook',
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    icon: FaWhatsapp,
    save: saveImages,
    composer: 'whatsapp',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    icon: FaInstagram,
    save: saveImages,
    composer: 'instagram',
  },
];
