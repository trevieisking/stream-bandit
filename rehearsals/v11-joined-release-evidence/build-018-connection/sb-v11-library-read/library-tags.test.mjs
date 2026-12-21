import test from 'node:test';
import assert from 'node:assert/strict';
import {makeRead} from './library.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',url='https://xzxqfrvqdgkzwujbkdbk.supabase.co';
const id='12345678-1234-1234-1234-123456789abc';
function fixture({auth=200,owner=true,active=true,revoke=false,catalogue=200}={}){
 let checks=0,calls=[];
 const fetcher=async(u,options)=>{
  const uri=new URL(u);calls.push({uri,options});
  if(uri.pathname.endsWith('/user'))return Response.json({id,is_anonymous:false},{status:auth});
  if(uri.pathname.endsWith('/sb_is_owner'))return Response.json(owner&&!(revoke&&++checks>1));
  if(uri.pathname.endsWith('/sb_profiles'))return Response.json([{id,account_status:active?'active':'blocked'}]);
  return Response.json([{id,title:'Fictional test',year:'2026',description:'Test',genres:['Drama'],tags:['Space','Family',null,42],thumbnail_url:url+'/storage/v1/object/public/stream-bandit-images/fixture.jpg',private_url:'excluded',mux_playback_id:'excluded'}],{status:catalogue});
 };
 const read=makeRead({projectUrl:url,anonKey:'fictional anon',fetcher});
 const call=(headers={},method='POST',params='?offset=0')=>read(new Request(url+'/functions/v1/sb-v11-library-read'+params,{method,headers:{origin,authorization:'Bearer fake.test.jwt',...headers}}));
 return {call,calls};
}
test('preflight exact allowed origin; cross-origin refused; no provider calls',async()=>{const f=fixture();const a=await f.call({},'OPTIONS');assert.equal(a.status,204);assert.equal(a.headers.get('access-control-allow-origin'),origin);const b=await f.call({origin:'https://elsewhere.example'});assert.equal(b.status,403);assert.equal(b.headers.get('access-control-allow-origin'),null);assert.equal(f.calls.length,0)});
test('missing token, GET and invalid pagination are denied before provider',async()=>{const f=fixture();assert.equal((await f.call({authorization:''})).status,401);assert.equal((await f.call({},'GET')).status,405);assert.equal((await f.call({},'POST','?offset=1')).status,400);assert.equal(f.calls.length,0)});
test('invalid user, non-owner, blocked profile all denied',async()=>{for(const [opt,status] of [[{auth:401},401],[{owner:false},403],[{active:false},403]]){const f=fixture(opt);assert.equal((await f.call()).status,status);assert(!f.calls.some(x=>x.uri.pathname.endsWith('sb_movies')))}});
test('active owner gets only allowlisted real metadata and caller RLS',async()=>{const f=fixture();const r=await f.call();assert.equal(r.status,200);const a=await r.json();assert.equal(a.items[0].title,'Fictional test');assert.deepEqual(a.items[0].tags,['Space','Family']);assert(f.calls[3].uri.searchParams.get('select').split(',').includes('tags'));assert.equal(a.items[0].artwork,url+'/storage/v1/object/public/stream-bandit-images/fixture.jpg');assert(!('private_url' in a.items[0]));assert(!('mux_playback_id' in a.items[0]));assert.equal(f.calls.length,7);for(const c of f.calls){assert.equal(c.options.headers.authorization,'Bearer fake.test.jwt');assert.equal(c.options.headers.apikey,'fictional anon')}assert.equal(f.calls[3].uri.searchParams.get('status'),'eq.published');assert.equal(r.headers.get('cache-control'),'private, no-store')});
test('revocation after catalogue read denies metadata; provider failure avoids leak and shows stage',async()=>{const r=await fixture({revoke:true}).call();assert.equal(r.status,403);assert.deepEqual(await r.json(),{ok:false});const p=await fixture({catalogue:503}).call();assert.equal(p.status,503);assert.deepEqual(await p.json(),{ok:false,stage:'catalogue'})});
