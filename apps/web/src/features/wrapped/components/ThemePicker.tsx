import clsx from 'clsx';
import { THEMES, type ThemeId } from '../themes';

interface ThemePickerProps {
  value: ThemeId;
  onChange: (theme: ThemeId) => void;
}

// Three colour balls pinned to the middle of the page's left edge.
const ThemePicker = ({ value, onChange }: ThemePickerProps) => (
  <div className="theme-picker" role="radiogroup" aria-label="Theme">
    {THEMES.map((theme) => (
      <button
        key={theme.id}
        type="button"
        role="radio"
        aria-checked={theme.id === value}
        aria-label={`${theme.label} theme`}
        title={theme.label}
        className={clsx(
          'theme-ball',
          `is-${theme.id}`,
          theme.id === value && 'is-active',
        )}
        onClick={() => onChange(theme.id)}
      />
    ))}
  </div>
);

export default ThemePicker;
