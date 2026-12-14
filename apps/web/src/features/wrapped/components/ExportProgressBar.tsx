import type { ExportProgress } from '../hooks/useCardExport';

const ExportProgressBar = ({ done, total }: ExportProgress) => (
  <div className="export-progress">
    <progress value={done} max={total} aria-label="Creating images" />
    <span>
      Creating images… {done} / {total}
    </span>
  </div>
);

export default ExportProgressBar;
