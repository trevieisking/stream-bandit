import { createOwnerPreflight } from "./owner-preflight.mjs";

const route = "/v11/api/owner-preflight";
const reject = (status) => Response.json({ ready: false }, {
  status, headers: { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" }
});

// Place this behind the platform's private Site audience, not on the V7 domain.
// Host and Origin are routing checks, never substitutes for session verification.
export function wrapPreviewOwnerRoute(existingPreview, { expectedOrigin, fetcher = fetch } = {}) {
  if (typeof existingPreview?.fetch !== "function") throw TypeError("Missing preview worker");
  return {
    async fetch(request, env, ctx) {
      const url = new URL(request.url);
      if (url.pathname !== route) return existingPreview.fetch(request, env, ctx);
      if (!expectedOrigin?.startsWith("https://") || url.origin !== expectedOrigin || url.search) return reject(404);
      if (request.method !== "POST") return reject(405);
      if (request.headers.get("origin") !== expectedOrigin) return reject(403);
      if (request.body !== null) return reject(400);

      const response = await createOwnerPreflight({
        enabled: env?.SBV11_OWNER_PREFLIGHT_ENABLED === "true",
        projectUrl: env?.SBV11_SUPABASE_URL,
        publishableKey: env?.SBV11_SUPABASE_PUBLISHABLE_KEY,
        fetcher
      })(request);
      response.headers.set("Cache-Control", "private, no-store");
      return response;
    }
  };
}
