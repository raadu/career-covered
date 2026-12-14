import clsx from 'clsx';
import type { CardFormat, StatCardData } from '../types';
import EditableText from './EditableText';
import HeroText from './HeroText';
import StatCardBody from './StatCardBody';

interface StatCardContentProps {
  card: StatCardData;
  format: CardFormat;
}

// Stories stack the stats under the headline; slides pin them to the right.
const StatCardContent = ({ card, format }: StatCardContentProps) => {
  const body = <StatCardBody body={card.body} />;

  return (
    <>
      <div className={clsx('content', card.body.kind === 'list' && 'has-list')}>
        <span className="kicker">
          <EditableText text={card.kicker} field="kicker" />
        </span>
        <HeroText
          text={card.hero}
          fit={card.fitHero}
          format={format}
          isMonth={card.body.kind === 'chart'}
        />
        {card.heroLabel !== undefined && (
          <p className="hero-label">
            <EditableText text={card.heroLabel} field="heroLabel" />
          </p>
        )}
        {card.note && (
          <p className="note">
            <EditableText text={card.note.text} field="note.text" />
            <br />
            <b>
              <EditableText text={card.note.emphasis} field="note.emphasis" />
            </b>
          </p>
        )}
        {format === 'story' && body}
      </div>
      {format === 'slide' && body}
    </>
  );
};

export default StatCardContent;
