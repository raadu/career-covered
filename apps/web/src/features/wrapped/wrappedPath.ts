export const WRAPPED_PATH = '/wrapped';

type PageLocation = Pick<Location, 'pathname' | 'search' | 'hash'>;

// HashRouter only reads the hash, so a plain /wrapped visit would land on the
// home page. Hosts that serve index.html for unknown paths (Vite dev, nginx)
// reach the app with that path intact; this maps it onto the hash route.
export const wrappedHashRouteUrl = ({
  pathname,
  search,
  hash,
}: PageLocation): string | null => {
  if (hash || pathname.replace(/\/+$/, '') !== WRAPPED_PATH) return null;
  return `/#${WRAPPED_PATH}${search}`;
};
