import { useState, type FormEvent } from 'react';
import type { ContactLink } from '../types';
import LinkInput from './LinkInput';
import WrappedDialog from './WrappedDialog';

interface LinksDialogProps {
  links: ContactLink[];
  onSave: (urls: string[]) => void;
  onDismiss: () => void;
}

// Both links are optional; an empty one is left off the card.
const LinksDialog = ({ links, onSave, onDismiss }: LinksDialogProps) => {
  const [urls, setUrls] = useState(() => links.map((link) => link.url));

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSave(urls.map((url) => url.trim()));
  };

  return (
    <WrappedDialog
      kicker="Scan to connect"
      title="Your links"
      onDismiss={onDismiss}
    >
      <form className="wrapped-dialog-form" onSubmit={handleSubmit}>
        {links.map((link, index) => (
          <LinkInput
            key={link.label}
            label={link.label}
            value={urls[index]}
            autoFocus={index === 0}
            onChange={(value) =>
              setUrls((current) =>
                current.map((url, i) => (i === index ? value : url)),
              )
            }
          />
        ))}
        <div className="wrapped-dialog-actions">
          <button type="button" className="wrapped-btn" onClick={onDismiss}>
            Cancel
          </button>
          <button type="submit" className="wrapped-btn is-primary">
            Save
          </button>
        </div>
      </form>
    </WrappedDialog>
  );
};

export default LinksDialog;
