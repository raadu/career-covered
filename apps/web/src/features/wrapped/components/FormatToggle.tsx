import { FORMAT_LABEL } from '../constants';
import type { CardFormat } from '../types';

const FORMATS: CardFormat[] = ['story', 'slide'];

interface FormatToggleProps {
  value: CardFormat;
  onChange: (format: CardFormat) => void;
}

const FormatToggle = ({ value, onChange }: FormatToggleProps) => (
  <div className="format-toggle" role="group" aria-label="Card format">
    {FORMATS.map((format) => (
      <button
        key={format}
        type="button"
        aria-pressed={value === format}
        onClick={() => onChange(format)}
      >
        {FORMAT_LABEL[format]}
      </button>
    ))}
  </div>
);

export default FormatToggle;
