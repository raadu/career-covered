import { useId, useState, type FormEvent } from 'react';
import {
  MAX_AUTHOR_NAME_LENGTH,
  normalizeAuthorName,
} from '../utils/deckState';
import WrappedDialog from './WrappedDialog';

interface NameDialogProps {
  onSubmit: (name: string) => void;
  onSkip: () => void;
  onDismiss: () => void;
}

const NameDialog = ({ onSubmit, onSkip, onDismiss }: NameDialogProps) => {
  const inputId = useId();
  const [name, setName] = useState('');
  const normalizedName = normalizeAuthorName(name);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (normalizedName) onSubmit(normalizedName);
  };

  return (
    <WrappedDialog title="What's your name?" onDismiss={onDismiss}>
      <form className="wrapped-dialog-form" onSubmit={handleSubmit}>
        <label htmlFor={inputId} className="wrapped-dialog-label">
          It goes on every card
        </label>
        <input
          id={inputId}
          className="wrapped-input"
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={MAX_AUTHOR_NAME_LENGTH}
          autoComplete="name"
          placeholder="Your name"
          autoFocus
        />
        <div className="wrapped-dialog-actions">
          <button type="button" className="wrapped-btn" onClick={onSkip}>
            Don&apos;t use my name
          </button>
          <button
            type="submit"
            className="wrapped-btn is-primary"
            disabled={!normalizedName}
          >
            Let&apos;s go
          </button>
        </div>
      </form>
    </WrappedDialog>
  );
};

export default NameDialog;
