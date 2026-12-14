import type { ArtShape } from '../types';
import { artShapeStyle } from '../utils/cardUtils';

interface CardArtProps {
  shapes: ArtShape[];
}

const CardArt = ({ shapes }: CardArtProps) => (
  <div className="art" aria-hidden="true">
    {shapes.map((shape, index) => (
      <div key={index} className={shape.kind} style={artShapeStyle(shape)} />
    ))}
  </div>
);

export default CardArt;
