// Diagnostic branch only. No database/provider bindings, live traffic or stored sessions.
import vinext from "vinext/server/fetch-handler";

const internalPrefix = "/__aerotech_diag_public__/";
const blockHeaders = [
  "authorization", "rsc", "next-router-state-tree",
  "next-router-prefetch", "next-router-segment-prefetch", "next-url",
  "next-action", "x-nextjs-data", "purpose", "sec-purpose", "range",
  "x-middleware-subrequest", "x-vinext-interception-context", "x-vinext-interception-id",
  "x-vinext-mounted-slots", "x-vinext-rsc-render-mode", "x-vinext-rsc-state-fingerprint",
];
const protectedHeaders = [
  "content-security-policy", "permissions-policy", "referrer-policy",
  "strict-transport-security", "x-content-type-options", "x-frame-options",
];
function getAnonymousVariant(req: Request, url: URL) {
  if (!["GET", "HEAD"].includes(req.method) || blockHeaders.some(name => req.headers.has(name))) return null;
  const cookie = req.headers.get("cookie");
  // Only the app's display preferences cookie, with the same encoding emitted by Next's serializer.
  // No unknown, malformed, duplicate or session cookie is ever sent down the anonymous path.
  if (cookie !== null && (cookie.length > 1024 || !/^aerotech_consent=(?:[a-zA-Z0-9_.~-]|%[a-fA-F0-9]{2})+$/.test(cookie))) return null;
  const mode = req.headers.get("sec-fetch-mode"), dest = req.headers.get("sec-fetch-dest");
  // undici/curl diagnostics have no browser destination; browser script fetches set "empty".
  if ((mode && mode !== "navigate" && !(mode === "cors" && !dest)) || (dest && dest !== "document")) return null;
  if (url.pathname === "/pricing" && url.search === "") return "pricing.html";
  if (url.pathname === "/auth/login" && url.search === "?role=employer") return "employer-login.html";
  return null;
}
type StageEnv = Parameters<typeof vinext.fetch>[1] & {
  ASSETS?: { fetch: (request: Request) => Promise<Response> };
  PAYSTACK_SECRET_KEY?: string;
  DATABASE_URL?: string;
};
export default {
  ...vinext,
  async fetch(req: Request, env: StageEnv, ctx: Parameters<typeof vinext.fetch>[2]) {
    const url = new URL(req.url);
    if (url.pathname.startsWith(internalPrefix)) return new Response("Not Found", {status:404});
    // Snapshots were produced without secrets and must NEVER misrepresent active payment capabilities.
    const candidate = getAnonymousVariant(req, url);
    const variant = candidate === "pricing.html" && env.PAYSTACK_SECRET_KEY?.startsWith("sk_live_") ? null : candidate;
    if (variant && env.ASSETS) {
      try {
        url.pathname = internalPrefix + variant;
        url.search = "";
        const page = await env.ASSETS.fetch(new Request(url, {method:req.method}));
        if (page.status === 200 && /^text\/html\b/i.test(page.headers.get("content-type") || "") &&
            !page.headers.has("set-cookie") && protectedHeaders.every(name => page.headers.has(name))) {
          const headers = new Headers(page.headers);
          // No shared navigation cache: only immutable, credential-free, build-specific asset bytes.
          headers.set("cache-control","private, no-store");
          headers.set("vary","Cookie, Authorization, RSC, Next-Router-State-Tree, Next-Router-Prefetch, Next-Url");
          headers.set("x-aerotech-staging-path","anonymous-static");
          headers.delete("etag");
          return new Response(req.method === "HEAD" ? null : page.body, {status:200,headers});
        }
      } catch { /* Fall back to normal rendering, never stale/user-specific HTML. */ }
    }
    return vinext.fetch(req, env, ctx);
  }
};
