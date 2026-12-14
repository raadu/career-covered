interface WavyBadgeOptions {
  width: number;
  height: number;
  waves: number;
  amplitude: number;
  bulge: number;
}

// A badge outline with wavy top and bottom edges and bulging ends. Nothing
// in it is a straight line, so it can't be covered or cut out neatly.
export const wavyBadgePath = ({
  width,
  height,
  waves,
  amplitude,
  bulge,
}: WavyBadgeOptions) => {
  const step = width / waves;
  const top = Array.from({ length: waves }, (_, index) => {
    const peak = index % 2 === 0 ? 0 : amplitude * 2;
    return `Q${step * index + step / 2} ${peak} ${step * (index + 1)} ${amplitude}`;
  });
  const bottom = Array.from({ length: waves }, (_, index) => {
    const x = width - step * index;
    const trough = index % 2 === 0 ? height : height - amplitude * 2;
    return `Q${x - step / 2} ${trough} ${x - step} ${height - amplitude}`;
  });

  return [
    `M0 ${amplitude}`,
    ...top,
    `Q${width + bulge} ${height / 2} ${width} ${height - amplitude}`,
    ...bottom,
    `Q${-bulge} ${height / 2} 0 ${amplitude}`,
    'Z',
  ].join('');
};
