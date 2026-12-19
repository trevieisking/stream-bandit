import {test} from 'node:test';
import assert from 'node:assert/strict';
import {makeFence} from './progress-fence.mjs';
import {makeAccountWrites,makePostgrestWrite} from './account-writes.mjs';
const a='75186ccc-6494-4eb1-a97a-f30cbd68fed1',b='ddbda0b5-34fb-4cf7-b26c-5a49df2accf7',movie='25307e29-2574-4da1-87c9-09ea39a3c933';
const origin='https://example.test';
function fixture(enabled=true){
 let calls=[],active=true,rows=new Map();
 const perform=makePostgrestWrite({request:async x=>{
  calls.push(x);const add=x.method==='POST';const user=x.token.startsWith('FictionalA')?a:b;
  assert.equal(add?x.body.user_id:x.query.user_id,'eq.'+user===x.query.user_id?'eq.'+user:user);
  const name=[x.path,user,movie].join('/');
  if(add&&(!rows.has(name)||x.prefer.includes('merge')))rows.set(name,x.body);
  if(!add)rows.delete(name);
  return {ok:true};
 }});
 const progressFence=makeFence({now:()=>Date.parse('2026-12-19T21:54:00Z'),request:async x=>{
  calls.push(x);
  const u=x.token.startsWith('FictionalA')?a:b;
  const rowKey=['/rest/v1/sb_watch_progress',u,movie].join('/');
  const old=rows.get(rowKey);
  if(x.method==='POST'&&old||x.method==='PATCH'&&x.query.last_watched_at!=='eq.'+old?.last_watched_at)return {ok:true,data:[]};
  const row={...x.body,user_id:u,movie_id:movie};rows.set(rowKey,row);
  return {ok:true,data:[row]};
 }});
 const api=makeAccountWrites({enabled,origin,perform,progressFence,authorize:async (token,id)=>({id:token.startsWith('FictionalA')?a:b,active,canUseTitle:id===movie,duration:92})});
 const post=(x,actor='A',overrides={})=>api({method:'POST',path:'/api/account/action',requestOrigin:origin,bearer:'Bearer Fictional'+actor+'viewerfixture222',body:JSON.stringify(x),...overrides});
 return {post,calls,rows,revoke:()=>{active=false;}};
}
test('disabled default and ordinary invalid requests never write',async()=>{
 const x=fixture(false);assert.equal((await x.post({kind:'like',movieId:movie,on:true})).status,503);assert.equal(x.calls.length,0);
 const y=fixture();for(const [overrides,exp] of [[{bearer:''},401],[{requestOrigin:'https://other.test'},400],[{method:'GET'},400]]){
  assert.equal((await y.post({kind:'like',movieId:movie,on:true},'A',overrides)).status,exp);
 }
 assert.equal(y.calls.length,0);
});
test('three save types persist independently with idempotent retries',async()=>{
 const x=fixture();
 for(const kind of ['like','favourite','watchlist']){
  for(let i=0;i<2;i++)assert.equal((await x.post({kind,movieId:movie,on:true})).status,200);
  assert.equal((await x.post({kind,movieId:movie,on:true},'B')).status,200);
 }
 assert.equal(x.rows.size,6);
 for(let i=0;i<2;i++)assert.equal((await x.post({kind:'like',movieId:movie,on:false})).status,200);
 assert.equal(x.rows.size,5);
 assert([...x.rows.keys()].some(k=>k.includes('/sb_likes/'+b)));
});
test('no caller-supplied actor, wrong title or suspended account can write',async()=>{
 const x=fixture();
 assert.equal((await x.post({kind:'like',movieId:movie,on:true,user_id:b})).status,400);
 assert.equal((await x.post({kind:'like',movieId:b,on:true})).status,403);
 x.revoke();assert.equal((await x.post({kind:'like',movieId:movie,on:true})).status,403);
 assert.equal(x.calls.length,0);
});
test('progress stays exact, is separate per viewer, and completion is checked',async()=>{
 const x=fixture();
 assert.equal((await x.post({kind:'progress',movieId:movie,expected:null,seconds:94,finished:false})).status,400);
 assert.equal((await x.post({kind:'progress',movieId:movie,expected:null,seconds:10,finished:true})).status,400);
 const prior=await x.post({kind:'progress',movieId:movie,expected:null,seconds:4.125,finished:false});
 await x.post({kind:'progress',movieId:movie,expected:null,seconds:17,finished:false},'B');
 assert.deepEqual([...x.rows.values()].map(r=>r.progress_seconds),[4.13,17]);
 const finish=await x.post({kind:'progress',movieId:movie,expected:prior.body.revision,seconds:92,finished:true});
 assert.equal(finish.status,200);
 assert.equal((await x.post({kind:'progress',movieId:movie,expected:prior.body.revision,seconds:3,finished:false})).status,409);
 assert.deepEqual([...x.rows.values()].map(r=>r.finished),[true,false]);
 assert(x.calls.filter(c=>c.method==='POST').every(c=>c.query.on_conflict==='user_id,movie_id'));
});
