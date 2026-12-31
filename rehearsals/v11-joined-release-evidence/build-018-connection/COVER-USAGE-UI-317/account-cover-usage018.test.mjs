import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import {makeCoverUsageHandler,coverUsagePath,validCoverUsage,coverUsageScript,coverUsageHash} from '../dist/server/account-cover-usage018.mjs';
import worker,{beforeCoverUsage as base} from '../dist/server/index.js';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',a='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',b='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',cap=33554432,normal={covers:2,usedBytes:2048,capBytes:cap,remainingBytes:cap-2048};
const request=(v={action:'read'},headers={},method='POST')=>new Request(origin+coverUsagePath,{method,headers:{origin,authorization:'Bearer a.b.c','content-type':'application/json','oai-authenticated-user-id':'fixture',...headers},...(method==='POST'?{body:JSON.stringify(v)}:{})});
test('exact own cover aggregate uses verified actor twice, no identity argument or mutation',async()=>{let calls=0,identity=a,fail=false;
 const handler=makeCoverUsageHandler({verifyActor:async()=>identity,fetcher:async(raw,o)=>{calls++;assert.equal(new URL(raw).pathname,'/rest/v1/rpc/sb_v11_own_group_cover_usage');assert.equal(o.body,'{}');assert.equal(o.method,'POST');assert.equal(o.headers.authorization,'Bearer a.b.c');assert.equal(o.cache,'no-store');if(fail)identity=b;return Response.json(normal);}});
 assert.deepEqual(await(await handler(request())).json(),{ok:true,...normal});
 assert.equal((await handler(request({action:'read',owner_id:b}))).status,400);assert.equal((await handler(request({action:'save'}))).status,400);
 assert.equal((await handler(request({}, {'oai-authenticated-user-id':''}))).status,401);assert.equal((await handler(request({}, {origin:'https://wrong.invalid'}))).status,403);assert.equal(calls,1);
 fail=true;assert.equal((await handler(request())).status,403);assert.equal(calls,2);
});
test('strict shape and remaining math, missing/denied and cutoff fail closed',async()=>{
 assert.equal(validCoverUsage(normal),true);assert.equal(validCoverUsage({covers:0,usedBytes:0,capBytes:cap,remainingBytes:cap}),true);assert.equal(validCoverUsage({covers:300,usedBytes:cap+100,capBytes:cap,remainingBytes:0}),true);
 for(const d of [null,{...normal,extra:a},{...normal,usedBytes:'2048'},{...normal,remainingBytes:0},{...normal,capBytes:1},{...normal,covers:0},{...normal,covers:200},{...normal,usedBytes:0},{...normal,covers:-1}])assert.equal(validCoverUsage(d),false);
 for(const [value,status] of [[null,403],[{...normal,remainingBytes:1},503]]){const h=makeCoverUsageHandler({verifyActor:async()=>a,fetcher:async()=>Response.json(value)});assert.equal((await h(request())).status,status);}
 const h=makeCoverUsageHandler({verifyActor:async()=>a,fetcher:async()=>assert.fail('expired'),now:()=>Date.UTC(2027,0,24)});assert.equal((await h(request())).status,403);
});
test('exact private settings only, prior artwork preserved, CSP script exact, no unsigned API or page',async()=>{
 const env={V11_PLAYLIST_DB:{prepare(){throw Error('unused')}}},path=n=>'/v11/connected/stream-bandit-'+n+'-v11.0.001-build-018-test.html',get=(p,signed=true)=>new Request(origin+p,{headers:signed?{'oai-authenticated-user-id':'fixture'}:{}});
 assert.equal(coverUsageHash,"'sha256-"+createHash('sha256').update(coverUsageScript).digest('base64')+"'");assert.doesNotThrow(()=>new Function(coverUsageScript));
 for(const p of [path('settings'),path('settings')+'?tab=privacy',path('settings')+'?tab=accessibility']){const a=await worker.fetch(get(p),env),b=await base.fetch(get(p),env);assert.equal(a.status,200);assert.equal((await a.text()).replace('<script>'+coverUsageScript+'</script>',''),await b.text());assert.equal(a.headers.get('content-security-policy').replace(' '+coverUsageHash,''),b.headers.get('content-security-policy'));}
 for(const p of [path('library'),path('studio'),path('settings')+'?mode=sample'])assert.equal(await(await worker.fetch(get(p),env)).text(),await(await base.fetch(get(p),env)).text());
 assert.equal((await worker.fetch(get(path('settings'),false),env)).status,401);assert.equal((await worker.fetch(new Request(origin+coverUsagePath,{method:'POST',body:'{}'}),env)).status,401);
});
