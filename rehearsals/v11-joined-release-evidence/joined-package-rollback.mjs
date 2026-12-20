import {createServer,request} from 'node:http';
import {readFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';

export async function startPackageRollback({packageDir,archiveHash,legacyDir,legacyPins,pgliteModule}){
 const manifestBytes=await readFile(resolve(packageDir,'checksums.json'));
 assert.equal(createHash('sha256').update(manifestBytes).digest('hex'),'8efba21da7d9c23e6d91cdec52eef2f5791045f604fd7e9516d92aaa4e6d556b','package manifest');
 const manifest=JSON.parse(manifestBytes);
 const packaged=(await readdir(packageDir,{recursive:true,withFileTypes:true})).filter(x=>!x.isDirectory())
  .map(x=>resolve(x.parentPath,x.name).slice(resolve(packageDir).length+1)).sort();
 assert.deepEqual(packaged,[...Object.keys(manifest),'checksums.json'].sort());
 for(const [file,expected] of Object.entries(manifest)) {
  assert.equal(createHash('sha256').update(await readFile(resolve(packageDir,file))).digest('hex'),expected,file);
 }
 const legacyBytes=await readFile(legacyPins);
 assert.equal(createHash('sha256').update(legacyBytes).digest('hex'),'12a5752a87fabb59c43eafe017aa9f157abbd370669f28931d0700861e8d644a','legacy pin manifest');
 const files=JSON.parse(legacyBytes);
 const legacy=new Map();
 for(const [file,git] of Object.entries(files.legacy)){
  assert.match(file,/^[a-z0-9.-]+\.html$/);
  const bytes=await readFile(resolve(legacyDir,file));
  assert.equal(createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),git,file);
  legacy.set('/'+file,bytes);
 }
 const routes=new Map([
  ['/library-global-helpers-v7-4-8-test.html','/watch-check/stream-bandit-library-v11.0.001-build-018-test.html'],
  ['/player-2-clean-machine-v7-12-58-test.html','/watch-check/stream-bandit-queue-v11.0.001-build-018-test.html'],
  ['/continue-watching-global-helpers-v7-3-9-test.html','/watch-check/stream-bandit-saved-v11.0.001-build-018-test.html?tab=continue'],
  ['/web-builder-account-control-hub-v7-12-263-test.html','/watch-check/stream-bandit-studio-v11.0.001-build-018-test.html']
 ]);
 const {launchJoinedFixture}=await import(pathToFileURL(resolve(packageDir,'joined/joined-preview.mjs')).href);
 const options={visualDir:resolve(packageDir,'visual'),accountDir:resolve(packageDir,'account'),
  writesDir:resolve(packageDir,'writes'),pgliteModule,playbackDir:resolve(packageDir,'playback'),
  hlsFile:resolve(packageDir,'vendor/dist/hls.min.js'),connectVisualSaves:true,connectPlayerResume:true,guardTabs:true};
 let live=null, mode='legacy', origin;
 const active=new Set();
 function send(res,status,data='',more={}){
  res.writeHead(status,{'content-type':'text/html; charset=utf-8','cache-control':'private, no-store',
   'x-content-type-options':'nosniff','content-security-policy':"default-src 'none';frame-ancestors 'none'",...more});res.end(data);
 }
 const server=createServer((req,res)=>{
  if(req.headers.host!==new URL(origin).host||!/^\/(?!\/)/.test(req.url))return send(res,421);
  const url=new URL(req.url,origin);
  if(mode==='switching')return send(res,503,'Local rollback transition');
  const legacyHTML=legacy.get(url.pathname==='/'?'/index.html':url.pathname);
  if(mode==='legacy'||['/manic-studio.html','/manic-records.html'].includes(url.pathname)){
   if(req.method!=='GET'&&req.method!=='HEAD')return send(res,405);
   return legacyHTML?send(res,200,req.method==='GET'?legacyHTML:''):send(res,404,'Not available in V7 fixture');
  }
  if(req.method==='GET'&&routes.has(url.pathname))return send(res,302,'',{location:routes.get(url.pathname)});
  const target=new URL(live.origin);
  if(req.method==='POST'&&req.headers.origin!==origin)return send(res,403);
  const headers={};
  for(const k of ['accept','accept-language','cookie','authorization','content-type','content-length','apikey','x-v11-fixture-context'])if(req.headers[k])headers[k]=req.headers[k];
  if(req.headers.origin===origin)headers.origin=target.origin;
  let done;
  const drained=new Promise(r=>{done=r;});active.add(drained);
  res.once('close',()=>{active.delete(drained);done();});
  const upstream=request(target,{path:url.pathname+url.search,method:req.method,headers,timeout:6000},r=>{
   res.writeHead(r.statusCode,{...r.headers,'cache-control':'private, no-store'});
   r.pipe(res);
  });
  upstream.once('timeout',()=>upstream.destroy());
  upstream.once('error',()=>{if(!res.headersSent)send(res,502,'Local test host unavailable');else res.end();});
  req.once('aborted',()=>upstream.destroy());
  req.pipe(upstream);
 });
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 origin='http://127.0.0.1:'+server.address().port;
 return {
  origin,legacy,routes,archiveHash,
  async cut(){
   assert.equal(mode,'legacy');mode='switching';
   try{live=await launchJoinedFixture(options);mode='candidate';}catch(e){mode='legacy';throw e;}
  },
  async rollback(){
   assert.equal(mode,'candidate');mode='switching';
   // New work is already stopped. Settle or time out accepted local HTTP work;
   // then destroy the old isolated instance instead of carrying its sessions.
   await Promise.allSettled([...active]);
   await live.close();live=null;mode='legacy';
  },
  async close(){
   if(live)await live.close();
   server.closeAllConnections();await new Promise(ok=>server.close(ok));
  }
 };
}
