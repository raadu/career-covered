import { describe, it, expect } from 'vitest';
import { hashRouteRedirectUrl } from '../hashRoutePaths';

const redirect = (href: string, method = 'GET') =>
  hashRouteRedirectUrl(new URL(href), method);

describe('hashRouteRedirectUrl', () => {
  it('redirects /wrapped to its hash route', () => {
    expect(redirect('https://careercovered.com/wrapped')).toBe(
      'https://careercovered.com/#/wrapped',
    );
  });

  it('ignores a trailing slash and keeps the query string', () => {
    expect(redirect('https://careercovered.com/wrapped/?utm=li')).toBe(
      'https://careercovered.com/#/wrapped?utm=li',
    );
  });

  it('redirects HEAD as well as GET, case-insensitively', () => {
    expect(redirect('https://careercovered.com/wrapped', 'head')).toBe(
      'https://careercovered.com/#/wrapped',
    );
  });

  it('leaves non-GET/HEAD requests alone', () => {
    expect(redirect('https://careercovered.com/wrapped', 'POST')).toBeNull();
  });

  it.each(['/', '/faq', '/wrapped/extra', '/wrappedx'])(
    'leaves %s alone',
    (path) => {
      expect(redirect(`https://careercovered.com${path}`)).toBeNull();
    },
  );
});
