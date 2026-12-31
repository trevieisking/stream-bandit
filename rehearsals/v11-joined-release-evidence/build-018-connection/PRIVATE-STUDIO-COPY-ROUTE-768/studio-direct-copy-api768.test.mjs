import test from 'node:test';import assert from 'node:assert/strict';
import {mountStudioDirectCopy768,studioDirectCopyPath768,studioDirectCopyContract768,makeStudioDirectCopyHandler768} from '../dist/server/studio-direct-copy-api768.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0'),siteId=id(1),candidateId=id(2),scope={siteId,siteRevision:2},auth='Bearer a.b.c';
const req=(v,opts={})=>new Request(origin+studioDirectCopyPath768,{method:'POST',headers:{origin,authorization:auth,'content-type':'application/json','oai-authenticated-user-id':'fiction',...opts},body:JSON.stringify(v)});
test('private copy route is gated and all legacy routes go to unchanged inner handler',async()=>{
 let legacy=0,called=0;
 const inner={fetch:async()=>{legacy++;return new Response('old')}},mount=mountStudioDirectCopy768(inner,{handler:async()=>{called++;return new Response('new')}});
 assert.equal((await mount.fetch(req({...scope,action:'list'}),{},{})).status,404);assert.equal(called,0);
 assert.equal(await (await mount.fetch(req({...scope,action:'list'}),{V11_PLAYLIST_DB:true},{})).text(),'new');assert.equal(called,1);
 assert.equal(await (await mount.fetch(new Request(origin+'/v11/api/studio-release-candidates'),{},{})).text(),'old');assert.equal(legacy,1);
});
test('exact six action schemas and fixed RPC mapping, no generic or unconfirmed actions',()=>{
 const c=studioDirectCopyContract768();
 for(const v of [{...scope,action:'list'},{...scope,action:'review'},{...scope,action:'detail',candidateId,copyRevision:1},{...scope,action:'export',candidateId,copyRevision:1},{...scope,action:'capture',candidateId,reviewStamp:'a'.repeat(64),confirmed:true},{...scope,action:'discard',candidateId,copyRevision:1,requestId:id(3),confirmed:true}])assert.ok(c.rpc(v));
 for(const v of [{...scope,action:'delete'},{...scope,action:'review',rpc:'bad'},{...scope,action:'capture',candidateId,reviewStamp:'a'.repeat(64),confirmed:false},{...scope,action:'discard',candidateId,copyRevision:3,requestId:id(3),confirmed:true}, {...scope,action:'detail',candidateId,copyRevision:0}])assert.equal(c.rpc(v),null);
});
test('bad output and cutoff deny without leaking source or auth token',async()=>{
 let calls=0;
 const c=studioDirectCopyContract768(),v={...scope,action:'list'},valid={ok:true,siteId,revision:2,candidates:[{id:candidateId,revision:1,version:3,createdAt:'2026-12-30T00:00:00Z'}],publishEnabled:false,playbackEnabled:false};
 assert.equal(c.result(valid,v),true);assert.equal(c.result({...valid,providerId:'secret'},v),false);assert.equal(c.result({...valid,candidates:[...valid.candidates,...valid.candidates]},v),false);
 const opts={verifyActor:async()=>id(9),fetcher:async()=>{calls++;return Response.json({...valid,secret:'do not return'})},now:()=>Date.UTC(2026,11,31)};
 const r=await makeStudioDirectCopyHandler768(opts)(req(v));assert.equal(r.status,503);assert.deepEqual(await r.json(),{ok:false});
 const stopped=await makeStudioDirectCopyHandler768({...opts,now:()=>Date.UTC(2027,0,24)})(req(v));assert.equal(stopped.status,403);assert.equal(calls,1);
});
