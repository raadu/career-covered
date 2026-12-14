import clsx from 'clsx';
import { useCardEditor } from '../context/CardEditingContext';
import type { ContactLink } from '../types';
import QrCode from './QrCode';

interface ContactLinksProps {
  links: ContactLink[];
}

const LinkBody = ({ link }: { link: ContactLink }) =>
  link.url ? (
    <>
      <QrCode url={link.url} label={link.label} />
      <div>
        <small>{link.label}</small>
        <b>{link.url}</b>
      </div>
    </>
  ) : (
    <small>+ Add {link.label}</small>
  );

// An empty link is left off the card. On the open card it stays as a faint
// "Add" box, so the links popup can still be reached.
const ContactLinks = ({ links }: ContactLinksProps) => {
  const editor = useCardEditor();
  const shown = editor ? links : links.filter((link) => link.url);
  if (shown.length === 0) return null;

  return (
    <div className="links">
      {shown.map((link) => {
        const className = clsx(
          'link',
          link.highlighted && 'alt',
          !link.url && 'is-empty',
        );
        return editor ? (
          <button
            key={link.label}
            type="button"
            className={className}
            aria-label={`Edit links (${link.label}: ${link.url || 'empty'})`}
            onClick={editor.editLinks}
          >
            <LinkBody link={link} />
          </button>
        ) : (
          <div key={link.label} className={className}>
            <LinkBody link={link} />
          </div>
        );
      })}
    </div>
  );
};

export default ContactLinks;
