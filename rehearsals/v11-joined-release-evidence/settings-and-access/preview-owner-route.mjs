import { createOwnerPreflight } from "./owner-preflight.mjs";

const route = "/v11/api/owner-preflight";
const reject = (status) => Response.json({ ready: false }, {
  status, headers: { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" }
});

// Workerd may expose an empty POST as a readable stream rather than null.
async function emptyBody(request) {
  const length = request.headers.get("content-length");
  if (length !== null && length !== "0") return false;
  if (request.body === null) return true;
  const reader = request.body.getReader();
  let timer;
  try {
    const result = await Promise.race([
      reader.read(),
      new Promise(resolve => { timer = setTimeout(() => resolve(null), 1000); })
    ]);
    return result?.done === true;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
    void reader.cancel().catch(() => {});
  }
}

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
      if (!(await emptyBody(request))) return reject(400);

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
