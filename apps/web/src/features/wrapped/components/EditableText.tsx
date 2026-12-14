import { useCardEditor } from '../context/CardEditingContext';
import EditableField from './EditableField';

// Zero-width, so showing it never shifts layout or changes fitted headlines.
export const TextCaret = () => (
  <span className="text-caret" aria-hidden="true" />
);

interface EditableTextProps {
  text: string;
  field: string;
  multiline?: boolean;
}

const EditableText = ({
  text,
  field,
  multiline = false,
}: EditableTextProps) => {
  const editor = useCardEditor();

  if (!editor) return <span className="editable-text">{text}</span>;

  return (
    <span className="editable-text">
      <TextCaret />
      <EditableField
        text={text}
        multiline={multiline}
        onChange={(value) => editor.editText(field, value)}
      />
    </span>
  );
};

export default EditableText;
