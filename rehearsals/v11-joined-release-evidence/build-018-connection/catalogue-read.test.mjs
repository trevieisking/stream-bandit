import test from 'node:test';
import assert from 'node:assert/strict';
import {withCatalogueRead} from './catalogue-read.mjs';
const origin='https://preview.example', projectUrl='https://fixture.supabase.co', key='sb_publishable_fixture';
const id='aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa', auth='Bearer fixture.owner.session';
function fixture(options={}){
 const state={calls:[],owner:true,status:'active',rows:[{id,title:'Fictional title',year:'2026',playback_url:'never returned'}],...(options.state??{})};
 const handler=withCatalogueRead({fetch(){return new Response('existing preview');}},{
  origin,projectUrl,publishableKey:key,enabled:true,...options.args,fetcher:async(url,init)=>{
   const u=new URL(url);
   assert.equal(u.origin,projectUrl);assert.equal(init.headers.authorization,auth);
   assert.equal(init.headers.apikey,key);state.calls.push(u.pathname);
   if(u.pathname==='/auth/v1/user')return Response.json({id,is_anonymous:false});
   if(u.pathname.endsWith('sb_is_owner'))return Response.json(state.owner);
   if(u.pathname.endsWith('sb_profiles'))return Response.json([{id,account_status:state.status}]);
   assert.equal(u.pathname,'/rest/v1/sb_movies');
   assert.equal(init.method,'GET');
   assert.equal(u.searchParams.get('select'),'id,title,year');
   assert.equal(u.searchParams.get('status'),'eq.published');
   assert.equal(u.searchParams.get('limit'),'25');
   if(state.revokeDuringRead)state.owner=false;
   return Response.json(state.rows);
  }});
 const fetch=(x={})=>handler.fetch(new Request(x.url??origin+'/v11/api/catalogue-read',{
  method:x.method??'POST',headers:{origin:x.origin??origin,authorization:x.auth??auth}
 }));
 return {state,fetch};
}
test('keeps other Build 018 routes unchanged',async()=>{
 assert.equal(await (await fixture().fetch({url:origin+'/v11/preview/library'})).text(),'existing preview');
});
test('signed out, wrong origin, disabled and wrong method do not call provider',async()=>{
 const f=fixture();
 assert.equal((await f.fetch({auth:''})).status,401);
 assert.equal((await f.fetch({origin:'https://wrong.example'})).status,403);
 assert.equal((await f.fetch({method:'GET'})).status,405);
 assert.equal((await f.fetch({url:origin+'/v11/api/catalogue-read?q=anything'})).status,404);
 assert.deepEqual(f.state.calls,[]);
 const off=fixture({args:{enabled:false}});
 assert.equal((await off.fetch()).status,503);assert.deepEqual(off.state.calls,[]);
});
test('non-owner and suspended owner never read the catalogue',async()=>{
 for(const state of [{owner:false},{status:'suspended'}]){
  const f=fixture({state});assert.equal((await f.fetch()).status,403);
  assert.ok(!f.state.calls.includes('/rest/v1/sb_movies'));
 }
});
test('active owner sees only title and year, no IDs or media links',async()=>{
 const res=await fixture().fetch();
 assert.equal(res.status,200);
 assert.equal(res.headers.get('cache-control'),'private, no-store');
 assert.deepEqual(await res.json(),{ok:true,titles:[{title:'Fictional title',year:'2026'}]});
});
test('revocation during read suppresses all rows',async()=>{
 const f=fixture({state:{revokeDuringRead:true}}),res=await f.fetch();
 assert.equal(res.status,403);assert.deepEqual(await res.json(),{ok:false});
});
