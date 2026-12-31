import test from 'node:test';import assert from 'node:assert/strict';
import {makeGroupCoverHandler,groupCoverPath,validCoverWebp,kinds} from '../dist/server/group-cover018.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',id='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',owner='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',other='cccccccc-cccc-4ccc-8ccc-cccccccccccc';
const red='UklGRmAAAABXRUJQVlA4IFQAAABwBACdASpgADYAPpFIoUylpCMiIWgAsBIJaQDU9oAACzUzWmzZs2bNmzYwAAD+7qY//7jsDdeLf/+5wP+5wP+5wP42pv+2z2zGU6iR0VWOg1hAAAA=',blue='UklGRlQAAABXRUJQVlA4IEgAAAAQBACdASpgADYAPpFIoUylpCMiIWgAsBIJaQAAC1SNON2mzZs2bNmeAAD+9Vi///ucD//ZwP/9nA/jr/9eqWuTo/hrR8cAAAA=';
const req=(v,headers={})=>new Request(origin+groupCoverPath,{method:'POST',headers:{origin,authorization:'Bearer a.b.c','content-type':'application/json','oai-authenticated-user-id':'fixture',...headers},body:JSON.stringify(v)});
function fixture(){
 let actor=owner,mode='good',calls=[],rows=new Map();const fetcher=async(url,o)=>{
  assert.equal(url,'https://xzxqfrvqdgkzwujbkdbk.supabase.co/rest/v1/rpc/sb_v11_own_group_cover');assert.equal(o.headers.authorization,'Bearer a.b.c');assert.equal(o.cache,'no-store');assert.equal(o.redirect,'error');
  const v=JSON.parse(o.body);calls.push(v);if(actor!==owner)return new Response(null,{status:403});
  const row=rows.get(v.p_kind)??{ok:true,id,kind:v.p_kind,revision:0,webp:null,changed:false};
  if(mode==='malformed')return Response.json({...row,webp:'bad'});
  if(v.p_action==='read')return Response.json({...row,changed:false});
  if(v.p_revision!==row.revision)return new Response(null,{status:409});
  const changed=row.webp!==v.p_webp,after={...row,webp:v.p_webp,revision:row.revision+(changed?1:0),changed};rows.set(v.p_kind,after);
  if(mode==='race')rows.set(v.p_kind,{...after,revision:after.revision+1,webp:blue});if(mode==='revoked')actor=other;
  return Response.json(after);
 };
 const handler=makeGroupCoverHandler({fetcher,verifyActor:async()=>actor,now:()=>Date.UTC(2026,11,26)});
 const run=async(v,h)=>{const r=await handler(req(v,h));return [r.status,await r.json()]};
 return {run,rows,calls,setMode:m=>mode=m,setActor:a=>actor=a};
}
test('canonical bounded raster WebP accepts generated fixture, rejects fake, animated, malformed sizes and metadata',()=>{
 assert.equal(validCoverWebp(red),true);assert.equal(validCoverWebp(blue),true);for(const x of ['data:image/webp;base64,'+red,'AAAA',red.slice(0,-4),'A'.repeat(174765),Buffer.from('<svg></svg>').toString('base64'),red.replace(/^./,'A')])assert.equal(validCoverWebp(x),false);
 for(const type of ['ANIM','EXIF','XMP ']){const b=Buffer.from(red,'base64');b.write(type,12);assert.equal(validCoverWebp(b.toString('base64')),false);}
});
test('private exact typed read/write/replace/remove, current revision and no cross-kind crossover',async()=>{
 const f=fixture();for(const kind of kinds){const r={action:'read',id,kind};assert.equal((await f.run(r))[1].revision,0);const s={action:'save',id,kind,revision:0,webp:red};assert.equal((await f.run(s))[1].revision,1);assert.equal((await f.run(r))[1].webp,red);assert.equal((await f.run({...s,webp:blue}))[0],409);}
 assert.equal((await f.run({action:'save',kind:'playlist',id,revision:1,webp:blue}))[1].webp,blue);
 assert.equal((await f.run({action:'remove',kind:'playlist',id,revision:2,confirm:true}))[1].revision,3);
 assert.equal((await f.run({action:'read',kind:'channel',id}))[1].webp,red);assert.equal(f.rows.size,6);
});
test('unsigned/origin/invalid payload/foreign/expired fail without trusting IDs or raw data',async()=>{
 const f=fixture(),r={action:'read',kind:'playlist',id};assert.equal((await f.run(r,{'oai-authenticated-user-id':''}))[0],401);assert.equal((await f.run(r,{origin:'https://foreign.invalid'}))[0],403);
 for(const data of [{...r,ownerId:owner},{...r,kind:'other'},{...r,id:'bad'},{...r,action:'remove',revision:0},{...r,action:'save',revision:0,webp:'data:text/html.bad'}])assert.equal((await f.run(data))[0],400);
 assert.equal(f.calls.length,0);f.setActor(other);assert.equal((await f.run(r))[0],403);assert.equal((await makeGroupCoverHandler({now:()=>Date.UTC(2027,0,24)})(req(r))).status,403);
});
test('malformed, revoked, and concurrent readback never claim success',async()=>{
 for(const mode of ['malformed','revoked','race']){const f=fixture();f.setMode(mode);const r=await f.run({action:'save',kind:'playlist',id,revision:0,webp:red});assert.equal(r[0],mode==='malformed'?503:mode==='revoked'?403:409);}
});
