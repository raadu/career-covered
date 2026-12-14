import { useState } from 'react';
import type { CardImage } from '../utils/exportFiles';
import { SHARE_ACTIONS, type ShareAction } from '../utils/shareActions';
import ComposerStep from './ComposerStep';
import ShareAppButton from './ShareAppButton';

interface ShareTargetsProps {
  images: CardImage[];
}

const ShareTargets = ({ images }: ShareTargetsProps) => {
  const [chosen, setChosen] = useState<ShareAction | null>(null);

  // Saving starts inside the click, while this tab is still in front.
  const choose = (action: ShareAction) => {
    action.save(images);
    setChosen(action);
  };

  if (chosen) {
    return (
      <ComposerStep
        action={chosen}
        cardCount={images.length}
        onBack={() => setChosen(null)}
      />
    );
  }

  return (
    <div className="share-targets">
      <ShareAppButton images={images} />
      <div className="share-grid">
        {SHARE_ACTIONS.map((action) => {
          const { id, label, icon: Icon } = action;
          return (
            <button
              key={id}
              type="button"
              className={`wrapped-btn share-target is-${id}`}
              onClick={() => choose(action)}
            >
              <Icon aria-hidden="true" />
              {label}
            </button>
          );
        })}
      </div>
      <p className="export-note">
        Pick where to post: we save your {images.length} cards to your device,
        then you open the site and attach them.
      </p>
    </div>
  );
};

export default ShareTargets;
