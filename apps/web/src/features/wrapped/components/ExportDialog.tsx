import { useState } from 'react';
import { showToast } from 'components/common/Toast';
import type { ExportProgress } from '../hooks/useCardExport';
import type { CardFormat } from '../types';
import type { CardImageSets } from '../utils/exportFiles';
import { saveZip } from '../utils/saveFiles';
import ConsentCheckbox from './ConsentCheckbox';
import ExportProgressBar from './ExportProgressBar';
import SharePanel from './SharePanel';
import WrappedDialog from './WrappedDialog';

export type ExportMode = 'share' | 'download';

interface ExportDialogProps {
  mode: ExportMode;
  format: CardFormat;
  progress: ExportProgress | null;
  capture: (formats: CardFormat[]) => Promise<CardImageSets>;
  onDismiss: () => void;
}

const CAPTURE_ERROR = "Couldn't create the images. Please try again.";

const ExportDialog = ({
  mode,
  format,
  progress,
  capture,
  onDismiss,
}: ExportDialogProps) => {
  const [hasConsent, setHasConsent] = useState(false);
  const canStart = hasConsent && !progress;

  const tryCapture = async (formats: CardFormat[]) => {
    try {
      return await capture(formats);
    } catch {
      showToast(CAPTURE_ERROR, { type: 'error', duration: 4000 });
      return null;
    }
  };

  const download = async () => {
    const sets = await tryCapture(['story', 'slide']);
    if (!sets) return;
    saveZip(sets);
    onDismiss();
  };

  const createForShare = async (shareFormat: CardFormat) =>
    (await tryCapture([shareFormat]))?.[shareFormat] ?? null;

  return (
    <WrappedDialog
      kicker={mode === 'share' ? 'Share' : 'Download'}
      title={
        mode === 'share' ? 'Share your wrapped' : 'Download all your cards'
      }
      onDismiss={progress ? () => undefined : onDismiss}
    >
      <ConsentCheckbox checked={hasConsent} onChange={setHasConsent} />
      {mode === 'share' ? (
        <SharePanel
          initialFormat={format}
          canStart={canStart}
          onCreate={createForShare}
        />
      ) : (
        <div className="export-panel">
          <p className="export-note">
            One zip with every card as a story and as a slide.
          </p>
          <button
            type="button"
            className="wrapped-btn is-primary export-go"
            disabled={!canStart}
            onClick={download}
          >
            Download zip
          </button>
        </div>
      )}
      {progress && <ExportProgressBar {...progress} />}
    </WrappedDialog>
  );
};

export default ExportDialog;
