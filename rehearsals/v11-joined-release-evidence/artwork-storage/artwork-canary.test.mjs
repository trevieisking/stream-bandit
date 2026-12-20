import test from 'node:test';
import assert from 'node:assert/strict';
import {makeArtworkCanary} from './artwork-canary.mjs';
const key='v11-rehearsal/12345678-1234-1234-1234-123456789abc.png';
const ctx={token:'fixture',verifyActiveOwner:async()=> 'fictional-owner',stillCurrent:()=>true};
const png=(len='123',type='image/png')=>new Response(null,{headers:{'content-type':type,'content-length':len}});
const run=(request,patch={})=>makeArtworkCanary({objectKey:key,size:123,request,...patch});
test('reads only prepared public artwork metadata using the owner session',async()=>{
 let access=0;
 const check=run(async(path,init)=>{
   assert.equal(path,'/storage/v1/object/authenticated/stream-bandit-images/'+key);
   assert.deepEqual(init,{method:'HEAD',token:'fixture'});return png();
 });
 assert.equal(await check({...ctx,verifyActiveOwner:async()=>{access++;return 'a';}}),true);
 assert.equal(access,2);
});
test('does not request anything without exact fixture, current owner and active probe',async()=>{
 let calls=0;const request=async()=>{calls++;return png();};
 for(const objectKey of [undefined,'anyone/photo.png','v11-rehearsal/../photo.png','v11-rehearsal/%2e%2e/other.png','https://storage.example/a.png',key+'?list']) {
   assert.equal(await run(request,{objectKey})(ctx),false);
 }
 for(const item of [{...ctx,token:null},{...ctx,verifyActiveOwner:async()=>null},{...ctx,stillCurrent:()=>false}]) {
   assert.equal(await run(request)(item),false);
 }
 assert.equal(calls,0);
});
test('rejects inaccessible, replaced, non-PNG and failed requests',async()=>{
 for(const status of [302,400,401,403,404,500]) assert.equal(await run(async()=>new Response(null,{status}))(ctx),false);
 for(const response of [png('0'),png('124'),png('123','text/html'),new Response(null)]) assert.equal(await run(async()=>response)(ctx),false);
 assert.equal(await run(async()=>{throw new Error('provider unavailable');})(ctx),false);
});
test('rechecks disconnect and owner change after the provider response',async()=>{
 let active=true;const a=run(async()=>{active=false;return png();});
 assert.equal(await a({...ctx,stillCurrent:()=>active}),false);
 let checks=0;const b=run(async()=>png());
 assert.equal(await b({...ctx,verifyActiveOwner:async()=> ++checks===1?'owner-a':'owner-b'}),false);
});
