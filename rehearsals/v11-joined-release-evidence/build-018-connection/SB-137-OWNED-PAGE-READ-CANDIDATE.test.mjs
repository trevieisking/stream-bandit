import test from 'node:test';
import assert from 'node:assert/strict';
import {makeOwnedPageRead} from './SB-137-OWNED-PAGE-READ-CANDIDATE.mjs';
const origin='https://private.preview.example',project='https://fixture.test',id='10000000-0000-4000-8000-000000000001';
const req=(opts={})=>new Request(origin+'/v11/api/creator-owned-page-read',{method:'POST',headers:{origin,'x-preview':'yes',authorization:'Bearer fake.fixture.token',...opts}});
test('read-only adapter forwards only the existing scoped RPC and validates its response',async()=>{
 const calls=[];let body={pages:[{id,title:'Fictional page',status:'draft'}]};
 const handler=makeOwnedPageRead({origin,project,publishableKey:'fixture',isPreviewVisitor:r=>r.headers.get('x-preview')==='yes',fetcher:async(url,opts)=>{calls.push([url,opts]);return Response.json(url.endsWith('/auth/v1/user')?{id,is_anonymous:false}:body);}});
 assert.equal((await handler(req({'x-preview':'no'}))).status,401);
 assert.equal((await handler(req({origin:'https://other.test'}))).status,403);
 assert.equal(calls.length,0);
 const r=await handler(req());assert.equal(r.status,200);assert.equal((await r.json()).pages[0].title,'Fictional page');
 assert.deepEqual(calls.map(x=>[x[0],x[1].method]),[[project+'/auth/v1/user','GET'],[project+'/rest/v1/rpc/sb_v11_list_owned_pages','POST']]);
 assert.equal(calls[1][1].body,'{}');
 body={pages:[{id,title:'Leaky row',status:'draft',owner_id:id}]};assert.equal((await handler(req())).status,503);
 body={pages:[{id,title:'One',status:'draft'},{id,title:'Duplicate',status:'draft'}]};assert.equal((await handler(req())).status,503);
});
