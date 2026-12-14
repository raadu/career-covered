import { describe, it, expect } from 'vitest';
import { wavyBadgePath } from '../utils/wavyPath';

const OPTIONS = { width: 120, height: 20, waves: 4, amplitude: 3, bulge: 6 };

describe('wavyBadgePath', () => {
  it('draws a closed shape out of curves only', () => {
    const path = wavyBadgePath(OPTIONS);

    expect(path.startsWith('M0 3')).toBe(true);
    expect(path.endsWith('Z')).toBe(true);
    expect(path).not.toMatch(/[LHV]/);
  });

  it('has one curve per wave on each edge plus the two ends', () => {
    const curves = wavyBadgePath(OPTIONS).match(/Q/g) ?? [];

    expect(curves).toHaveLength(OPTIONS.waves * 2 + 2);
  });

  it('bulges the ends past the badge width', () => {
    const path = wavyBadgePath(OPTIONS);

    expect(path).toContain('Q126 10 120 17');
    expect(path).toContain('Q-6 10 0 3');
  });
});
