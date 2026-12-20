// Draft only: read-only guard using the caller's Stream Bandit session.
// No service role, Mux tokens, uploads or playback URLs on this route.
const UUID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const PROJECT = /^https:\/\/[a-z0-9]+\.supabase\.co$/;
const publishable = /^sb_publishable_[A-Za-z0-9_-]+$/;
const bearer = /^Bearer ([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/i;
const json = (status, value) => Response.json(value, {
  status, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" }
});

export function createOwnerPreflight({ projectUrl, publishableKey, enabled = false, fetcher = fetch } = {}) {
  return async (request) => {
    if (!enabled || !PROJECT.test(projectUrl) || !publishable.test(publishableKey)) {
      return json(503, { ready: false });
    }
    if (request.method !== "POST") return json(405, { ready: false });
    const authorization = request.headers.get("authorization") ?? "";
    if (authorization.length > 8192 || !bearer.test(authorization)) return json(401, { ready: false });

    const signal = AbortSignal.timeout(6000);
    const headers = { authorization, apikey: publishableKey, accept: "application/json" };
    const call = (path, options = {}) => fetcher(projectUrl + path, {
      headers, signal, redirect: "error", cache: "no-store", ...options
    });
    try {
      const auth = await call("/auth/v1/user");
      if (auth.status === 401 || auth.status === 403) return json(401, { ready: false });
      if (!auth.ok) return json(503, { ready: false });
      const user = await auth.json();
      if (!UUID.test(user?.id ?? "") || user?.is_anonymous !== false) return json(401, { ready: false });

      const owner = await call("/rest/v1/rpc/sb_is_owner", {
        method: "POST",
        headers: { ...headers, "content-type": "application/json" },
        body: "{}"
      });
      if (!owner.ok) return json(503, { ready: false });
      if ((await owner.json()) !== true) return json(403, { ready: false });

      const query = new URLSearchParams({ select: "id,account_status", id: "eq." + user.id, limit: "2" });
      const profile = await call("/rest/v1/sb_profiles?" + query);
      if (!profile.ok) return json(503, { ready: false });
      const rows = await profile.json();
      if (!Array.isArray(rows) || rows.length !== 1 ||
          rows[0]?.id !== user.id || rows[0]?.account_status !== "active") return json(403, { ready: false });

      return json(200, { ready: true });
    } catch {
      return json(503, { ready: false });
    }
  };
}
