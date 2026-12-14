import type { CardFormat } from '../types';
import type { ExportMode } from './ExportDialog';
import ExportButtons from './ExportButtons';
import FormatToggle from './FormatToggle';

interface WrappedHeaderProps {
  format: CardFormat;
  onFormatChange: (format: CardFormat) => void;
  onResetRequest: () => void;
  onExportRequest: (mode: ExportMode) => void;
}

const WrappedHeader = ({
  format,
  onFormatChange,
  onResetRequest,
  onExportRequest,
}: WrappedHeaderProps) => (
  <header className="wrapped-header">
    <div>
      <h1 className="wrapped-title">Make Your Own Wrapped</h1>
      <p className="wrapped-subtitle">Your year wrap with your style</p>
      <div className="wrapped-hints">
        <p className="wrapped-hint">Click on the cards to edit</p>
        <p className="wrapped-hint is-alt">Drag cards to reorder</p>
      </div>
      <ExportButtons onRequest={onExportRequest} />
    </div>
    <div className="wrapped-header-actions">
      <button type="button" className="wrapped-btn" onClick={onResetRequest}>
        Reset Everything
      </button>
      <FormatToggle value={format} onChange={onFormatChange} />
    </div>
  </header>
);

export default WrappedHeader;
