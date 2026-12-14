import { useMemo } from 'react';
import { FaShareAlt } from 'react-icons/fa';
import { showToast } from 'components/common/Toast';
import { toFiles, type CardImage } from '../utils/exportFiles';
import { SHARE_DATA, canShareFiles } from '../utils/shareLinks';

interface ShareAppButtonProps {
  images: CardImage[];
}

// The OS share sheet, where the browser can share files: it posts the
// images straight into LinkedIn, Instagram, WhatsApp and the rest.
const ShareAppButton = ({ images }: ShareAppButtonProps) => {
  const files = useMemo(() => toFiles(images), [images]);
  if (!canShareFiles(files)) return null;

  const share = () =>
    navigator.share({ ...SHARE_DATA, files }).catch((error: unknown) => {
      // Closing the share sheet rejects too; that's not a failure.
      if (error instanceof DOMException && error.name === 'AbortError') return;
      showToast("Couldn't open the share menu. Try another option.", {
        type: 'error',
        duration: 4000,
      });
    });

  return (
    <button
      type="button"
      className="wrapped-btn is-primary share-app"
      onClick={share}
    >
      <FaShareAlt aria-hidden="true" />
      Share to an app
    </button>
  );
};

export default ShareAppButton;
