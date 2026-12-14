// The app uses HashRouter, so its pages live at /#/<route> and there is no
// SPA fallback for real paths. Paths listed here are shareable as plain URLs
// (careercovered.com/wrapped) and redirect to their hash route.
const HASH_ROUTE_PATHS = new Set(['/wrapped']);

const REDIRECTABLE_METHODS = new Set(['GET', 'HEAD']);

/**
 * Returns the hash-route URL to redirect to, or null to serve the request as
 * is. A trailing slash is ignored and the query string is kept.
 */
export function hashRouteRedirectUrl(url: URL, method: string): string | null {
  if (!REDIRECTABLE_METHODS.has(method.toUpperCase())) return null;

  const path = url.pathname.replace(/\/+$/, '');
  if (!HASH_ROUTE_PATHS.has(path)) return null;

  return `${url.origin}/#${path}${url.search}`;
}
