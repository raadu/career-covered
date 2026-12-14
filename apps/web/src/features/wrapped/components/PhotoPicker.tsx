import { useRef, type ChangeEvent } from 'react';
import { FaTimes } from 'react-icons/fa';
import type { CardEditor } from '../context/CardEditingContext';

interface PhotoPickerProps {
  src: string;
  name: string;
  editor: CardEditor;
}

// The photo on the open card: click it to pick a photo (a phone offers its
// camera or library too); the cross brings the placeholder back.
const PhotoPicker = ({ src, name, editor }: PhotoPickerProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const action = editor.hasPhoto ? 'Change photo' : 'Upload photo';

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Cleared so picking the same file again still fires a change.
    event.target.value = '';
    if (file) editor.uploadPhoto(file);
  };

  return (
    <>
      <button
        type="button"
        className="photo-button"
        aria-label={action}
        onClick={() => inputRef.current?.click()}
      >
        <img className="photo" src={src} alt={name} />
        <span className="photo-hint" aria-hidden="true">
          {action}
        </span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        hidden
        data-testid="photo-input"
        onChange={handleChange}
      />
      {editor.hasPhoto && (
        <button
          type="button"
          className="photo-remove"
          aria-label="Remove photo"
          onClick={editor.removePhoto}
        >
          <FaTimes aria-hidden="true" />
        </button>
      )}
    </>
  );
};

export default PhotoPicker;
