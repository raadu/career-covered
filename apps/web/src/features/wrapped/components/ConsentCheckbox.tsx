import { CONSENT_TEXT } from '../constants';

interface ConsentCheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
}

const ConsentCheckbox = ({ checked, onChange }: ConsentCheckboxProps) => (
  <label className="export-consent">
    <input
      type="checkbox"
      checked={checked}
      required
      onChange={(event) => onChange(event.target.checked)}
    />
    <span>{CONSENT_TEXT}</span>
  </label>
);

export default ConsentCheckbox;
