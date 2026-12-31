import test from 'node:test';import assert from 'node:assert/strict';
import worker,{beforeInvitationDrafts} from '../dist/server/index.js';
import {makeInvitationDraftHandler,invitationDraftPath,validDraftRow,invitationDraftHash} from '../dist/server/invitation-drafts018.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',siteId='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',actor='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',other='cccccccc-cccc-4ccc-8ccc-cccccccccccc',id='dddddddd-dddd-4ddd-8ddd-dddddddddddd',row={id,username:'fictional',status:'draft',revision:1,updatedAt:'2026-12-26T12:00:00Z',invitationEnabled:false};
const request=(v,visitor=true)=>new Request(origin+invitationDraftPath,{method:'POST',headers:{origin,authorization:'Bearer a.b.c','content-type':'application/json',...(visitor?{'oai-authenticated-user-id':'fictional'}:{})},body:JSON.stringify(v)});
test('Invitation drafts pinned to verified actor, site, strictly scoped RPC and revision confirmation; no delivery',async()=>{
 let calls=0;const f=makeInvitationDraftHandler({now:()=>Date.UTC(2026,11,26),verifyActor:async()=>actor,fetcher:async(u,o)=>{calls++;const b=JSON.parse(o.body);assert.equal(b.p_site,siteId);assert.equal(o.headers.authorization,'Bearer a.b.c');if(u.endsWith('sb_v11_invitation_drafts_list'))return Response.json([{...row,eligible:true}]);assert(u.endsWith('sb_v11_invitation_draft_change'));if(b.p_action==='save')assert.deepEqual(b,{p_site:siteId,p_action:'save',p_username:'fictional',p_id:null,p_revision:null,p_confirm:false});else assert.deepEqual(b,{p_site:siteId,p_action:'withdraw',p_username:null,p_id:id,p_revision:1,p_confirm:true});return Response.json(b.p_action==='save'?row:{...row,status:'withdrawn',revision:2});}});
 const list={action:'list',siteId},save={action:'save',siteId,username:'fictional'},withdraw={action:'withdraw',siteId,id,revision:1,confirmed:true};
 assert.equal((await f(request(list,false))).status,401);
 for(const v of [{...save,username:'x@y.com'},{...withdraw,confirmed:false},{...withdraw,revision:0},{...save,recipientId:actor},{...list,action:'send'}])assert.equal((await f(request(v))).status,400);
 assert.equal(calls,0);for(const v of [list,save,withdraw])assert.equal((await f(request(v))).status,200);assert.equal(calls,3);
 for(const d of [{...row,recipientId:actor},{...row,invitationEnabled:true},{...row,revision:0}])assert(!validDraftRow(d));
 const bad=makeInvitationDraftHandler({now:()=>Date.UTC(2026,11,26),verifyActor:async()=>actor,fetcher:async()=>Response.json(null)});assert.equal((await bad(request(list))).status,403);
 let n=0;assert.equal((await makeInvitationDraftHandler({now:()=>Date.UTC(2026,11,26),verifyActor:async()=>++n===1?actor:other,fetcher:async()=>Response.json([{...row,eligible:true}])})(request(list))).status,403);
});
test('Only exact Creator Admin adds private draft overlays, preserves existing eligibility and unavailable invite',async()=>{
 const env={V11_PLAYLIST_DB:{prepare(){throw Error('no DB')}}},path=n=>origin+'/v11/connected/stream-bandit-'+n+'-v11.0.001-build-018-test.html',req=(u,sign=true)=>new Request(u,{headers:sign?{'oai-authenticated-user-id':'fictional'}:{}});
 const r=await worker.fetch(req(path('creator-admin')),env),html=await r.text();assert.equal(r.status,200);assert(html.includes('invitationDraftDialog'));assert(html.includes('invitationPreflightDialog'));assert(html.includes('Invite a member unavailable'));assert(r.headers.get('content-security-policy').split(';').find(x=>x.trim().startsWith('script-src')).includes(invitationDraftHash));assert.equal((await worker.fetch(req(path('creator-admin'),false),env)).status,401);
 for(const n of ['creator-pricing','platform-owner-admin','studio','library','settings'])assert.equal(await(await worker.fetch(req(path(n)),env)).text(),await(await beforeInvitationDrafts.fetch(req(path(n)),env)).text());
});
