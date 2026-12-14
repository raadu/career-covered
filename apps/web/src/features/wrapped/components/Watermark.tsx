import { WATERMARK_TEXT } from '../constants';
import { wavyBadgePath } from '../utils/wavyPath';

const WIDTH = 600;
const HEIGHT = 60;
const BULGE = 18;
const SHAPE = wavyBadgePath({
  width: WIDTH,
  height: HEIGHT,
  waves: 12,
  amplitude: 5,
  bulge: BULGE,
});

// Printed under the footer of every card, tilted, on a wavy badge.
const Watermark = () => (
  <div className="watermark">
    <svg
      className="watermark-shape"
      viewBox={`${-BULGE} 0 ${WIDTH + BULGE * 2} ${HEIGHT}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d={SHAPE} />
    </svg>
    <span className="watermark-text">{WATERMARK_TEXT}</span>
  </div>
);

export default Watermark;
