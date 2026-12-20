import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Miniflare, convertV4MiniflareOptions } from 'miniflare';

const origin = 'https://preview.example';
const route = '/v11/api/owner-preflight';
const compat = '2026-12-16';
const assetTypes = [['/','index.html'], ['/studio.css','studio.css'], ['/studio.mjs','studio.mjs']];
const exactPath = process.env.SBV11_LOCAL_LOCKED_DIST;
const fixtures = new Map(assetTypes.map(([url,name])=>[url,Buffer.from('Original demo '+name)]));
const standaloneOriginal = `const assets = ${JSON.stringify(Object.fromEntries([...fixtures].map(([p,b])=>[p,b.toString()])))}; export default {
 fetch(req) { const path=new URL(req.url).pathname;
 if (Object.hasOwn(assets,path)) return new Response(assets[path]);
 if (path==='/v11') return new Response('Stream Bandit V11 is locked for verification.',{status:503});
 return new Response('Not found.', {status:404}); } }`;
const executable = `
import original from './locked.mjs';
import {wrapPreviewOwnerRoute} from './preview-owner-route.mjs';
const owner = 'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa';
const member = 'bbbbbbbb-bbbb-4bbb-bbbb-bbbbbbbbbbbb';
const deployed = wrapPreviewOwnerRoute(original,{expectedOrigin:${JSON.stringify(origin)},fetcher:async (url, init)=>{
  const u = new URL(url);
  if(u.origin!=='https://fixture.supabase.co'||init.headers.apikey!=='sb_publishable_fixture'||init.redirect!=='error') throw Error('incorrect provider request');
  const identity=init.headers.authorization?.split('.')[1];
  const id=identity==='owner'||identity==='suspended'?owner:member;
  switch(u.pathname){
    case '/auth/v1/user': return identity==='expired'?Response.json({}, {status:401}):Response.json({id,is_anonymous:false});
    case '/rest/v1/rpc/sb_is_owner': return Response.json(identity==='owner'||identity==='suspended');
    case '/rest/v1/sb_profiles':
      if(u.searchParams.get('id')!=='eq.'+id) throw Error('not the matching profile');
      return Response.json([{id,account_status:identity==='suspended'?'suspended':'active'}]);
    default: throw Error('unexpected provider route');
  }
}});
export default deployed;
`;
test('local Workerd: prove owner route, lock, original assets and restoration', async () => {
 const dir = await mkdtemp(join(tmpdir(),'sbv11-owner-workerd-'));
 const runtimes=[];
 try {
   let original=standaloneOriginal, composer='export {};';
   if(exactPath){
     [original,composer]=await Promise.all([
       readFile(join(exactPath,'server','index.js'),'utf8'),
       readFile(join(exactPath,'server','compose.mjs'),'utf8')
     ]);
     for(const [url,name] of assetTypes) fixtures.set(url, await readFile(join(exactPath,name)));
   }
   const api=await readFile(new URL('./preview-owner-route.mjs',import.meta.url),'utf8');
   const auth=await readFile(new URL('./owner-preflight.mjs',import.meta.url),'utf8');
   const start = (variant) => {
     const prior=variant==='restored';
     const m = new Miniflare({ ...convertV4MiniflareOptions({
       compatibilityDate:compat,
       modules: [
         { type:'ESModule',path:join(dir,'entry.mjs'),contents:prior?"export {default} from './locked.mjs';":executable },
         { type:'ESModule',path:join(dir,'locked.mjs'),contents:original },
         { type:'ESModule',path:join(dir,'compose.mjs'),contents:composer },
         { type:'ESModule',path:join(dir,'preview-owner-route.mjs'),contents:api },
         { type:'ESModule',path:join(dir,'owner-preflight.mjs'),contents:auth }
       ],
       modulesRoot:dir,
       bindings:variant==='enabled'?{SBV11_OWNER_PREFLIGHT_ENABLED:'true',
        SBV11_SUPABASE_PUBLISHABLE_KEY:'sb_publishable_fixture',SBV11_SUPABASE_URL:'https://fixture.supabase.co'}:{}
     }), telemetry:{enabled:false} });
     runtimes.push(m);return m;
   };
   const req=(runtime,id='',from=origin)=>runtime.dispatchFetch(origin+route,{method:'POST',
    headers:{origin:from,...(id?{authorization:'Bearer fixture.'+id+'.session'}:{})}});
   const enabled=start('enabled');
   for (const [id,status] of [['owner',200],['member',403],['suspended',403],['expired',401],['',401],['owner',200],['member',403]]) {
     const r=await req(enabled,id);assert.equal(r.status,status,id);
     assert.equal(r.headers.get('cache-control'),'private, no-store');
     assert.deepEqual(await r.json(),{ready:status===200});
   }
   assert.equal((await req(enabled,'owner','https://other.example')).status,403);
   assert.equal((await enabled.dispatchFetch(origin+route,{
     method:'POST', headers:{origin,authorization:'Bearer fixture.owner.session'}, body:'{}'
   })).status,400);
   const off=start('disabled');
   assert.equal((await req(off,'owner')).status,503);
   const restored=start('restored');
   assert.equal((await req(restored,'owner')).status,404);
   for(const r of [enabled,off,restored]){
     for(const [path,bytes] of fixtures) {
       const result=await r.dispatchFetch(origin+path);
       assert.equal(result.status,200);
       assert.deepEqual(Buffer.from(await result.arrayBuffer()),bytes);
     }
     const lock=await r.dispatchFetch(origin+'/v11');
     assert.equal(lock.status,503);
     assert.match(await lock.text(),/locked for verification/);
   }
 } finally {
   await Promise.allSettled(runtimes.map(r=>r.dispose()));
   await rm(dir,{force:true,recursive:true});
 }
});
