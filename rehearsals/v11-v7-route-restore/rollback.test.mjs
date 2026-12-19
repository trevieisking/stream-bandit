import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import assert from 'node:assert/strict';
const pins=JSON.parse(await readFile(new URL('./pinned-routes.json',import.meta.url)));
const legacy=new Map(),candidate=new Map();
function blob(bytes){
 return createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
}
for(const [name,id] of Object.entries(pins.legacy)){
 const bytes=await readFile(new URL('./legacy/'+name,import.meta.url));
 assert.equal(blob(bytes),id,'V7 pinned '+name);
 legacy.set('/'+name,bytes);
}
for(const [id,{path,blob:expected}] of Object.entries(pins.candidate)){
 const bytes=await readFile(new URL('./candidate/'+path,import.meta.url));
 assert.equal(blob(bytes),expected,'V11 pinned '+path);
 candidate.set(id,{path:'/'+path,bytes});
}
const redirects={
 '/library-global-helpers-v7-4-8-test.html':'library',
 '/player-2-clean-machine-v7-12-58-test.html':'queue',
 '/continue-watching-global-helpers-v7-3-9-test.html':'saved',
 '/web-builder-account-control-hub-v7-12-263-test.html':'studio'
};
// Simulate a release pointer, not production GitHub Pages routing or authentication.
let release='v7';
const server=createServer((req,res)=>{
 const path=new URL(req.url,'http://127.0.0.1').pathname;
 const noStore={'cache-control':'no-store, private','x-content-type-options':'nosniff','content-type':'text/html; charset=utf-8'};
 const send=(status,b='',headers={})=>{res.writeHead(status,{...noStore,...headers});res.end(b);};
 if(req.method!=='GET')return send(405);
 if(path.startsWith('/__fixture_v11_private/')){
  if(release!=='v11')return send(404);
  if(req.headers.authorization!=='Bearer fictional-session')return send(401);
  return send(200,'Only fictional data');
 }
 if(release==='v11'&&(path==='/'||path==='/index.html'))return send(200,candidate.get('watch').bytes);
 if(release==='v11'&&Object.hasOwn(redirects,path)){
  const id=redirects[path];
  // No transfer of V7 private query strings or IDs by this preliminary route plan.
  return send(302,'',{location:candidate.get(id).path+(id==='saved'?'?tab=continue':'')});
 }
 if(release==='v11')for(const item of candidate.values())if(item.path===path)return send(200,item.bytes);
 const bytes=legacy.get(path==='/'?'/index.html':path);
 return bytes?send(200,bytes):send(404);
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const root='http://127.0.0.1:'+server.address().port;
const request=(path,opts={})=>fetch(root+path,{...opts,redirect:'manual',cache:'no-store'});
const expectPage=async(path,id)=>{
 const r=await request(path);
 assert.equal(r.status,200,path);
 assert.match(r.headers.get('cache-control'),/no-store/);
 assert.equal(blob(Buffer.from(await r.arrayBuffer())),id,path);
};
async function legacyProof(){
 await expectPage('/',pins.legacy['index.html']);
 for(const [path,id] of Object.entries(pins.legacy))await expectPage('/'+path,id);
 const r=await request('/__fixture_v11_private/data',{headers:{authorization:'Bearer fictional-session'}});
 assert.equal(r.status,404);
 assert.equal((await request(candidate.get('watch').path)).status,404);
}
try{
 await legacyProof();
 release='v11';
 await expectPage('/',pins.candidate.watch.blob);
 await expectPage('/manic-records.html',pins.legacy['manic-records.html']);
 await expectPage('/manic-studio.html',pins.legacy['manic-studio.html']);
 for(const [path,id] of Object.entries(redirects)){
  const r=await request(path+'?id=old-fixture-title');
  assert.equal(r.status,302);
  const dest=r.headers.get('location');
  assert.equal(dest,candidate.get(id).path+(id==='saved'?'?tab=continue':''));
  await expectPage(dest,pins.candidate[id].blob);
 }
 assert.equal((await request('/__fixture_v11_private/data')).status,401);
 assert.equal((await request('/__fixture_v11_private/data',{headers:{authorization:'Bearer fictional-session'}})).status,200);
 release='v7';
 await legacyProof();
 assert.equal((await request('/__fixture_v11_private/data',{method:'POST'})).status,405);
 console.log('PASS: seven original routes verified byte-for-byte (and root alias), five staged V11 pages matched, Manic unchanged, old bookmarks reverted, staged private route unavailable after restore. Local route rehearsal only.');
}finally{server.closeAllConnections();await new Promise(r=>server.close(r));}
