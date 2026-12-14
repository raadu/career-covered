import { describe, it, expect } from 'vitest';
import { wrappedHashRouteUrl } from '../wrappedPath';

const at = (pathname: string, search = '', hash = '') =>
  wrappedHashRouteUrl({ pathname, search, hash });

describe('wrappedHashRouteUrl', () => {
  it('maps /wrapped to its hash route', () => {
    expect(at('/wrapped')).toBe('/#/wrapped');
  });

  it('ignores a trailing slash and keeps the query string', () => {
    expect(at('/wrapped/', '?utm=li')).toBe('/#/wrapped?utm=li');
  });

  it('leaves a URL that already has a hash route alone', () => {
    expect(at('/wrapped', '', '#/faq')).toBeNull();
  });

  it.each(['/', '/faq', '/wrapped/extra'])('leaves %s alone', (path) => {
    expect(at(path)).toBeNull();
  });
});
