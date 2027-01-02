import assert from "node:assert/strict";
import { createDraftWorkflow } from "../web-builder-draft-workflow.mjs";

const scope = { ownerId: "creator-a", pageKey: "page-one" };
let actor = { id: "creator-a", eligible: true, status: "active" };
let live = { revision: "live-1", title: "Existing live page" };
let saved, previous, writeCount = 0, publishCalls = 0;
const workflow = createDraftWorkflow({
  authenticate: async () => actor,
  drafts: {
    async saveOwned(key, edit) {
      assert.deepEqual(key, scope);
      saved = { revision: "draft-" + (++writeCount), ...edit };
      return structuredClone(saved);
    },
    async readOwned(key) { assert.deepEqual(key, scope); return structuredClone(saved); }
  },
  publication: {
    async publishOwnedRevision(key, args) {
      assert.deepEqual(key, scope);
      publishCalls++;
      if (saved?.revision !== args.draftRevision || live?.revision !== args.expectedLiveRevision) {
        throw new Error("Revision changed.");
      }
      previous = live;
      live = { ...structuredClone(saved), revision: "live-2" };
      return structuredClone(live);
    }
  }
});
const edit = { title: "New draft", slug: "new-draft", blocks: [{ text: "draft only" }], status: "published" };
const first = await workflow.saveDraft(scope, edit);
assert.equal(first.status, undefined);
assert.equal(live.title, "Existing live page");
assert.equal(publishCalls, 0);
edit.blocks[0].text = "mutated outside save";
assert.equal((await workflow.previewDraft(scope)).blocks[0].text, "draft only");
await assert.rejects(workflow.publish(scope, { draftRevision: first.revision }), /confirm/);
await assert.rejects(workflow.publish(scope, { confirmed: true, draftRevision: first.revision }), /confirm/);
await assert.rejects(workflow.saveDraft(scope, { ...edit, slug: "../other" }), /Invalid/);
for (const denied of [null, { id: "creator-b", status: "active", eligible: true },
  { id: "creator-a", status: "limited", eligible: true },
  { id: "creator-a", status: "active", eligible: false }]) {
  actor = denied;
  await assert.rejects(workflow.previewDraft(scope), /access/);
  await assert.rejects(workflow.saveDraft(scope, edit), /access/);
  await assert.rejects(workflow.publish(scope, { confirmed: true, draftRevision: first.revision, expectedLiveRevision: "live-1" }), /access/);
}
actor = { id: "creator-a", eligible: true, status: "active" };
const second = await workflow.saveDraft(scope, { ...edit, title: "Reviewed" });
await assert.rejects(workflow.publish(scope, { confirmed: true, draftRevision: first.revision, expectedLiveRevision: "live-1" }), /Revision changed/);
await assert.rejects(workflow.publish(scope, { confirmed: true, draftRevision: second.revision, expectedLiveRevision: "older" }), /Revision changed/);
assert.equal(live.title, "Existing live page");
assert.equal((await workflow.publish(scope, { confirmed: true, draftRevision: second.revision, expectedLiveRevision: "live-1" })).title, "Reviewed");
assert.equal(previous.title, "Existing live page");
assert.equal(writeCount, 2);
console.log("Draft isolation, owner checks, explicit publish, stale revisions and rollback fixture passed.");
