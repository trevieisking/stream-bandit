import {createServer} from 'node:http';
import {createHash,randomUUID} from 'node:crypto';
import {readFile,mkdtemp,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
const runFfmpeg=promisify(execFile);
import {makeFixtureFlow} from './fixture-flow.mjs';
import {makeIsolatedMuxTransport} from './provider-transport.mjs';
import {makeSlotLedger} from './slot-ledger.mjs';

const expected='7450cb67fb67072d5e7510367c00c6fd00832a026d613e9cddeaa73452fb0d56';
const logicalOrigin='https://v11-intake-fixture.invalid',expectedOwner='75186ccc-6494-4eb1-a97a-f30cbd68fed1',fixtureSlot='ddbda0b5-34fb-4cf7-b26c-5a49df2accf7';
const environment='FictionalV11Mux',organization='FictionalOrg42',uploadBucket='video-storage-fixture-uploads';
const uploadId='FixtureUpload11',assetId='FixtureAsset222',playId='FixturePlayback33';
const approvedMuxUploadOrigin='https://v11-rehearsal-upload-fixture.mux.com'; // only the transport double sees this host
const providerUpload=approvedMuxUploadOrigin+'/'+uploadBucket+'/'+uploadId+'?Signature=fixture&Expires=60';
const headerCookie='sb_intake_fixture';
const callsLimit=500;
const html=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>V11 upload and playback rehearsal</title><h1>Sample upload and playback</h1><p>Generated test clip. No real Mux account or uploads from your computer.</p>
<p><button id="sign">Use fictional owner sign-in</button> <button id="out">Sign out</button></p>
<p><button id="send">Upload generated sample</button> <button id="play">Check and play sample</button></p>
<p role="status"></p><video width="280" controls muted playsinline aria-label="Generated test video"></video>
<script src="/hls.js"></script><script src="/intake-browser.mjs" type="module"></script></html>`;
const script=`
import {makeHlsPlayer} from '/hls-lease-player.mjs';
const q=s=>document.querySelector(s),status=q('[role=status]');
const media=makeHlsPlayer(q('video'),Hls);
let current=null;
function reset(){current?.abort();current=null;media.clear();}
function post(path,signal){return fetch(path,{method:'POST',headers:{'content-type':'application/json'},body:'{}',cache:'no-store',signal});}
function click(selector,method){q(selector).onclick=async e=>{
 const b=e.currentTarget;if(b.disabled)return;
 b.disabled=true;
 try{await method();}catch{status.textContent='This rehearsal action could not be verified.';}
 finally{b.disabled=false;}
};}
click('#sign',async()=>{const r=await post('/sign-in');status.textContent=r.ok?'Fictional owner signed in.':'Sign-in unavailable.';});
click('#out',async()=>{reset();await post('/sign-out');status.textContent='Signed out.';});
click('#send',async()=>{
 const r=await post('/transfer');
 await r.json();
 status.textContent=r.status===202?'Processing the generated upload.':r.status===409?'A sample upload already exists.':
  r.status===401||r.status===403?'Fictional owner sign-in required.':'Sample upload could not be verified.';
});
click('#play',async()=>{
 reset();const pending=new AbortController();current=pending;
 const r=await post('/lease',pending.signal);
 if(current!==pending)return;
 if(!r.ok||r.status!==200){
  status.textContent=r.status===202?'Still processing.':r.status===401||r.status===403?'Fictional owner sign-in required.':'No approved sample is ready.';
  return;
 }
 const result=await r.json();
 const u=new URL(result.media,location.origin);
 if(u.origin!==location.origin||u.pathname!=='/sample/index.m3u8')throw Error();
 await media.load(u.href,{time:0,playing:()=>true,signal:pending.signal});
 if(current===pending)status.textContent='Playing the uploaded sample.';
});
window.addEventListener('pagehide',reset);
`;

export async function startBrowserMuxIntake({clipFile,playerDir,hlsFile,pgliteModule}){
 const fixture=await readFile(clipFile);
 if(createHash('sha256').update(fixture).digest('hex')!==expected)throw Error('Only the exact generated sample may be used.');
 const {makeMuxRehearsal}=await import(pathToFileURL(resolve(playerDir,'mux-guard.mjs')).href);
 const {PGlite}=await import(pgliteModule??'@electric-sql/pglite');
 const db=new PGlite();
 await db.exec(await readFile(new URL('./disposable-slot-schema.sql',import.meta.url),'utf8'));
 await db.query('insert into v11_upload_fixture.slots(slot_id,owner_id) values($1,$2)',[fixtureSlot,expectedOwner]);
 const slots=makeSlotLedger({query:(sql,args)=>db.transaction(async tx=>{await tx.exec('set local role v11_fixture_worker');return tx.query(sql,args);})});
 const tmp=await mkdtemp(resolve(tmpdir(),'sb-mux-browser-'));
 const sessions=new Set(),grants=new Map();
 let origin,phase='waiting',didTransfer=false,mutators={create:0,transfer:0,sign:0,external:0};
 let accesses=0;
 const verifyOwner=async access=>({id:expectedOwner,role:'owner',active:sessions.has(access)});
 const provider=makeIsolatedMuxTransport({enabled:true,isolatedUseReviewed:true,expectedEnvironmentId:environment,expectedOrganizationId:organization,
  blockedEnvironmentIds:['ProductionFixture','OtherProjectFixture'],expectedPermissions:['video:read','video:write'],
  origin:logicalOrigin,fixtureSlot,uploadBucket,approvedMuxUploadOrigin,approvedClipDigest:expected,tokenId:'fictional_only_key',tokenSecret:'fictional_only_secret',
  signing:{environmentId:environment,async signPlaybackId(id){if(id!==playId)throw Error();mutators.sign++;return randomUUID();}},
  fetcher:async(url,req)=>{
   if(++accesses>callsLimit)throw Error('Fixture call budget exhausted');
   if(req.redirect!=='error')throw Error();
   const body=data=>Response.json({data});
   if(url==='https://api.mux.com/system/v1/whoami')return body({environment_type:'development',environment_id:environment,organization_id:organization,permissions:['video:read','video:write']});
   if(url==='https://api.mux.com/video/v1/uploads'&&req.method==='POST'){
    if(!req.headers.authorization?.startsWith('Basic '))throw Error();
    const cfg=JSON.parse(req.body);mutators.create++;
    return body({id:uploadId,url:providerUpload,status:'waiting',...cfg});
   }
   if(url===providerUpload&&req.method==='PUT'){
    if(req.headers.authorization||!Buffer.from(req.body).equals(fixture))throw Error();
    mutators.transfer++;
    // These are the actual transferred fixture bytes, not an unrelated clip.
    await writeFile(resolve(tmp,'sample.mp4'),req.body,{flag:'wx',mode:0o600});
    await runFfmpeg('ffmpeg',['-nostdin','-loglevel','error','-i','sample.mp4','-c','copy','-hls_time','1','-hls_playlist_type','vod','-hls_segment_filename','clip%d.ts','index.m3u8'],{cwd:tmp,timeout:10000});
    didTransfer=true;return new Response(null,{status:200});
   }
   if(url==='https://api.mux.com/video/v1/uploads/'+uploadId)return body({id:uploadId,test:true,
    status:didTransfer&&phase!=='waiting'?'asset_created':'waiting',asset_id:assetId,
    new_asset_settings:{test:true,playback_policies:['signed'],passthrough:fixtureSlot}});
   if(url==='https://api.mux.com/video/v1/assets/'+assetId)return body({id:assetId,upload_id:uploadId,
    status:phase==='preparing'?'preparing':'ready',duration:4,test:true,passthrough:fixtureSlot,
    playback_ids:[{id:playId,policy:phase==='public'?'public':'signed'}]});
   mutators.external++;throw Error('Unexpected request to fictional provider');
  }
 });
 const flow=makeFixtureFlow({enabled:true,origin:logicalOrigin,expectedOwner,fixtureSlot,uploadBucket,approvedMuxUploadOrigin,fixture,approvedDigest:expected,verifyOwner,provider,slots,makePlaybackGuard:makeMuxRehearsal});
 const send=(res,status,body='',type='text/plain')=>{
  res.writeHead(status,{'content-type':type,'cache-control':'private, no-store','referrer-policy':'no-referrer','x-content-type-options':'nosniff'});res.end(body);
 };
 const json=(res,status,body={})=>send(res,status,JSON.stringify(body),'application/json');
 const server=createServer(async(req,res)=>{
  try{
   if(req.headers.host!==new URL(origin).host)return send(res,421);
   const url=new URL(req.url,origin);
   const p=url.pathname,token=req.headers.cookie?.split(';').map(x=>x.trim()).find(x=>x.startsWith(headerCookie+'='))?.slice(headerCookie.length+1);
   if(req.method==='POST'){
    if(req.headers.origin!==origin||url.search)return json(res,403);
    let body='';for await(const chunk of req){body+=chunk;if(body.length>8)return json(res,400);}
    if(body!=='{}')return json(res,400);
    if(p==='/sign-in'){const next=randomUUID();sessions.add(next);
     res.setHeader('set-cookie',headerCookie+'='+next+'; Path=/; HttpOnly; SameSite=Strict');return json(res,200);}
    if(p==='/sign-out'){sessions.delete(token);grants.delete(token);
     res.setHeader('set-cookie',headerCookie+'=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0');return json(res,200);}
    if(p!=='/transfer'&&p!=='/lease')return json(res,404);
    const result=await flow({method:'POST',path:p==='/transfer'?'/api/fixture-transfer':'/api/fixture-playback',requestOrigin:logicalOrigin,bearer:token?'Bearer '+token:null,body});
    if(result.status!==200)return json(res,result.status,result.status===202?{state:'processing'}:{});
    const remote=new URL(result.body.url),key=remote.searchParams.get('token');
    if(remote.origin!=='https://stream.mux.com'||remote.pathname!=='/'+playId+'.m3u8'||!key||!sessions.has(token))return json(res,403);
    grants.set(token,{key,expiresAt:result.body.expiresAt});
    return json(res,200,{media:'/sample/index.m3u8?lease='+encodeURIComponent(key)});
   }
   if(req.method!=='GET')return send(res,405);
   if(p==='/'){
    res.setHeader('content-security-policy',"default-src 'none';script-src 'self';connect-src 'self';media-src 'self' blob:;worker-src blob:;frame-ancestors 'none';base-uri 'none'");
    return send(res,200,html,'text/html; charset=utf-8');
   }
   if(p==='/intake-browser.mjs')return send(res,200,script,'text/javascript');
   if(p==='/hls.js'||p==='/hls-lease-player.mjs')return send(res,200,await readFile(p==='/hls.js'?hlsFile:resolve(playerDir,'hls-lease-player.mjs')),'text/javascript');
   const clip=/^\/sample\/(index\.m3u8|clip\d{1,2}\.ts)$/.exec(p);
   if(!clip)return send(res,404);
   const grant=grants.get(token);
   if(!sessions.has(token)||!grant||grant.expiresAt<=Date.now()||grant.key!==url.searchParams.get('lease'))return send(res,403);
   const bytes=await readFile(resolve(tmp,clip[1]));
   return clip[1].endsWith('.ts')?send(res,200,bytes,'video/mp2t'):
    send(res,200,bytes.toString().replace(/^(clip\d{1,2}\.ts)$/gm,'$1?lease='+grant.key),'application/vnd.apple.mpegurl');
  }catch{if(!res.headersSent)return json(res,500);res.end();}
 });
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 origin='http://127.0.0.1:'+server.address().port;
 return {origin,advance(next){phase=next;},counts:()=>({...mutators}),
  async close(){server.closeAllConnections();await new Promise(ok=>server.close(ok));await db.close();await rm(tmp,{recursive:true,force:true});}};
}
