import assert from "node:assert/strict";
import { mountPublishedMuxPicker } from "../web-builder-published-mux-picker.mjs";
import { createStudioVideoDraft } from "../web-builder-studio-video-draft.mjs";
class Element {
  children = []; listeners = {}; textContent = "";
  constructor(doc) { this.ownerDocument = doc; }
  setAttribute() {}
  replaceChildren(...children) { this.children = children; }
  append(child) { this.children.push(child); }
  addEventListener(name, f) { this.listeners[name] = f; }
  async click() { return this.listeners.click(); }
}
const doc = { createElement() { return new Element(doc); } };
const root = new Element(doc);
const owner = "1b56f760-78c9-4453-b28b-88ad1de0e001";
const other = "2b56f760-78c9-4453-b28b-88ad1de0e001";
const movieId = "3b56f760-78c9-4453-b28b-88ad1de0e001";
const makeRow = (id, user, title, status = "published") => ({ id,owner_id:user,title,status,source_type:"mux" });
let gate = { checked:true, allowed:true, userId:owner };
let verified = owner, calls = 0, picked = [];
let rows = [makeRow(movieId,owner,"My video"),makeRow(other,other,"Not mine")];
let pending;
const builder = { select(){return this},eq(){return this},or(){return this},order(){return this},limit(){return pending || Promise.resolve({data:rows});} };
const client = {auth:{ getUser:async()=>({data:{user:{id:verified}}}) },from(){calls++;return builder;}};
const studio = createStudioVideoDraft({title:"Sample page",hasForm:true});
const app = mountPublishedMuxPicker(root,{client,getGate:()=>gate,onChoose:(r,fresh)=>{
  const staged = studio.stageFeatured(r,fresh);
  if (staged) picked.push(r);
  return staged;
}});
const choices = () => root.children[3].children.map(li=>li.children[0]);
await app.load();
assert.deepEqual(choices().map(x=>x.textContent),["My video"]);
rows = [makeRow(movieId,owner,"Renamed before selection")];
await choices()[0].click();
assert.equal(choices()[0].textContent,"Renamed before selection");
assert.deepEqual(picked,[{kind:"published-movie",movieId}]);
const activeLibrary = {state:"ready",items:[{movieId,title:"Renamed before selection"}]};
assert.deepEqual(studio.viewDraft(activeLibrary).featuredVideo,{movieId,title:"Renamed before selection"});
assert.equal(studio.viewUnchangedBaseline(activeLibrary).featuredVideo,null);
rows = [makeRow(movieId,owner,"My video","draft")];
await choices()[0].click();
assert.equal(choices().length,0);
assert.equal(picked.length,1);
gate = { ...gate, userId:other };
const before = calls;
await app.load();
assert.equal(calls,before);
gate = { ...gate, userId:owner };
rows = [makeRow(movieId,owner,"My video")];
let resolve;
pending = new Promise(r=>{resolve=r;});
const loading = app.load();
gate = { ...gate, allowed:false };
resolve({data:rows});
await loading;
assert.equal(choices().length,0);
assert.match(root.children[1].textContent,/access changed/);
app.dispose();
assert.equal(root.children.length,0);
console.log("Picker selection, publication recheck, owner mismatch and account-change fixtures passed.");
