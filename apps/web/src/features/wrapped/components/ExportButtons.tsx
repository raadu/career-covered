import clsx from 'clsx';
import { FaDownload, FaShareAlt } from 'react-icons/fa';
import type { ExportMode } from './ExportDialog';

interface ExportButtonsProps {
  onRequest: (mode: ExportMode) => void;
  isLarge?: boolean;
}

const ExportButtons = ({ onRequest, isLarge = false }: ExportButtonsProps) => (
  <div className={clsx('export-buttons', isLarge && 'is-large')}>
    <button
      type="button"
      className="wrapped-btn is-share"
      onClick={() => onRequest('share')}
    >
      <FaShareAlt aria-hidden="true" />
      Share
    </button>
    <button
      type="button"
      className="wrapped-btn is-download"
      onClick={() => onRequest('download')}
    >
      <FaDownload aria-hidden="true" />
      Download
    </button>
  </div>
);

export default ExportButtons;
