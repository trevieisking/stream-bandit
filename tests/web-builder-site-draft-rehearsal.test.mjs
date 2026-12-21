import assert from "node:assert/strict";
import { createSessionDraftStore } from "../web-builder-session-draft-store.mjs";

// A fixture for the desired whole-site behavior, not the current live renderer or a publish API.
const base = {
  header: "Channel home", footer: "Existing footer",
  pages: [{ slug:"home", title:"Home", listed:true, body:"Existing episode" }]
};
const key = { ownerId:"fixture-owner", pageKey:"fixture-site" };
const store = createSessionDraftStore();
const view = site => ({
  header:site.header, footer:site.footer,
  menu:site.pages.filter(page=>page.listed).map(page=>page.slug),
  pages:site.pages.map(({slug,body})=>({slug,body}))
});
const oldViewer = view(base);
const draft = structuredClone(base);
draft.header = "New channel banner";
draft.footer = "New footer";
draft.pages[0].body = "New featured episode";
draft.pages.push({slug:"behind-the-scenes",title:"Behind the scenes",listed:false,body:"Bonus episode",form:true});
await store.saveOwned(key,draft);
const preview = await store.readOwned(key);
assert.deepEqual(view(base),oldViewer);
assert.equal(view(preview).header,"New channel banner");
assert.equal(view(preview).footer,"New footer");
assert.equal(view(preview).pages[0].body,"New featured episode");
assert.equal(view(preview).pages[1].slug,"behind-the-scenes");
assert.deepEqual(view(preview).menu,["home"]);
assert.equal(await store.readOwned({...key,ownerId:"other-fixture-owner"}),null);

// Preview's form action is deliberately a fixture with no network dependency.
const rehearsal = { submissions:0, note:"" };
function simulateForm(page, fields) {
  if (!page.form || typeof fields.message !== "string" || !fields.message.trim()) return false;
  rehearsal.note = "Preview only: no submission or upload.";
  rehearsal.submissions++;
  return true;
}
assert.equal(simulateForm(preview.pages[1],{message:""}),false);
assert.equal(simulateForm(preview.pages[1],{message:"Sample response"}),true);
assert.equal(rehearsal.submissions,1);
assert.match(rehearsal.note,/no submission or upload/);
assert.deepEqual(view(base),oldViewer);

// Only the synthetic promotion updates the viewer projection.
const mockPublished = structuredClone(preview);
assert.deepEqual(view(mockPublished),view(preview));
assert.equal(view(mockPublished).pages[0].slug,"home");
assert.deepEqual(oldViewer.menu,["home"]);
console.log("Two-page draft, menu visibility, simulated forms and viewer snapshot fixture passed.");
