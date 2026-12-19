import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {randomUUID} from 'node:crypto';

const playerPage=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Stream Bandit V11 fictional playback</title><h1>Fictional private playback</h1><p>Generated clip only. No account videos or Mux connection.</p>
<video muted playsinline width="300" aria-label="Generated clip"></video><p role="status"></p>
<button id="play">Play</button><button id="pause">Pause</button><button id="seek">Jump to four seconds</button><a href="/" id="leave">Leave player</a>
<script src="/playback/hls.js"></script><script src="/playback/controller.mjs" type="module"></script></html>`;
const controller=`
import {makeLeaseSession} from '/playback/lease-session.mjs';
import {makeHlsPlayer} from '/playback/hls-lease-player.mjs';
const q=s=>document.querySelector(s);
const video=q('video');
const adapter=makeHlsPlayer(video,Hls);
const player={...adapter,load(url,options){
 const token=new URL(url).searchParams.get('token');
 return adapter.load('/playback/index.m3u8?token='+encodeURIComponent(token),options);
}};
let now=Number(document.body.dataset.fixtureTime),next=0;
const timers=new Map();
let session;
const start=()=>makeLeaseSession({
 request:async({signal})=>{
  const res=await fetch('/playback/lease',{method:'POST',cache:'no-store',signal});
  return {status:res.status,body:await res.json()};
 },
 player,now:()=>now,schedule:(f,ms)=>{timers.set(++next,[now+ms,f]);return next;},cancel:id=>timers.delete(id),
 status:message=>{q('[role=status]').textContent=message;}
});
session=start();
window.fixtureAdvance=()=>{now+=60000;for(const [id,[at,fn]] of [...timers])if(at<=now){timers.delete(id);fn();}};
q('#play').onclick=()=>void session.play();
q('#pause').onclick=()=>session.pause();
q('#seek').onclick=()=>session.setPosition(4);
window.addEventListener('pagehide',()=>session.stop());
window.addEventListener('pageshow',e=>{if(e.persisted){session=start();q('[role=status]').textContent='';}});
`;
export function makeJoinedPlayback({playbackDir,hlsFile,getSession,canPlay,send}){
 const grants=new Map();
 let now=100000;
 const allowedFiles=new Map([
  ['/playback/hls.js',hlsFile],
  ['/playback/lease-session.mjs',resolve(playbackDir,'lease-session.mjs')],
  ['/playback/hls-lease-player.mjs',resolve(playbackDir,'hls-lease-player.mjs')]
 ]);
 const fail=(res,status)=>send(res,status,'{}','application/json');
 const playable=(req)=>{const id=getSession(req);return id&&canPlay(id)?id:null;};
 return {
  advance(){now+=60000;},
  async route(req,res,u,origin){
   const path=u.pathname;
   if(path==='/playback/lease'){
    if(req.method!=='POST'||req.headers.origin!==origin||u.search)return fail(res,405);
    const id=playable(req);if(!id)return fail(res,403);
    const token=randomUUID(),expiresAt=now+60000;
    grants.set(id,{token,expiresAt});
    return send(res,200,JSON.stringify({url:'https://stream.mux.com/FictionalPlayback.m3u8?token='+token,expiresAt}),'application/json');
   }
   if(req.method!=='GET')return fail(res,405);
   if(path==='/playback'&&!u.search){
    res.setHeader('content-security-policy',"default-src 'none'; script-src 'self'; connect-src 'self'; media-src 'self' blob:; worker-src blob:; frame-ancestors 'none'; base-uri 'none'");
    return send(res,200,playerPage.replace('<h1>','<body data-fixture-time="'+now+'"><h1>'),'text/html');
   }
   if(path==='/playback/controller.mjs'&&!u.search)return send(res,200,controller,'text/javascript');
   if(allowedFiles.has(path)&&!u.search)return send(res,200,await readFile(allowedFiles.get(path)),'text/javascript');
   const media=/^\/playback\/(index\.m3u8|index[0-3]\.ts)$/.exec(path);
   if(!media)return fail(res,404);
   const id=playable(req), grant=id&&grants.get(id);
   if(!grant||grant.expiresAt<=now||[...u.searchParams.keys()].join(',')!=='token'||u.searchParams.get('token')!==grant.token)return fail(res,403);
   const bytes=await readFile(resolve(playbackDir,'sample',media[1]));
   if(media[1].endsWith('.ts'))return send(res,200,bytes,'video/mp2t');
   const playlist=bytes.toString().replace(/^(index[0-3]\.ts)$/gm,'$1?token='+grant.token);
   return send(res,200,playlist,'application/vnd.apple.mpegurl');
  }
 };
}
