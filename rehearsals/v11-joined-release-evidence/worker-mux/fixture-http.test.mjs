import {test} from 'node:test';
import assert from 'node:assert/strict';
import {makeFixtureHttp} from './fixture-http.mjs';
const origin='https://fixture.invalid', expectedVisitor='fictional-site-owner';
const bearer='Bearer FictionalStreamBanditSession';
const url='https://stream.mux.com/FictionalId123.m3u8?token=placeholder';
function rig(enabled=true){
 let visitor=expectedVisitor, count=0, wrong=false, revoke=false;
 const app=makeFixtureHttp({origin,enabled,expectedVisitor,getHostVisitor:async()=>visitor,flow:async o=>{
  count++;
  if(o.bearer!==bearer)return {status:403};
  if(revoke)visitor=null;
  if(o.path==='/api/fixture-transfer')return {status:202,body:{url:'must-not-show',state:'processing',data:'hidden'}};
  return {status:200,body:{url:wrong?'https://invalid.example/':url,expiresAt:61000,extra:'hidden'}};
 }});
 const request=(path='/v11/api/fixture-playback',{method='POST',body='{}',site=origin,auth=bearer,host=origin}={})=>app.fetch(new Request(host+path,{
  method,body:method==='GET'?undefined:body,headers:{'content-type':'application/json',origin:site,authorization:auth}
 }));
 return {request,count:()=>count,visitor:v=>{visitor=v;},wrong:()=>{wrong=true;},revoke:()=>{revoke=true;}};
}
test('disabled and unapproved visitors never reach the fixture flow',async()=>{
 const off=rig(false);assert.equal((await off.request()).status,404);assert.equal(off.count(),0);
 const h=rig();h.visitor(null);assert.equal((await h.request()).status,404);h.visitor('signed-in-nonowner');assert.equal((await h.request()).status,404);assert.equal(h.count(),0);
});
test('fixture accepts only the selected same-origin JSON POST and bounded body',async()=>{
 const h=rig();for(const [path,opt,status] of [
  ['/api/fixture-playback',{},404],['/v11/api/fixture-playback?x=1',{},404],
  ['/v11/api/fixture-playback',{method:'GET'},405],['/v11/api/fixture-playback',{site:'https://other.invalid'},400],
  ['/v11/api/fixture-playback',{auth:''},401],['/v11/api/fixture-playback',{body:'{"a":1}'},400],
  ['/v11/api/fixture-playback',{host:'https://other.invalid'},404],
 ])assert.equal((await h.request(path,opt)).status,status);
 assert.equal(h.count(),0);
});
test('separate app authorization and minimized receipt and playback response',async()=>{
 const h=rig();assert.equal((await h.request(undefined,{auth:'Bearer FictionalWrongAppSession'})).status,403);
 const begin=await h.request('/v11/api/fixture-transfer');assert.equal(begin.status,202);assert.deepEqual(await begin.json(),{state:'processing'});
 const r=await h.request();assert.equal(r.status,200);assert.deepEqual(await r.json(),{url,expiresAt:61000});assert.match(r.headers.get('cache-control'),/no-store/);
 h.wrong();assert.equal((await h.request()).status,502);
});
test('access removed while awaiting a response suppresses the playback link',async()=>{
 const h=rig();h.revoke();const r=await h.request();assert.equal(r.status,404);assert.doesNotMatch(await r.text(),/stream\.mux\.com/);
});
