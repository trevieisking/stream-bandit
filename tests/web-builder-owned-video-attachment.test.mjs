import test from "node:test";
import assert from "node:assert/strict";
import { createDraftWorkflow } from "../web-builder-draft-workflow.mjs";
import { createSessionDraftStore } from "../web-builder-session-draft-store.mjs";

// Synthetic session-only acceptance. No existing sites, player, network, or database ports.
const ids = {a:"11111111-1111-1111-1111-111111111111",b:"22222222-2222-2222-2222-222222222222",c:"33333333-3333-3333-3333-333333333333",other:"44444444-4444-4444-4444-444444444444"};
const owner={id:"fixture-one",eligible:true,status:"active"}, second={...owner,id:"fixture-two"};
const key = {ownerId: owner.id,pageKey:"site-one/home"};
const subpage = {...key,pageKey:"site-one/about"};
const otherKey = {ownerId:second.id,pageKey:key.pageKey};
const video = movieId => ({kind:"published-movie",movieId});
const initial = {title:"Fictional site",slug:"home",blocks:[video(ids.a),video(ids.b)]};

async function fixture(){
 const backing=createSessionDraftStore();let actor=owner;const published=structuredClone(initial),mounts=[],resolved=[];
 const library=new Map([[ids.a,{ownerId:owner.id,title:"First",published:true}],[ids.b,{ownerId:owner.id,title:"Second",published:true}],[ids.c,{ownerId:owner.id,title:"Third",published:true}],[ids.other,{ownerId:second.id,title:"Other",published:true}]]);
 const eligible=(ownerId,id)=>library.get(id)?.ownerId===ownerId&&library.get(id)?.published===true;
 const openWorkflow=()=>createDraftWorkflow({authenticate:async()=>actor,drafts:backing,publication:{async publishOwnedRevision(){throw Error("Publication unavailable in fixture");}}});
 const original=await openWorkflow().saveDraft(key,initial);
 await openWorkflow().saveDraft(subpage,{slug:"about",title:"About",blocks:[]});
 actor=second;await openWorkflow().saveDraft(otherKey,{slug:"home",title:"Other site",blocks:[]});actor=owner;
 async function change(route,expected,index,reference){
  const originalScope={...route},flow=openWorkflow(),identity=actor;
  const latest=await flow.previewDraft(originalScope);
  assert.equal(latest?.revision,expected,"Stale or wrong page revision");
  assert(Number.isInteger(index)&&index>=0&&index<latest.blocks.length);
  assert.deepEqual(Object.keys(reference).sort(),["kind","movieId"]);
  assert(reference.kind==="published-movie"&&eligible(identity.id,reference.movieId),"Unavailable owned video");
  assert.equal((await flow.previewDraft(originalScope))?.revision,expected,"Stale or wrong page revision");
  const blocks=latest.blocks.map((block,i)=>i===index?video(reference.movieId):block);
  assert.equal(actor,identity,"Account changed");
  return flow.saveDraft(originalScope,{...latest,blocks});
 }
 let player=null;
 function renderPrivate(page,ownerId){
  return page.blocks.map((entry,idx)=>({index:idx,movieId:entry.movieId,placeholder:eligible(ownerId,entry.movieId)?"Play preview":"Unavailable"}));
 }
 function playOne(page,ownerId,index){
  if(actor?.id!==ownerId||actor?.eligible!==true||actor?.status!=="active")return false;
  const block=page.blocks[index];
  if(!block||!eligible(ownerId,block.movieId))return false;
  if(player)mounts.push({dispose:player});
  resolved.push(block.movieId);player=block.movieId;mounts.push({mount:player});return true;
 }
 function leavePreview(){if(player)mounts.push({dispose:player});player=null;}
 return {openWorkflow,original,change,renderPrivate,playOne,leavePreview,library,setActor:a=>{actor=a;},published:()=>JSON.stringify(published),mounts,resolved};
}

test("ID and placement survive reopening a distinct same-size revision without changing what visitors see",async()=>{
 const x=await fixture(),live=x.published();
 const first=await x.change(key,x.original.revision,0,video(ids.c));
 const secondDraft=await x.change(key,first.revision,1,video(ids.a));
 const reopened=await x.openWorkflow().previewDraft(key);
 assert.deepEqual(reopened,secondDraft);assert.notEqual(reopened.revision,first.revision);
 assert.equal(first.blocks.length,reopened.blocks.length);
 assert.deepEqual(reopened.blocks,[video(ids.c),video(ids.a)]);
 assert.equal(x.published(),live);
 assert(!JSON.stringify(reopened).includes("https://"));assert(!JSON.stringify(reopened).includes("token"));
});
test("stale page, wrong access, pasted URL and another creator's IDs leave the exact draft unchanged",async()=>{
 const x=await fixture();
 await assert.rejects(x.change(subpage,x.original.revision,0,video(ids.c)),/wrong page/);
 await assert.rejects(x.change(key,x.original.revision,0,{...video(ids.c),url:"https://invalid.test"}));
 await assert.rejects(x.change(key,x.original.revision,0,video(ids.other)),/Unavailable/);
 for(const actor of [null,second,{...owner,status:"inactive"}]){x.setActor(actor);await assert.rejects(x.openWorkflow().previewDraft(key),/access required/);}
 x.setActor(owner);assert.deepEqual(await x.openWorkflow().previewDraft(key),x.original);
});
test("multiple blocks stay inert on open; exactly one explicitly played block mounts and is disposed",async()=>{
 const x=await fixture();const {original}=x;
 assert.equal(x.renderPrivate(original,owner.id).length,2);assert.deepEqual(x.resolved,[]);assert.deepEqual(x.mounts,[]);
 assert(x.playOne(original,owner.id,1));assert.deepEqual(x.resolved,[ids.b]);
 assert.deepEqual(x.mounts,[{mount:ids.b}]);x.leavePreview();assert.deepEqual(x.mounts,[{mount:ids.b},{dispose:ids.b}]);
 x.library.get(ids.b).published=false;
 assert.deepEqual(x.renderPrivate(original,owner.id).map(x=>x.placeholder),["Play preview","Unavailable"]);
 assert(!x.playOne(original,owner.id,1));assert.deepEqual(x.resolved,[ids.b]);
 assert.equal((await x.openWorkflow().previewDraft(key)).blocks.length,2);
});
