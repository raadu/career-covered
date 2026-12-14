import { describe, it, expect } from 'vitest';
import { qrMatrix, qrTarget } from '../utils/qrCode';

describe('qrTarget', () => {
  it('adds https to a bare link so scanners open it', () => {
    expect(qrTarget('linkedin.com/in/ada')).toBe('https://linkedin.com/in/ada');
    expect(qrTarget('  ada.dev ')).toBe('https://ada.dev');
  });

  it('keeps a link that already has a scheme', () => {
    expect(qrTarget('http://ada.dev')).toBe('http://ada.dev');
    expect(qrTarget('mailto:ada@ada.dev')).toBe('mailto:ada@ada.dev');
  });
});

describe('qrMatrix', () => {
  it('builds a square code as one path of unit modules', () => {
    const { size, path } = qrMatrix('ada.dev');

    expect(size).toBeGreaterThanOrEqual(21);
    expect((size - 17) % 4).toBe(0);
    expect(path).toMatch(/^(M\d+ \d+h1v1h-1z)+$/);
  });

  it('is stable for a link and differs between links', () => {
    expect(qrMatrix('ada.dev')).toEqual(qrMatrix('ada.dev'));
    expect(qrMatrix('ada.dev').path).not.toBe(qrMatrix('grace.dev').path);
  });

  it('encodes the scheme-less and full forms of a link the same way', () => {
    expect(qrMatrix('ada.dev')).toEqual(qrMatrix('https://ada.dev'));
  });

  it('handles non-ASCII and long links', () => {
    expect(() => qrMatrix('ada.dev/café')).not.toThrow();
    expect(() => qrMatrix(`ada.dev/${'a'.repeat(270)}`)).not.toThrow();
  });
});
