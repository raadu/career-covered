import { useMemo } from 'react';
import { FaShareAlt } from 'react-icons/fa';
import { showToast } from 'components/common/Toast';
import type { CardImage } from '../utils/exportFiles';
import { toFiles } from '../utils/exportFiles';
import { SHARE_ACTIONS } from '../utils/shareActions';
import { SHARE_DATA, canShareFiles } from '../utils/shareLinks';

interface ShareTargetsProps {
  images: CardImage[];
}

const ShareTargets = ({ images }: ShareTargetsProps) => {
  const files = useMemo(() => toFiles(images), [images]);
  const hasShareSheet = canShareFiles(files);

  const shareToApp = () =>
    navigator.share({ ...SHARE_DATA, files }).catch((error: unknown) => {
      // Closing the share sheet rejects too; that's not a failure.
      if (error instanceof DOMException && error.name === 'AbortError') return;
      showToast("Couldn't open the share menu. Try another option.", {
        type: 'error',
        duration: 4000,
      });
    });

  return (
    <div className="share-targets">
      {hasShareSheet && (
        <button
          type="button"
          className="wrapped-btn is-primary share-app"
          onClick={shareToApp}
        >
          <FaShareAlt aria-hidden="true" />
          Share to an app
        </button>
      )}
      <div className="share-grid">
        {SHARE_ACTIONS.map(({ id, label, icon: Icon, run }) => (
          <button
            key={id}
            type="button"
            className={`wrapped-btn share-target is-${id}`}
            onClick={() => run(images)}
          >
            <Icon aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>
      <p className="export-note">
        We save your {images.length} cards, then open the site so you can attach
        them: on LinkedIn use “Add a document” for the PDF or “Add media” for
        images.
      </p>
    </div>
  );
};

export default ShareTargets;
