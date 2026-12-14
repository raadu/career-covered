import { useCardEditor } from '../context/CardEditingContext';
import { TextCaret } from './EditableText';

interface MonthPickTextProps {
  text: string;
}

// A month isn't typed but picked: on the open card it is a button that
// opens the month picker.
const MonthPickText = ({ text }: MonthPickTextProps) => {
  const editor = useCardEditor();

  if (!editor) return <span className="editable-text">{text}</span>;

  return (
    <button
      type="button"
      className="editable-text month-pick"
      aria-label={`Busiest month: ${text}. Change month`}
      onClick={editor.pickMonth}
    >
      <TextCaret />
      {text}
    </button>
  );
};

export default MonthPickText;
