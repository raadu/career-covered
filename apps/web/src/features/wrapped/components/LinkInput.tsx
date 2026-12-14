import { useId } from 'react';
import { MAX_TEXT_LENGTH } from '../utils/cardTexts';

interface LinkInputProps {
  label: string;
  value: string;
  autoFocus: boolean;
  onChange: (value: string) => void;
}

const LinkInput = ({ label, value, autoFocus, onChange }: LinkInputProps) => {
  const inputId = useId();
  const hintId = useId();

  return (
    <div className="wrapped-field">
      <label htmlFor={inputId} className="wrapped-dialog-label">
        {label}
      </label>
      <input
        id={inputId}
        className="wrapped-input"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        maxLength={MAX_TEXT_LENGTH}
        inputMode="url"
        autoComplete="url"
        spellCheck={false}
        placeholder={`Your ${label} link`}
        aria-describedby={hintId}
        autoFocus={autoFocus}
      />
      <span id={hintId} className="wrapped-field-hint">
        Leave it empty and it will not show
      </span>
    </div>
  );
};

export default LinkInput;
