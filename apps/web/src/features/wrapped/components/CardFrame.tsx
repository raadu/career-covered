import type { ReactNode } from 'react';
import clsx from 'clsx';
import type { CardArt as CardArtData, CardFormat, Swatch } from '../types';
import { cardThemeStyle } from '../utils/cardUtils';
import CardArt from './CardArt';
import EditableText from './EditableText';
import Watermark from './Watermark';

interface CardFrameProps {
  format: CardFormat;
  label: string;
  accent: Swatch;
  shade: Swatch;
  art: CardArtData;
  title: string;
  year: string;
  footerLabel?: string;
  footerField?: string;
  index?: string;
  variant?: 'contact' | 'promo';
  children: ReactNode;
}

const CardFrame = ({
  format,
  label,
  accent,
  shade,
  art,
  title,
  year,
  footerLabel,
  footerField,
  index,
  variant,
  children,
}: CardFrameProps) => (
  <section
    className={clsx('card', format, variant)}
    style={cardThemeStyle(accent, shade)}
    aria-label={label}
  >
    <CardArt shapes={art[format]} />
    <header className="topbar">
      <span>
        <EditableText text={title} field="title" />
      </span>
      <span className="year">
        <EditableText text={year} field="year" />
      </span>
    </header>
    {children}
    {footerLabel !== undefined && footerField && (
      <footer className="footer">
        {footerLabel && (
          <span>
            <EditableText text={footerLabel} field={footerField} />
          </span>
        )}
        {index && <span className="index">{index}</span>}
      </footer>
    )}
    {variant !== 'promo' && <Watermark />}
  </section>
);

export default CardFrame;
