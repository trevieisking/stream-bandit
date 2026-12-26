import test from 'node:test';import assert from 'node:assert/strict';
import {makePlatformSearchHandler,platformAccountSearchPath,validPlatformSearch} from '../dist/server/platform-account-search018.mjs';
const o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',actor='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',other='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const q={action:'read',query:'Fictional channel',status:'review',plan:'free',offset:0},row={displayName:'Fictional',channel:'Fictional channel',role:'user',adminLevel:'none',status:'review',plan:'free_viewer',canSubmit:false,self:false},data={ok:true,query:q.query,statusFilter:q.status,planFilter:q.plan,offset:0,total:1,hasMore:false,accounts:[row]};
const request=(v=q,visitor=true)=>new Request(o+platformAccountSearchPath,{method:'POST',headers:{origin:o,authorization:'Bearer a.b.c','content-type':'application/json',...(visitor?{'oai-authenticated-user-id':'fictional'}:{})},body:JSON.stringify(v)});
test('Exact platform-owner search query; only approved projection, Free alias and exact plan name',async()=>{
 let calls=0;const fn=makePlatformSearchHandler({now:()=>Date.UTC(2026,11,26),verifyActor:async()=>actor,fetcher:async(u,opts)=>{calls++;assert.ok(u.endsWith('/rpc/sb_v11_platform_account_search'));assert.equal(opts.headers.authorization,'Bearer a.b.c');assert.deepEqual(JSON.parse(opts.body),{p_query:q.query,p_status:q.status,p_plan:q.plan,p_offset:0});return Response.json(data);}});
 assert.equal((await fn(request(q,false))).status,401);assert.equal((await fn(request({...q,owner:actor}))).status,400);assert.equal(calls,0);
 const r=await fn(request());assert.equal(r.status,200);assert.deepEqual(await r.json(),{...data,accounts:[{...row,planName:'Free Viewer'}]});assert.equal(calls,1);
 for(const bad of [{...data,total:2},{...data,accounts:[{...row,id:actor}]},{...data,accounts:[{...row,plan:'creator_growth'}]},{...data,accounts:[{...row,status:'active'}]}])assert.equal(!!validPlatformSearch(bad,q),false);
});
test('Denied owner, malformed response, cutoff and actor revocation fail closed',async()=>{
 const base={now:()=>Date.UTC(2026,11,26),verifyActor:async()=>actor};
 assert.equal((await makePlatformSearchHandler({...base,fetcher:async()=>Response.json(null)})(request())).status,403);
 let n=0;assert.equal((await makePlatformSearchHandler({...base,verifyActor:async()=>++n===1?actor:other,fetcher:async()=>Response.json(data)})(request())).status,403);
 assert.equal((await makePlatformSearchHandler({...base,now:()=>Date.UTC(2027,0,24),fetcher:async()=>{throw Error('No request')}})(request())).status,403);
});
