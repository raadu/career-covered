import { useState } from 'react';
import type { CardFormat } from '../types';
import type { CardImage } from '../utils/exportFiles';
import FormatToggle from './FormatToggle';
import ShareTargets from './ShareTargets';

interface SharePanelProps {
  initialFormat: CardFormat;
  canStart: boolean;
  onCreate: (format: CardFormat) => Promise<CardImage[] | null>;
}

// Images are made first, so every share button then acts within its own
// click: browsers only allow share sheets and new tabs straight after one.
const SharePanel = ({ initialFormat, canStart, onCreate }: SharePanelProps) => {
  const [format, setFormat] = useState(initialFormat);
  const [images, setImages] = useState<CardImage[] | null>(null);

  const chooseFormat = (next: CardFormat) => {
    setFormat(next);
    setImages(null);
  };

  const create = async () => setImages(await onCreate(format));

  return (
    <div className="export-panel">
      <div className="export-step">
        <span className="export-step-label">Share stories or slides?</span>
        <FormatToggle value={format} onChange={chooseFormat} />
      </div>
      {images ? (
        <ShareTargets images={images} />
      ) : (
        <button
          type="button"
          className="wrapped-btn is-primary export-go"
          disabled={!canStart}
          onClick={create}
        >
          Create my images
        </button>
      )}
    </div>
  );
};

export default SharePanel;
