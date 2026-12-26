import test from 'node:test';import assert from 'node:assert/strict';
import {makeStudioPolicyReadiness,validPolicyReadiness,studioPolicyReadinessPath} from '../dist/server/studio-policy-readiness018.mjs';
const site='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',actor='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';
const data={siteId:site,revision:7,legalReviewRequired:true,publishEnabled:false,policies:['terms','privacy','cookies','copyright','refunds','community','contact'].map((slug,i)=>({slug,status:i===0?'draft':'missing',revision:i===0?1:0}))};
const req=(body={action:'read',siteId:site,revision:7},origin=o,visitor=true)=>new Request(o+studioPolicyReadinessPath,{method:'POST',headers:{origin,'content-type':'application/json',authorization:'Bearer a.b.c',...(visitor?{'oai-authenticated-user-id':'fixture'}:{})},body:JSON.stringify(body)});
test('Private website policy metadata only and stale or denied responses fail closed',async()=>{
 assert(validPolicyReadiness(data,site,7));assert(!validPolicyReadiness({...data,publishEnabled:true},site,7));assert(!validPolicyReadiness({...data,policies:[{...data.policies[0],body:'private'},...data.policies.slice(1)]},site,7));
 let calls=0,change=false,denied=false,identity=actor;
 const handler=makeStudioPolicyReadiness({now:()=>Date.UTC(2026,11,26),verifyActor:async()=>identity,fetcher:async(url,opts)=>{assert(url.endsWith('/sb_v11_own_site_policy_readiness'));assert.deepEqual(JSON.parse(opts.body),{p_site:site,p_revision:7});calls++;return Response.json(denied?null:change&&calls===2?{...data,policies:[{...data.policies[0],revision:2},...data.policies.slice(1)]}:data);}});
 let r=await handler(req());assert.equal(r.status,200);assert.deepEqual(await r.json(),{ok:true,...data});assert.equal(calls,2);
 calls=0;change=true;assert.equal((await handler(req())).status,403);change=false;denied=true;assert.equal((await handler(req())).status,403);denied=false;
 assert.equal((await handler(req({action:'publish',siteId:site,revision:7}))).status,400);
 assert.equal((await handler(req(undefined,'https://other.invalid'))).status,403);
 assert.equal((await handler(req(undefined,o,false))).status,401);
 identity=null;assert.equal((await handler(req())).status,403);
});
