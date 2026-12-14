import { FaArrowLeft, FaExternalLinkAlt } from 'react-icons/fa';
import { COMPOSER_NAME, type ShareAction } from '../utils/shareActions';
import { openComposer } from '../utils/shareLinks';

interface ComposerStepProps {
  action: ShareAction;
  cardCount: number;
  onBack: () => void;
}

// Shown once the cards are saving: the user opens the network themselves,
// keeping this tab in front until the downloads are through.
const ComposerStep = ({ action, cardCount, onBack }: ComposerStepProps) => {
  const site = COMPOSER_NAME[action.composer];
  const isPdf = action.id === 'linkedin-pdf';

  return (
    <div className="composer-step" role="status">
      <p className="composer-step-title">
        {isPdf
          ? 'Your carousel PDF is downloading.'
          : `Your ${cardCount} cards are downloading.`}
      </p>
      <p className="export-note">
        {isPdf
          ? 'Then attach it to your post with “Add a document”.'
          : 'If your browser asks to download multiple files, choose Allow. Then attach the images to your post.'}
      </p>
      <button
        type="button"
        className="wrapped-btn is-primary export-go"
        onClick={() => openComposer(action.composer)}
      >
        <FaExternalLinkAlt aria-hidden="true" />
        Open {site}
      </button>
      <button type="button" className="wrapped-btn" onClick={onBack}>
        <FaArrowLeft aria-hidden="true" />
        Other options
      </button>
    </div>
  );
};

export default ComposerStep;
