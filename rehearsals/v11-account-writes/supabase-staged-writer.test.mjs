import assert from 'node:assert/strict';
import {test} from 'node:test';
import {makeStagedSupabaseWriter} from './supabase-staged-writer.mjs';

const provider='https://fixture.supabase.co',origin='https://v11.example.test';
const ownerId='75186ccc-6494-4eb1-a97a-f30cbd68fed1',fixtureTitleId='ddbda0b5-34fb-4cf7-b26c-5a49df2accf7';
const another='01226e8c-2120-45f2-abad-d02d0d12d414';
const key='sb_publishable_fixture',token='fixture-owner.session.identifier';
const seed='2026-12-19T23:59:00.000Z';
const config={enabled:true,mode:'provider-double',origin,provider,key,ownerId,fixtureTitleId};
const call=(fn,body,extra={})=>fn({method:'POST',path:'/api/account/action',requestOrigin:origin,
 bearer:'Bearer '+token,body:JSON.stringify({movieId:fixtureTitleId,...body}),...extra});
const like={kind:'like',on:true};
const progress={kind:'progress',expected:seed,seconds:15.08,finished:false};
function double(mode='ok'){
 const calls=[];let sessionChecks=0;
 const transport=async(u,opts)=>{
  const path=u.pathname;
  assert.equal(u.origin,provider);
  assert.equal(opts.headers.apikey,key);
  assert.equal(opts.headers.authorization,'Bearer '+token);
  assert.equal(opts.redirect,'error');
  const body=opts.body?JSON.parse(opts.body):undefined;
  calls.push({path,method:opts.method,query:Object.fromEntries(u.searchParams),prefer:opts.headers.prefer,body});
  if(path==='/auth/v1/user')return Response.json({id:mode==='other-user'?another:ownerId},{status:mode==='bad-token'?401:200});
  if(path==='/rest/v1/sb_profiles')return Response.json([{id:ownerId,account_status:mode==='suspended'?'suspended':'active'}]);
  if(path==='/rest/v1/rpc/sb_is_owner')return Response.json(mode==='not-owner'?false:true);
  if(path==='/rest/v1/sb_movies')return Response.json([{
   id:fixtureTitleId,owner_id:mode==='foreign-title'?another:ownerId,status:mode==='draft-title'?'draft':'published',
   duration_seconds:mode==='unknown-duration'?null:'92.50'
  }]);
  if(mode==='timeout')throw Error('Response lost');
  if(path==='/rest/v1/sb_watch_progress')return Response.json(mode==='conflict'?[]:[{
   user_id:ownerId,movie_id:fixtureTitleId,last_watched_at:body.last_watched_at
  }]);
  return new Response(null,{status:204});
 };
 return {calls,writer:makeStagedSupabaseWriter({...config,transport,now:()=>Date.parse('2026-12-20T00:00:00.000Z'),
  sessionIsCurrent:async t=>t===token&&mode!=='revoked'&&!(mode==='revoked-before-write'&&++sessionChecks>1)})};
}
test('disabled sends no provider request and no real environment can be enabled',async()=>{
 const transport=()=>assert.fail('provider called while disabled');
 const off=makeStagedSupabaseWriter({transport});
 assert.equal((await call(off,like)).status,503);
 for(const override of [{key:'sb_secret_fake'},{provider:'https://xzxqfrvqdgkzwujbkdbk.supabase.co'},{provider:'https://unrelated.example'},{mode:'production'}]){
  assert.throws(()=>makeStagedSupabaseWriter({...config,transport,sessionIsCurrent:()=>true,...override}),/Only the approved/);
 }
});
test('origin, input, owner and title failures stop before mutations',async()=>{
 const bad=double();
 for(const [input,extra] of [[like,{requestOrigin:'https://elsewhere.test'}],[{...like,user_id:another},{}],[{...like,movieId:another},{}],[like,{bearer:''}]]){
  assert.notEqual((await call(bad.writer,input,extra)).status,200);
 }
 assert.equal(bad.calls.length,0);
 for(const fail of ['bad-token','other-user','suspended','not-owner','foreign-title','draft-title','revoked','revoked-before-write']){
  const {calls,writer}=double(fail);
  assert.notEqual((await call(writer,like)).status,200,fail);
  assert.ok(calls.every(c=>c.method==='GET'||c.path==='/rest/v1/rpc/sb_is_owner'),fail);
 }
});
test('own scoped saved rows use exact minimal PostgREST methods',async()=>{
 const {calls,writer}=double();
 for(const kind of ['like','favourite','watchlist']){
  assert.equal((await call(writer,{kind,on:true})).status,200);
  const insert=calls.at(-1);assert.equal(insert.method,'POST');
  assert.deepEqual(insert.body,{user_id:ownerId,movie_id:fixtureTitleId});
  assert.equal(insert.query.on_conflict,'user_id,movie_id');
  assert.equal(insert.prefer,'resolution=ignore-duplicates,return=minimal');
  assert.equal((await call(writer,{kind,on:false})).status,200);
  const remove=calls.at(-1);assert.equal(remove.method,'DELETE');
  assert.deepEqual(remove.query,{user_id:'eq.'+ownerId,movie_id:'eq.'+fixtureTitleId});
 }
});
test('progress uses real-shaped duration and conditional revision; no retry on failure',async()=>{
 let d=double();
 assert.equal((await call(d.writer,progress)).status,200);
 assert.deepEqual(d.calls.at(-1).query,{user_id:'eq.'+ownerId,movie_id:'eq.'+fixtureTitleId,last_watched_at:'eq.'+seed,select:'user_id,movie_id,last_watched_at'});
 assert.equal(d.calls.at(-1).method,'PATCH');
 assert.equal(d.calls.at(-1).body.progress_seconds,15.08);
 d=double('conflict');assert.equal((await call(d.writer,progress)).status,409);
 d=double('unknown-duration');assert.equal((await call(d.writer,progress)).status,400);
 assert.ok(d.calls.every(c=>c.method==='GET'||c.path==='/rest/v1/rpc/sb_is_owner'));
 d=double('timeout');assert.equal((await call(d.writer,progress)).status,502);
 assert.equal(d.calls.filter(c=>c.path==='/rest/v1/sb_watch_progress').length,1);
});
