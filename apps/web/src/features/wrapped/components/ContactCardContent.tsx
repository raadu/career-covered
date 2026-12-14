import type { CardFormat, ContactCardData } from '../types';
import { AUTHOR_FIELD } from '../utils/cardTexts';
import ContactLinks from './ContactLinks';
import EditableText from './EditableText';
import ContactPhoto from './ContactPhoto';

interface ContactCardContentProps {
  card: ContactCardData;
  format: CardFormat;
}

// Stories stack everything in one column; slides move photo + links right.
const ContactCardContent = ({ card, format }: ContactCardContentProps) => {
  const photo = (
    <ContactPhoto src={card.photoSrc} name={card.name} sticker={card.sticker} />
  );
  const links = <ContactLinks links={card.links} />;
  const isStory = format === 'story';

  return (
    <>
      <div className="content">
        {isStory && photo}
        <span className="kicker">
          <EditableText text={card.kicker} field="kicker" />
        </span>
        <div className="headline">
          <EditableText text={card.headline} field="headline" />
          <br />
          <em>
            <EditableText
              text={card.headlineEmphasis}
              field="headlineEmphasis"
            />
          </em>
        </div>
        {card.name && (
          <p className="role">
            <EditableText text={card.name} field={AUTHOR_FIELD} />
          </p>
        )}
        <p className="tagline">
          <EditableText text={card.tagline} field="tagline" />
        </p>
        {isStory && links}
      </div>
      {!isStory && (
        <div className="contact-side">
          {photo}
          {links}
        </div>
      )}
    </>
  );
};

export default ContactCardContent;
