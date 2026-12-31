import test from 'node:test';import assert from 'node:assert/strict';
import {makeCatalogueImpactHandler,catalogueImpactPath,validQuoteImpact} from '../dist/server/catalogue-quote-impact018.mjs';
const o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',site='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',entry='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',actor='cccccccc-cccc-4ccc-8ccc-cccccccccccc';
const q={action:'read',siteId:site,revision:4,kind:'tier',entryId:entry},data={siteId:site,catalogueRevision:4,kind:'tier',entryId:entry,totalQuotes:34,currentQuotes:31,staleQuotes:3,matchingQuotes:32,matchingCurrentQuotes:30,billingEnabled:false,accessEnabled:false};
const request=(v=q,visitor=true)=>new Request(o+catalogueImpactPath,{method:'POST',headers:{origin:o,authorization:'Bearer a.b.c','content-type':'application/json',...(visitor?{'oai-authenticated-user-id':'fictional'}:{})},body:JSON.stringify(v)});
test('Exact read aggregate; rejects malformed or mismatched data and unauthorized request before provider',async()=>{
 let calls=0;const fn=makeCatalogueImpactHandler({now:()=>Date.UTC(2026,11,26),verifyActor:async()=>actor,fetcher:async(u,opts)=>{calls++;assert.ok(u.endsWith('/rpc/sb_v11_own_catalogue_quote_impact'));assert.equal(opts.headers.authorization,'Bearer a.b.c');assert.deepEqual(JSON.parse(opts.body),{p_site:site,p_revision:4,p_kind:'tier',p_entry:entry});return Response.json(data);}});
 assert.equal((await fn(request(q,false))).status,401);assert.equal((await fn(request({...q,owner:actor}))).status,400);assert.equal(calls,0);
 const r=await fn(request());assert.equal(r.status,200);assert.deepEqual(await r.json(),data);assert.equal(calls,1);
 for(const bad of [{...data,totalQuotes:1},{...data,memberId:actor},{...data,billingEnabled:true},{...data,entryId:site}])assert.equal(!!validQuoteImpact(bad,q),false);
});
test('Null scope/stale result and identity change fail closed',async()=>{
 const base={now:()=>Date.UTC(2026,11,26),verifyActor:async()=>actor};
 assert.equal((await makeCatalogueImpactHandler({...base,fetcher:async()=>Response.json(null)})(request())).status,409);
 let n=0;assert.equal((await makeCatalogueImpactHandler({...base,verifyActor:async()=>++n===1?actor:entry,fetcher:async()=>Response.json(data)})(request())).status,403);
 assert.equal((await makeCatalogueImpactHandler({...base,now:()=>Date.UTC(2027,0,24),fetcher:async()=>{throw Error('No request')}})(request())).status,403);
});
