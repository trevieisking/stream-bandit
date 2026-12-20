import test from "node:test";
import assert from "node:assert/strict";
import { createOwnerPreflight } from "./owner-preflight.mjs";

const projectUrl = "https://fixture.supabase.co";
const publishableKey = "sb_publishable_fixture";
const id = "aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa";
const ownerSession = "Bearer fixture.owner.session";

function rig(config = {}) {
  const state = { active: "active", owner: true, anonymous: false, ...config.state };
  const calls = [];
  const fetcher = async (url, init) => {
    const u = new URL(url);
    assert.equal(u.origin, projectUrl);
    assert.equal(init.headers.apikey, publishableKey);
    assert.equal(init.headers.authorization, ownerSession);
    assert.equal(init.redirect, "error");
    calls.push(u.pathname);
    if (u.pathname === "/auth/v1/user") {
      if (state.authError) return Response.json({}, { status: state.authError });
      return Response.json({ id, is_anonymous: state.anonymous, user_metadata: { role: "owner" } });
    }
    if (u.pathname.endsWith("/sb_is_owner")) {
      assert.equal(init.method, "POST");
      assert.equal(init.body, "{}");
      if (state.providerFailure) throw Error("fixture internal detail");
      return Response.json(state.owner);
    }
    assert.equal(u.pathname, "/rest/v1/sb_profiles");
    assert.equal(u.searchParams.get("id"), "eq." + id);
    assert.equal(u.searchParams.get("select"), "id,account_status");
    return Response.json(state.rows ?? [{ id, account_status: state.active }]);
  };
  const handle = createOwnerPreflight({ projectUrl, publishableKey, enabled: true, fetcher, ...config.options });
  const request = (auth = ownerSession, method = "POST") => handle(new Request("https://preview.example/v11/owner-preflight", {
    method, headers: { authorization: auth, "x-sb-role": "owner" }
  }));
  return { request, state, calls };
}
test("authorized active owner gets only a fresh readiness boolean", async () => {
  const r = rig(), response = await r.request();
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.deepEqual(await response.json(), { ready: true });
  assert.equal(r.calls.length, 3);
});
test("no session, wrong method, disabled route and wrong key never call provider", async () => {
  const r = rig();
  assert.equal((await r.request("")).status, 401);
  assert.equal((await r.request(ownerSession, "GET")).status, 405);
  const off = rig({ options: { enabled: false } });
  const wrong = rig({ options: { publishableKey: "sb_secret_fixture" } });
  assert.equal((await off.request()).status, 503);
  assert.equal((await wrong.request()).status, 503);
  assert.deepEqual([...r.calls, ...off.calls, ...wrong.calls], []);
});
test("invalid or anonymous session stops before checking role", async () => {
  for (const state of [{ authError: 401 }, { anonymous: true }]) {
    const r = rig({ state });
    assert.equal((await r.request()).status, 401);
    assert.deepEqual(r.calls, ["/auth/v1/user"]);
  }
});
test("owner flag is only trusted from a strict database boolean", async () => {
  for (const owner of [false, "true", null]) {
    const r = rig({ state: { owner } });
    assert.equal((await r.request()).status, 403);
    assert.equal(r.calls.length, 2);
  }
});
test("repeat request sees account suspension or revoked owner role", async () => {
  const r = rig();
  assert.equal((await r.request()).status, 200);
  r.state.active = "suspended";
  assert.equal((await r.request()).status, 403);
  r.state.active = "active";
  r.state.owner = false;
  assert.equal((await r.request()).status, 403);
});
test("missing, mismatched, duplicate and unconfirmed profiles are denied", async () => {
  for (const rows of [[], [{ id: "bbbbbbbb-bbbb-4bbb-bbbb-bbbbbbbbbbbb", account_status: "active" }],
    [{ id, account_status: "active" }, { id, account_status: "active" }], [{ id }]]) {
    assert.equal((await rig({ state: { rows } }).request()).status, 403);
  }
});
test("provider failures do not return internal details", async () => {
  const response = await rig({ state: { providerFailure: true } }).request();
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { ready: false });
});
