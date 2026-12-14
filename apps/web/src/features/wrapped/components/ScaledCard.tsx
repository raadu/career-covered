import type { ReactNode } from 'react';
import { CARD_SIZE } from '../constants';
import type { CardFormat } from '../types';
import { useScaleToFit } from '../hooks/useScaleToFit';

interface ScaledCardProps {
  format: CardFormat;
  children: ReactNode;
}

// Cards are designed at full export resolution; this shrinks one to its cell.
const ScaledCard = ({ format, children }: ScaledCardProps) => {
  const { width, height } = CARD_SIZE[format];
  const { ref, scale } = useScaleToFit<HTMLDivElement>(width);

  return (
    <div
      ref={ref}
      className="scaled-card"
      style={{ aspectRatio: `${width} / ${height}` }}
    >
      <div
        className="scaled-card-inner"
        style={{
          transform: `scale(${scale})`,
          visibility: scale ? 'visible' : 'hidden',
        }}
      >
        {children}
      </div>
    </div>
  );
};

export default ScaledCard;
