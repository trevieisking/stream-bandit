import test from 'node:test';import assert from 'node:assert/strict';
import {studioCopyImpactPath771,studioCopyImpactContract771,makeStudioCopyImpactHandler771,mountStudioCopyImpact771} from '../dist/server/studio-copy-impact-api771.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0'),auth='Bearer a.b.c',targetId=id(1),v={action:'read',kind:'direct',targetId,revision:2};
const req=(x=v,extra={})=>new Request(origin+studioCopyImpactPath771,{method:'POST',headers:{origin,authorization:auth,'content-type':'application/json','oai-authenticated-user-id':'fiction',...extra},body:JSON.stringify(x)});
const data={ok:true,kind:v.kind,targetId,revision:2,v3Impact:{ok:true,kind:v.kind,targetId,revision:2,directInclusiveSavedCopies:1,legacySavedCopies:null,combinedSavedCopies:null,removalEnabled:false,publishEnabled:false},combinedImpact:null,legacyImpactIncluded:false,removalEnabled:false,publishEnabled:false,playbackEnabled:false};
test('exact eight scoped input types; no generic action, missing revision, or caller identity fields',()=>{
 const c=studioCopyImpactContract771();for(const k of ['account','site','video','direct','external','playlist','channel','collection'])assert.ok(c.request({action:'read',kind:k,targetId:k==='account'?null:targetId,revision:['site','direct','external','playlist'].includes(k)?2:null}));
 for(const x of [{...v,revision:null},{...v,owner:id(2)},{...v,action:'delete'},{...v,kind:'bad'},{...v,kind:'account'},{...v,kind:'video'},{...v,revision:0}])assert.equal(c.request(x),false);
});
test('direct/external is explicitly partial and never represented as combined or removable',()=>{
 const c=studioCopyImpactContract771();assert.equal(c.result(data,v),true);
 for(const d of [{...data,combinedImpact:{}},{...data,legacyImpactIncluded:true},{...data,removalEnabled:true},{...data,playbackEnabled:true},{...data,rawLocator:'bad'},{...data,v3Impact:{...data.v3Impact,directInclusiveSavedCopies:501}},{...data,v3Impact:{...data.v3Impact,legacySavedCopies:0,combinedSavedCopies:1}}])assert.equal(c.result(d,v),false);
});
test('mount absent binding denies, fixed caller-only RPC, actor changed and malformed response denied',async()=>{
 let calls=0,actor=id(9),flip=false,body=data;
 const handler=makeStudioCopyImpactHandler771({now:()=>Date.UTC(2026,11,31),verifyActor:async()=>flip&&calls?id(10):actor,fetcher:async(url,o)=>{calls++;assert.ok(url.endsWith('/rpc/sb_v11_private_studio_copy_impact766'));assert.equal(o.headers.authorization,auth);assert.equal(o.cache,'no-store');assert.equal(o.redirect,'error');assert.deepEqual(JSON.parse(o.body),{p_kind:v.kind,p_target:targetId,p_revision:2});return Response.json(body);}});
 const inner={fetch:async()=>new Response('prior')},mount=mountStudioCopyImpact771(inner,{handler});
 assert.equal((await mount.fetch(req(),{},{})).status,404);assert.equal(calls,0);
 assert.equal(await (await mount.fetch(new Request(origin+'/old'),{},{})).text(),'prior');
 const r=await mount.fetch(req(),{V11_PLAYLIST_DB:true},{});assert.equal(r.status,200);assert.deepEqual(await r.json(),data);assert.equal(r.headers.get('cache-control'),'private, no-store');
 calls=0;flip=true;assert.equal((await handler(req())).status,403);flip=false;body={...data,raw:'bad'};assert.equal((await handler(req())).status,503);
 assert.equal((await handler(req({...v,action:'remove'}))).status,400);
});
