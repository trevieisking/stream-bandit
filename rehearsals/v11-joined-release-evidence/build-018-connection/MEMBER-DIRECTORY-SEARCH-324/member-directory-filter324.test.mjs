import test from 'node:test';import assert from 'node:assert/strict';
import {makeDirectoryFilterHandler,memberDirectoryFilterPath,validDirectoryFilterPage} from '../dist/server/member-directory-filter018.mjs';
const o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',site='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',member='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',actor='cccccccc-cccc-4ccc-8ccc-cccccccccccc',tier='dddddddd-dddd-4ddd-8ddd-dddddddddddd';
const q={action:'read',siteId:site,offset:0,query:'Fictional',status:'Active',reviewOnly:true},row={id:member,name:'Fictional member',status:'Active',revision:2,joinedAt:'2026-01-01T00:00:00.000Z',plan:{membershipId:member,membershipRevision:2,catalogueRevision:4,planRevision:1,stale:true,quote:{tierId:tier,name:'Fictional tier',cycle:'month',regularPrice:500,catalogueRevision:3,membershipRevision:2,offer:null}}},data={ok:true,site:{id:site,title:'Fictional site'},offset:0,hasMore:false,total:1,query:'Fictional',statusFilter:'Active',reviewOnly:true,members:[row]};
const request=(v=q,visitor=true)=>new Request(o+memberDirectoryFilterPath,{method:'POST',headers:{origin:o,authorization:'Bearer a.b.c','content-type':'application/json',...(visitor?{'oai-authenticated-user-id':'fictional'}:{})},body:JSON.stringify(v)});
test('Strict own stale list, exact scoped RPC, no unverified member or row projection',async()=>{
 let calls=0;const fn=makeDirectoryFilterHandler({now:()=>Date.UTC(2026,11,26),verifyActor:async()=>actor,fetcher:async(u,opts)=>{calls++;assert.ok(u.endsWith('/rpc/sb_v11_own_member_directory_filter'));assert.equal(opts.headers.authorization,'Bearer a.b.c');assert.deepEqual(JSON.parse(opts.body),{p_site:site,p_offset:0,p_query:'Fictional',p_status:'Active',p_review_only:true});return Response.json(data);}});
 assert.equal((await fn(request(q,false))).status,401);assert.equal((await fn(request({...q,owner:actor}))).status,400);assert.equal(calls,0);
 const r=await fn(request());assert.equal(r.status,200);assert.deepEqual(await r.json(),data);assert.equal(calls,1);
 for(const bad of [{...data,total:2},{...data,members:[{...row,memberId:actor}]},{...data,members:[{...row,plan:{...row.plan,stale:false}}]},{...data,site:{id:actor,title:'Other'}}])assert.equal(!!validDirectoryFilterPage(bad,q),false);
});
test('No site, stale or malformed response, cutoff and actor revocation fail closed',async()=>{
 const base={now:()=>Date.UTC(2026,11,26),verifyActor:async()=>actor};
 assert.equal((await makeDirectoryFilterHandler({...base,fetcher:async()=>Response.json(null)})(request())).status,409);
 let n=0;assert.equal((await makeDirectoryFilterHandler({...base,verifyActor:async()=>++n===1?actor:member,fetcher:async()=>Response.json(data)})(request())).status,403);
 assert.equal((await makeDirectoryFilterHandler({...base,now:()=>Date.UTC(2027,0,24),fetcher:async()=>{throw Error('No request')}})(request())).status,403);
});
