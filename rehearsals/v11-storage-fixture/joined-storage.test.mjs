import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,writeFile,unlink} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {randomUUID,createHash} from 'node:crypto';
import {stitchStorage} from './stitch-storage.mjs';
const root=resolve(process.env.V11_PACKAGE_DIR??'.');
const joined=resolve(root,'joined');
const sample=resolve(joined,'joined-storage-generated-'+randomUUID()+'.mjs');
const source=await readFile(resolve(joined,'joined-preview.mjs'),'utf8');
await writeFile(sample,stitchStorage(source,new URL('./storage-route.mjs',import.meta.url).href),{flag:'wx'});
try{
 const {launchJoinedFixture}=await import(pathToFileURL(sample).href);
 await test('one session connects DB, playback and storage; closing storage leaves the others correctly scoped',async()=>{
  const ctx=await launchJoinedFixture({visualDir:resolve(root,'visual'),accountDir:resolve(root,'account'),
   playbackDir:resolve(root,'playback'),hlsFile:resolve(root,'vendor/dist/hls.min.js'),
   writesDir:resolve(root,'writes'),pgliteModule:process.env.PGLITE_MODULE});
  try{
   const {origin}=ctx,route='/fixture-storage/header-logo';
   const publicFetch=(path,opt)=>fetch(origin+path,opt);
   const auth=await publicFetch('/auth/v1/token',{method:'POST',headers:{origin,apikey:'sb_publishable_fixture','content-type':'application/json'},body:JSON.stringify({email:'owner@example.test',password:'fictional-only'})});
   assert.equal(auth.status,200);
   const access=(await auth.json()).access_token,cookie=auth.headers.get('set-cookie').split(';')[0];
   const request=(path,method='GET',extra={})=>publicFetch(path,{method,headers:{cookie,authorization:'Bearer '+access,origin,...extra}});
   const library=async()=>assert.equal((await request('/api/library')).status,200);
   const lease=async()=>assert.equal((await request('/playback/lease','POST')).status,200);
   assert.equal((await request(route)).status,503);await library();await lease();
   assert.equal(await ctx.connectStorage(),'ready');assert.equal((await request(route,'POST')).status,201);
   const updated=await Promise.all([request(route),request('/api/library'),request('/playback/lease','POST')]);
   assert.deepEqual(updated.map(r=>r.status),[200,200,200]);
   assert.match(updated[0].headers.get('cache-control'),/no-store/);
   assert.equal(createHash('sha256').update(Buffer.from(await updated[0].arrayBuffer())).digest('hex'),'0829331e7195e34834d02aac9c20516ab9812995b57a66e12817c34c4f1086d8');
   assert.equal((await publicFetch(route)).status,401);
   ctx.disconnectStorage();assert.equal((await request(route)).status,503);await library();await lease();
   assert.equal(await ctx.connectStorage(),'ready');assert.equal((await request(route)).status,200);
   assert.equal((await request(route,'DELETE')).status,204);
   assert.equal((await request(route)).status,404);
   assert.equal((await request('/auth/v1/logout','POST',{apikey:'sb_publishable_fixture'})).status,204);
   assert.deepEqual((await Promise.all([request(route),request('/api/library'),request('/playback/lease','POST')])).map(r=>r.status),[401,401,403]);
   ctx.disconnectStorage();
  }finally{await ctx.close();}
 });
}finally{await unlink(sample);}
