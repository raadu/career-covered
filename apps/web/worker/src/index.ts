import { canonicalRedirectUrl } from "./canonicalHost";
import { hashRouteRedirectUrl } from "./hashRoutePaths";

export default {
  async fetch(
    request: Request,
    env: { ASSETS: Fetcher; BACKEND_URL?: string; CANONICAL_HOST?: string },
  ) {
    const url = new URL(request.url);

    // ─── www → apex, so browser storage lives in one origin ───
    const canonicalUrl = canonicalRedirectUrl(
      url,
      request.method,
      env.CANONICAL_HOST,
    );
    if (canonicalUrl) return Response.redirect(canonicalUrl, 301);

    // ─── Shareable plain paths → their hash route ───
    const hashRouteUrl = hashRouteRedirectUrl(url, request.method);
    if (hashRouteUrl) return Response.redirect(hashRouteUrl, 301);

    // ─── API / Auth requests → proxy to NestJS backend ───
    // (Includes /api/generate — the backend is the only place that calls
    // Groq, so rate-limiting and request validation always apply.)
    if (
      url.pathname.startsWith("/api/") ||
      url.pathname.startsWith("/auth/")
    ) {
      const backendUrl = env.BACKEND_URL ?? "http://localhost:3000";
      const backendReq = new Request(
        `${backendUrl}${url.pathname}${url.search}`,
        {
          method: request.method,
          headers: request.headers,
          body: request.body,
          // Without this, fetch() follows redirects itself (e.g. the
          // Google OAuth 302) and returns the followed-to response body
          // under this origin instead of forwarding the redirect to the
          // browser, breaking the /auth/google flow.
          redirect: "manual",
        },
      );
      return fetch(backendReq);
    }

    // ─── Static assets ────────────────────────────────────────
    return env.ASSETS.fetch(request);
  },
};
