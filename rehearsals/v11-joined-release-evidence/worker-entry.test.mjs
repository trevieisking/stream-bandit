import {test} from 'node:test';
import assert from 'node:assert/strict';
import {makeConnectedServices} from './connected-services.mjs';
import {makeLibrary} from './account-read.mjs';
import {makeV11Worker} from './worker-entry-adapter.mjs';
const origin='https://fixtureonly.supabase.co';
const owner='aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
const movie='bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';
const token='fictional.owner.token.for.testing';
const key='sb_publishable_fictional_test_only';
const response=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'content-type':'application/json'}});
const image=Buffer.from([137,80,78,71,13,10,26,10,0,1,2,3]);
function harness() {
 const calls=[];let active=true, wrongBucket=false, badScope=false, muxReady=true, hold=null, rejectTable=false;
 const fetcher=async (input,init)=>{
  const u=new URL(input);
  assert.equal(u.origin,origin);
  const h=new Headers(init.headers);
  calls.push({path:u.pathname,query:u.search,method:init.method??'GET',authenticated:h.has('authorization')});
  if(u.pathname==='/auth/v1/health')return response({});
  if(init.method==='HEAD'){
    assert.equal(u.searchParams.get('limit'),'0');
    assert.equal(h.get('apikey'),key);
    return new Response(null,{status:rejectTable?403:200});
  }
  if(u.pathname==='/auth/v1/user')return active&&h.get('authorization')==='Bearer '+token?response({id:owner}):response({},401);
  if(u.pathname==='/rest/v1/sb_profiles')return response([{id:owner,account_status:active?'active':'suspended'}]);
  if(u.pathname==='/rest/v1/rpc/sb_is_owner')return response(active);
  if(u.pathname.startsWith('/storage/v1/bucket/')){
    const id=u.pathname.split('/').at(-1);
    return response({id,public:wrongBucket?true:id==='stream-bandit-images'});
  }
  if(u.pathname==='/rest/v1/sb_movies'){
    if(hold)await hold;
    return response([{id:movie,owner_id:badScope?movie:owner,status:'published',title:'Fixture title',
      thumbnail_url:origin+'/storage/v1/object/public/stream-bandit-images/fixture.png'}]);
  }
  if(u.pathname==='/storage/v1/object/public/stream-bandit-images/fixture.png'){
    assert.equal(h.has('authorization'),false);
    return new Response(image,{headers:{'content-type':'image/png'}});
  }
  throw Error('Unexpected fixture request');
 };
 const c=makeConnectedServices({supabaseUrl:origin,expectedSupabaseOrigin:origin,publishableKey:key,
  fetcher,makeLibrary,muxTransport:{async verifiedTestMode(){return muxReady;}}});
 const worker=makeV11Worker({services:c});
 async function route(path,passToken=token,method='GET'){
  const reply=await worker.fetch(new Request('https://fixture.invalid/v11'+path,{
   method,headers:passToken?{authorization:'Bearer '+passToken}:{}}));
  const content=reply.headers.get('content-type');
  return {code:reply.status,headers:reply.headers,body:content?.startsWith('image/')?
   new Uint8Array(await reply.arrayBuffer()):await reply.text()};
 }
 return {c,calls,route,setActive(v){active=v;},setBucket(v){wrongBucket=v;},setScope(v){badScope=v;},
  setMux(v){muxReady=v;},setTable(v){rejectTable=v;},setHold(v){hold=v;}};
}
test('wrong project and non-publishable key fail closed before network',()=>{
 const options={supabaseUrl:origin,expectedSupabaseOrigin:'https://other.supabase.co',publishableKey:key,makeLibrary};
 assert.throws(()=>makeConnectedServices(options));
 assert.throws(()=>makeConnectedServices({...options,expectedSupabaseOrigin:origin,publishableKey:'service_role_not_allowed'}));
});
test('database real transport contract: zero-row schema checks, then exact scoped library read',async()=>{
 const {c,calls,route}=harness();
 assert.equal((await route('/api/library')).code,503);assert.equal(calls.length,0);
 assert.equal(await c.connectDatabase(),true);
 assert.equal(c.status().database,'connected');assert.equal(calls.filter(c=>c.method==='HEAD').length,11);
 assert.equal(c.status().storage,'closed');assert.equal(c.status().mux,'closed');
 assert.equal((await route('/api/library','')).code,401);
 let r=await route('/api/library');
 assert.equal(r.code,200);assert.match(r.body,/Fixture title/);
 assert.equal((await route('/config')).code,404);assert.equal((await route('/api/library',token,'POST')).code,405);
 c.disconnect('database');assert.equal((await route('/api/library')).code,503);
});
test('storage independently checks exact two flags and poster stays gated until database too',async()=>{
 const h=harness();
 assert.equal(await h.c.connectStorage(''),false);
 assert.equal(await h.c.connectStorage(token),true);assert.equal(h.c.status().database,'closed');
 const bucketReads=h.calls.filter(c=>c.path.startsWith('/storage/v1/bucket/'));
 assert.deepEqual(bucketReads.map(x=>x.path),['/storage/v1/bucket/stream-bandit-images','/storage/v1/bucket/stream-bandit-profile-gallery']);
 assert.ok(bucketReads.every(x=>x.authenticated));
 assert.equal((await h.route('/api/poster/'+movie)).code,503);
 assert.equal(await h.c.connectDatabase(),true);
 const poster=await h.route('/api/poster/'+movie);
 assert.equal(poster.code,200);assert.deepEqual(poster.body,new Uint8Array(image));
 assert.match(poster.headers.get('cache-control'),/no-store/);
 h.c.disconnect('storage');assert.equal((await h.route('/api/poster/'+movie)).code,503);
 assert.equal((await h.route('/api/library')).code,200);
 h.setBucket(true);assert.equal(await h.c.connectStorage(token),false);
});
test('Mux connect delegates to the verified exact transport; disconnect remains isolated',async()=>{
 const h=harness();assert.equal(await h.c.connectMux(),true);
 assert.equal(h.c.status().database,'closed');assert.equal(h.c.status().storage,'closed');
 h.c.disconnect('mux');assert.equal(h.c.status().mux,'closed');
 h.setMux(false);assert.equal(await h.c.connectMux(),false);
});
test('schema refusal, foreign rows, revoked account, combined and late response stay closed',async()=>{
 const h=harness();h.setTable(true);assert.equal(await h.c.connectDatabase(),false);
 h.setTable(false);assert.equal(await h.c.connectDatabase(),true);
 assert.equal(await h.c.connectStorage(token),true);assert.equal(await h.c.connectMux(),true);
 assert.deepEqual(h.c.status(),{database:'connected',storage:'connected',mux:'connected'});
 h.setScope(true);assert.notEqual((await h.route('/api/library')).code,200);
 h.setScope(false);h.setActive(false);assert.equal((await h.route('/api/library')).code,403);
 h.setActive(true);
 let release;h.setHold(new Promise(r=>{release=r;}));
 const movieCalls=()=>h.calls.filter(x=>x.path==='/rest/v1/sb_movies' && x.query.includes('offset=')).length;
 const count=movieCalls(), pending=h.route('/api/library');
 // Wait until exact new catalogue request starts (not just a timer assumption).
 for(let i=0;movieCalls()===count && i<1000;i++)await new Promise(r=>setImmediate(r));
 assert.equal(movieCalls(),count+1);
 h.c.disconnect('database');release();const denied=await pending;
 assert.equal(denied.code,503);assert.doesNotMatch(denied.body,/Fixture title/);
 h.c.disconnect('storage');h.c.disconnect('mux');
 assert.deepEqual(h.c.status(),{database:'closed',storage:'closed',mux:'closed'});
});

test('root preserved and malformed auth, HTTP, provider controls cannot reach handler',async()=>{
 const worker=makeV11Worker({services:{handleLibrary(){assert.fail('Must not reach service');}}});
 for(const [url,auth,status] of [
  ['https://fixture.invalid/','Bearer '+token,404],
  ['https://fixture.invalid/v11/config','Bearer '+token,404],
  ['https://fixture.invalid/v11/connect','Bearer '+token,404],
  ['https://fixture.invalid/api/library','Bearer '+token,404],
  ['http://fixture.invalid/v11/api/library','Bearer '+token,400],
  ['https://fixture.invalid/v11/api/library','Bearer bad, Bearer '+token,401],
 ]){
  const reply=await worker.fetch(new Request(url,{headers:{authorization:auth}}));
  assert.equal(reply.status,status);assert.match(reply.headers.get('cache-control'),/no-store/);
 }
});
