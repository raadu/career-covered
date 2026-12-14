import { useLayoutEffect, useRef } from 'react';
import type { FormEvent, KeyboardEvent } from 'react';

interface EditableFieldProps {
  text: string;
  multiline: boolean;
  onChange: (text: string) => void;
}

// The text is written to the DOM by hand rather than rendered by React:
// re-rendering a focused contentEditable would throw the cursor back to the
// start on every keystroke. While focused, what the user typed wins; on blur
// the field shows the stored (possibly normalised) text again.
const EditableField = ({ text, multiline, onChange }: EditableFieldProps) => {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const field = ref.current;
    if (
      field &&
      field !== document.activeElement &&
      field.textContent !== text
    ) {
      field.textContent = text;
    }
  }, [text]);

  const handleInput = (event: FormEvent<HTMLSpanElement>) => {
    const value = event.currentTarget.textContent ?? '';
    // Browsers pad a new last line with a trailing break; it isn't content.
    onChange(multiline ? value.replace(/\n$/, '') : value.replace(/\n/g, ' '));
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLSpanElement>) => {
    if (event.key === 'Enter' && !multiline) {
      event.preventDefault();
      event.currentTarget.blur();
    }
  };

  const handleBlur = () => {
    if (ref.current && ref.current.textContent !== text) {
      ref.current.textContent = text;
    }
  };

  return (
    <span
      ref={ref}
      className="editable-field"
      contentEditable="plaintext-only"
      spellCheck={false}
      onInput={handleInput}
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
    />
  );
};

export default EditableField;
