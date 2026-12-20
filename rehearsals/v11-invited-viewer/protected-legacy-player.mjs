import {randomUUID} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const json=(res,status,data={})=>send(res,status,JSON.stringify(data),'application/json');
function send(res,status,body,type){
 res.writeHead(status,{'content-type':type,'cache-control':'private, no-store','referrer-policy':'no-referrer',
  'x-content-type-options':'nosniff','content-security-policy':"default-src 'none'; script-src 'self'; connect-src 'self'; media-src 'self' blob:; worker-src blob:; frame-ancestors 'none'; base-uri 'none'"});
 res.end(body);
}
const js=`
import {makeHlsPlayer} from '/protected-player/hls-adapter.mjs';
const q=s=>document.querySelector(s), v=q('video'), note=q('[role=status]'), id=v.dataset.id;
const player=makeHlsPlayer(v,Hls);
let active=null, leaseTimer;
function stop(text){
 active?.abort();active=null;clearTimeout(leaseTimer);player.clear();
 if(text)note.textContent=text;
}
async function check(){
 if(!active)return;
 const op=active;
 try{
  const r=await fetch('/protected-player/status?id='+encodeURIComponent(id),{cache:'no-store'});
  if(!r.ok&&active===op)stop('Playback access ended.');
 }catch{if(active===op)stop('Playback access could not be checked.');}
}
q('button').onclick=async e=>{
 const button=e.currentTarget;
 if(button.disabled)return;
 stop();button.disabled=true;const op=new AbortController();active=op;
 try{
  const r=await fetch('/protected-player/lease',{method:'POST',headers:{'content-type':'application/json'},
    cache:'no-store',body:JSON.stringify({id}),signal:op.signal});
  if(active!==op)return;
  if(!r.ok){stop('Sign in with playback access to watch this sample.');return;}
  const x=await r.json(), target=new URL(x.path,location.origin);
  if(target.origin!==location.origin||target.pathname!=='/protected-player/media/index.m3u8'||!Number.isFinite(x.remaining))throw Error();
  leaseTimer=setTimeout(()=>{if(active===op)stop('Sample access expired.');},Math.min(60000,x.remaining));
  await player.load(target.href,{time:x.resumeSeconds,playing:()=>true,signal:op.signal});
  if(active===op)note.textContent='Playing the protected sample.';
 }catch{if(active===op)stop('Sample unavailable.');}
 finally{button.disabled=false;}
};
window.addEventListener('pagehide',()=>stop());
window.addEventListener('focus',check);
window.addEventListener('offline',()=>stop('You’re offline.'));
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')void check();});
`;
function html(id){
 return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Protected fixture player</title><h1>Protected Player rehearsal</h1>
<video data-id="${id}" width="280" muted playsinline controls aria-label="Generated video"></video>
<p role="status"></p><button>Play sample</button><p><a href="/">Back to Library</a></p>
<script src="/protected-player/hls.js"></script><script type="module" src="/protected-player/controller.mjs"></script></html>`;
}
export function makeProtectedLegacyPlayer({fixtureMode=false,approvedId,authorize,sourceDir,playerDir,hlsFile,now=Date.now}={}){
 const grants=new Map();
 const ready=fixtureMode===true&&uuid.test(approvedId??'')&&typeof authorize==='function'&&!!sourceDir&&!!playerDir&&!!hlsFile;
 async function current(session){
  if(!session)return null;
  const viewer=await authorize(session,approvedId);
  if(viewer?.allowed!==true||!uuid.test(viewer.binding??''))return null;
  return viewer;
 }
 return async (req,res,url,origin,session)=>{
  if(!ready)return json(res,503);
  const p=url.pathname;
  if(req.method==='GET'&&p==='/safe-player'){
   if([...url.searchParams.keys()].join(',')!=='id'||!uuid.test(url.searchParams.get('id')??''))return send(res,404,'Sample unavailable','text/plain');
   return send(res,200,html(url.searchParams.get('id')),'text/html; charset=utf-8');
  }
  if(req.method==='GET'&&!url.search&&p==='/protected-player/controller.mjs')return send(res,200,js,'text/javascript');
  if(req.method==='GET'&&!url.search&&(p==='/protected-player/hls.js'||p==='/protected-player/hls-adapter.mjs')){
   return send(res,200,await readFile(p.endsWith('hls.js')?hlsFile:resolve(playerDir,'hls-lease-player.mjs')),'text/javascript');
  }
  if(req.method==='POST'&&p==='/protected-player/lease'){
   if(req.headers.origin!==origin||url.search)return json(res,403);
   let body='';for await(const c of req){body+=c;if(body.length>120)return json(res,400);}
   let parsed;try{parsed=JSON.parse(body);}catch{return json(res,400);}
   if(!parsed||Object.keys(parsed).join(',')!=='id'||parsed.id!==approvedId)return json(res,403);
   const viewer=await current(session);if(!viewer)return json(res,403);
   const key=randomUUID();grants.set(session,{key,binding:viewer.binding,until:now()+60000});
   const n=viewer.resumeSeconds;
   return json(res,200,{path:'/protected-player/media/index.m3u8?lease='+key,remaining:60000,
    resumeSeconds:Number.isFinite(n)&&n>0&&n<7.75?n:0});
  }
  if(req.method!=='GET')return json(res,405);
  if(p==='/protected-player/status'){
   if([...url.searchParams.keys()].join(',')!=='id'||url.searchParams.get('id')!==approvedId)return json(res,403);
   const viewer=await current(session),granted=grants.get(session);
   return json(res,viewer&&granted?.binding===viewer.binding&&granted.until>now()?200:403);
  }
  const media=/^\/protected-player\/media\/(index\.m3u8|index[0-3]\.ts)$/.exec(p);
  if(!media)return json(res,404);
  const viewer=await current(session),granted=grants.get(session);
  if(!viewer||!granted||granted.binding!==viewer.binding||granted.until<=now()||
     [...url.searchParams.keys()].join(',')!=='lease'||url.searchParams.get('lease')!==granted.key)return json(res,403);
  const file=media[1],bytes=await readFile(resolve(sourceDir,file));
  const after=await current(session);
  if(after?.binding!==viewer.binding||grants.get(session)!==granted||granted.until<=now())return json(res,403);
  if(file.endsWith('.ts'))return send(res,200,bytes,'video/mp2t');
  return send(res,200,bytes.toString().replace(/^(index[0-3]\.ts)$/gm,'$1?lease='+granted.key),'application/vnd.apple.mpegurl');
 };
}
