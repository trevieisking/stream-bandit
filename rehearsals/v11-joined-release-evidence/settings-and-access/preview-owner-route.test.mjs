import test from "node:test";
import assert from "node:assert/strict";
import { wrapPreviewOwnerRoute } from "./preview-owner-route.mjs";
const origin = "https://preview.example";
const path = "/v11/api/owner-preflight";
const bindings = { SBV11_OWNER_PREFLIGHT_ENABLED:"true", SBV11_SUPABASE_URL:"https://fixture.supabase.co",
  SBV11_SUPABASE_PUBLISHABLE_KEY:"sb_publishable_fixture" };
const fixtureId = "aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa";
function factory() {
  const state = { calls: [], existing: [], role: true, status: "active" };
  const worker = wrapPreviewOwnerRoute({fetch(request, env, ctx) {
    state.existing.push([new URL(request.url).pathname, env, ctx]);
    return new Response("original preview");
  }}, { expectedOrigin: origin, fetcher: async (url, init) => {
    const p = new URL(url).pathname;
    state.calls.push(p);
    assert.equal(init.headers.authorization, "Bearer fixture.owner.session");
    assert.equal(init.headers.apikey, bindings.SBV11_SUPABASE_PUBLISHABLE_KEY);
    if (p === "/auth/v1/user") return Response.json({ id:fixtureId, is_anonymous:false });
    if (p.endsWith("/sb_is_owner")) return Response.json(state.role);
    return Response.json([{ id:fixtureId, account_status:state.status }]);
  }});
  const request = ({url = origin + path, method = "POST", from = origin, token = "Bearer fixture.owner.session",
    body, duplex, env = bindings, ctx} = {}) => worker.fetch(new Request(url, {
    method, headers: { ...(from ? { origin: from } : {}), authorization: token }, body, duplex
  }), env, ctx);
  return { request, state };
}
test("preview root and styles preserve the existing Worker and context", async () => {
  const r = factory(), ctx = { marker:true };
  for (const p of ["/","/studio.css","/studio.mjs","/v11","/v11/api/fixture-transfer"]) {
    assert.equal(await (await r.request({url: origin+p, method:"GET", ctx})).text(), "original preview");
    assert.deepEqual(r.state.existing.at(-1), [p,bindings,ctx]);
  }
  assert.equal(r.state.calls.length,0);
});
test("untrusted host, origin, method, query and body are rejected before Auth", async () => {
  const r = factory();
  for (const [args,status] of [[{url:"https://other.example"+path},404],[{url:origin+path+"?test=1"},404],
    [{from:"https://other.example"},403],[{from:""},403],[{method:"GET"},405],[{body:"{}"},400]]) {
    assert.equal((await r.request(args)).status,status);
  }
  assert.equal(r.state.calls.length,0);
});
test("the deployable draft stays off without explicit configured bindings", async () => {
  const r = factory();
  assert.equal((await r.request({env:{}})).status,503);
  assert.equal(r.state.calls.length,0);
});
test("Site reachability is not an app session; results are never cached", async () => {
  const r = factory();
  assert.equal((await r.request({token:""})).status,401);
  assert.equal(r.state.calls.length,0);
  const pass = await r.request();
  assert.equal(pass.status,200);
  assert.equal(pass.headers.get("cache-control"),"private, no-store");
  assert.equal(pass.headers.has("access-control-allow-origin"),false);
  assert.deepEqual(await pass.json(),{ready:true});
  r.state.role = false;
  const deny = await r.request();
  assert.equal(deny.status,403);
  assert.deepEqual(await deny.json(),{ready:false});
  assert.equal(r.state.calls.length,5);
});

test("empty POST represented as a stream is accepted; a nonempty stream is rejected", async () => {
  const r = factory();
  const empty = new ReadableStream({start(controller) { controller.close(); }});
  const data = new ReadableStream({start(controller) { controller.enqueue(new Uint8Array([1])); controller.close(); }});
  const send = (body) => r.request({body, duplex:"half"});
  assert.equal((await send(empty)).status,200);
  assert.equal((await send(data)).status,400);
  assert.equal(r.state.calls.length,3);
});
