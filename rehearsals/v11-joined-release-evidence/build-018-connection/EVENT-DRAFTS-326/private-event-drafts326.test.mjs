import test from 'node:test';import assert from 'node:assert/strict';
import {makePrivateEventDrafts,privateEventDraftsPath} from '../dist/server/private-event-drafts018.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',id='00000000-0000-4000-8000-000000000001',rev='00000000-0000-4000-8000-000000000002',actor='00000000-0000-4000-8000-000000000003';
const req=(body,headers={})=>new Request(origin+privateEventDraftsPath,{method:'POST',headers:{origin,authorization:'Bearer a.b.c','content-type':'application/json','oai-authenticated-user-id':'fictional',...headers},body:JSON.stringify(body)});
test('private event route strict owner, read projection, scope and stale bindings',async()=>{
 let calls=0,actorCalls=0,rows=[],payload;
 const h=makePrivateEventDrafts({verifyActor:async()=>{actorCalls++;return actor;},fetcher:async(u,opts)=>{calls++;assert.match(u,/\/rpc\/sb_v11_own_event_drafts$/);payload=JSON.parse(opts.body);return Response.json({ok:true,events:rows});}});
 assert.equal((await h(req({action:'read'},{authorization:''}))).status,401);assert.equal((await h(req({action:'read',owner:actor}))).status,400);assert.equal((await h(req({action:'read'},{origin:'https://invalid.example'}))).status,403);assert.equal(calls,0);
 rows=[{id,revision:rev,title:'Schedule',description:'Private draft',start:'2027-01-01T10:00:00+00:00',end:null}];let r=await h(req({action:'read'}));assert.equal(r.status,200);assert.equal(actorCalls,2);assert.deepEqual((await r.json()).events,rows);assert.equal(payload.p_id,null);rows[0].owner_id=actor;assert.equal((await h(req({action:'read'}))).status,503);
});
test('create/edit/delete validate explicit fields, confirmation and exact response; no provider calls',async()=>{
 const inputs=[],h=makePrivateEventDrafts({verifyActor:async()=>actor,fetcher:async(u,o)=>{const a=JSON.parse(o.body);inputs.push(a);return Response.json(a.p_action==='delete'?{ok:true,id,deleted:true}:{ok:true,id,revision:rev});}});
 const values={title:'Schedule',description:'Private draft',start:'2027-01-01T10:00:00Z',end:null};
 assert.equal((await h(req({action:'create',id,...values,end:'2027-01-01T09:00:00Z'}))).status,400);assert.equal((await h(req({action:'delete',id,revision:rev,confirm:false}))).status,400);assert.deepEqual(inputs,[]);
 assert.equal((await h(req({action:'create',id,...values}))).status,200);assert.equal(inputs[0].p_revision,null);assert.equal((await h(req({action:'edit',id,revision:rev,...values}))).status,200);assert.equal(inputs[1].p_revision,rev);assert.equal((await h(req({action:'delete',id,revision:rev,confirm:true}))).status,200);assert.equal(inputs[2].p_title,null);
});
