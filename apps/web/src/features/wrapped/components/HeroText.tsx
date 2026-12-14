import clsx from 'clsx';
import { useThemeId } from '../context/ThemeContext';
import type { CardFormat } from '../types';
import { useFitText } from '../hooks/useFitText';
import EditableText from './EditableText';
import MonthPickText from './MonthPickText';

interface HeroTextProps {
  text: string;
  fit: boolean;
  format: CardFormat;
  isMonth?: boolean;
}

const HeroText = ({ text, fit, format, isMonth = false }: HeroTextProps) => {
  // The theme changes the font, so fitted text must re-measure.
  const theme = useThemeId();
  const ref = useFitText<HTMLDivElement>(fit, `${theme}:${format}:${text}`);

  return (
    <div
      ref={ref}
      className={clsx('hero', fit && 'fit', text.includes('\n') && 'multiline')}
    >
      {isMonth ? (
        <MonthPickText text={text} />
      ) : (
        <EditableText text={text} field="hero" multiline />
      )}
    </div>
  );
};

export default HeroText;
