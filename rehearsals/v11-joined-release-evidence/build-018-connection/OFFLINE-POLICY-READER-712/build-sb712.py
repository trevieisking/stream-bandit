from pathlib import Path
import re
ct=Path('ct-offline-group-reader-20261229/offline-group-reader.mjs').read_text()
origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site'
prefix='/v11/connected/private-policy-reader-712-'
x=ct.replace('https://chatternet.co.uk',origin).replace('/private-reader-awb.wasm',prefix+'awb.wasm').replace('/private-reader-sandbox.html',prefix+'sandbox.html').replace('ct-offline-reader-v1','sb-offline-policy-reader-v1').replace('offlinePost','offlinePolicy').replace('OfflinePost','OfflinePolicy').replace('this post','this policy').replace('This post','This policy').replace('post access','policy access').replace('Read post aloud','Read policy aloud').replace('Private post reading','Private policy reading').replace('connected group-post','selected saved policy')
a=x.index(' function offlinePolicyCurrent(r)')
b=x.index(' function offlinePolicyParts',a)
x=x[:a]+''' function offlinePolicyCurrent(r){return offlinePolicyRead===r&&same(r.account,r.generation)&&!document.hidden&&!dialog.open&&r.card.isConnected&&!r.card.hidden&&r.bodyNode.isConnected&&!r.bodyNode.hidden&&r.bodyNode.getClientRects().length>0&&r.bodyNode.textContent===r.body&&(r.kind==='original'?original?.slug===slug&&original?.body===r.body:reviewed===r.shown&&reviewed?.draft?.body===r.body);}
 async function currentOfflinePolicy(r){
  if(!offlinePolicyCurrent(r))throw Error();
  const fresh=await call(r.account,r.generation,{action:'read'});
  if(!offlinePolicyCurrent(r))throw Error();
  if(r.kind==='draft'){if(!sameReview(r.shown,fresh))throw Error();return;}
  const response=await fetch('/v11/api/policy-original?policy='+encodeURIComponent(slug),{method:'GET',credentials:'same-origin',cache:'no-store',redirect:'error',signal:r.abort.signal});
  if(!response.ok||!offlinePolicyCurrent(r))throw Error();const row=await response.json();
  if(!offlinePolicyCurrent(r)||row?.slug!==slug||row?.body!==r.body||row?.title!==r.shown?.title||row?.version!==r.shown?.version||row?.reviewRequired!==true)throw Error();
 }
'''+x[b:]
a=x.index(' function addOfflinePolicyReader')
b=x.index(' async function startOfflinePolicyReader',a)
x=x[:a]+''' function addOfflinePolicyReader(kind,card,bodyNode){
  if(!card||!bodyNode)return; const box=document.createElement('section');box.dataset.policyReader=kind;box.setAttribute('aria-label','Private policy reading');
  const tools=document.createElement('div');tools.className='tools';const c={};
  function make(label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;tools.append(b);return b;}
  c.start=make('Read policy aloud',()=>void startOfflinePolicyReader(kind,card,bodyNode,c));c.play=make('Play reading',()=>{const r=offlinePolicyRead;if(r?.controls===c)void playOfflinePolicy(r);});
  c.pause=make('Pause reading',()=>{const r=offlinePolicyRead;if(r?.controls!==c||!offlinePolicyCurrent(r)||r.phase!=='playing')return;r.audio.pause();r.phase='paused';c.pause.hidden=true;c.resume.hidden=false;c.note.textContent='Reading paused.';});
  c.resume=make('Resume reading',()=>{const r=offlinePolicyRead;if(r?.controls===c)void playOfflinePolicy(r);});
  c.stop=make('Stop reading',()=>{if(offlinePolicyRead?.controls===c)stopOfflinePolicyReader('Reading stopped.');});c.note=document.createElement('p');c.note.setAttribute('role','status');c.play.hidden=c.pause.hidden=c.resume.hidden=c.stop.hidden=true;box.append(tools,c.note);card.append(box);
 }
'''+x[b:]
a=x.index(' async function startOfflinePolicyReader')
b=x.index('  try{await currentOfflinePolicy(r)',a)
x=x[:a]+''' async function startOfflinePolicyReader(kind,card,bodyNode,c){
  const account=session(),shown=kind==='original'?original:reviewed,body=kind==='original'?shown?.body:shown?.draft?.body;
  if(!account||!body||typeof body!=='string'||body.length>12000||document.hidden||dialog.open||card.hidden||c.start.disabled||!bodyNode.isConnected||bodyNode.textContent!==body){c.note.textContent='Open the current signed-in policy before reading.';return;}
  stopOfflinePolicyReader();if(location.origin!=='''+repr(origin)+'''||!crypto?.subtle){c.note.textContent='Private reading is unavailable on this device.';return;}
  const r={kind,shown,account,generation,body,bodyNode,card,parts:[],index:0,request:0,phase:'loading',controls:c,abort:new AbortController(),audio:new Audio(),frame:null,port:null,url:null,playIntent:false,check:null,observer:null,timer:null};offlinePolicyRead=r;c.start.disabled=true;c.stop.hidden=false;c.note.textContent='Checking policy access and preparing the offline reader…';
  r.check=setInterval(()=>{if(!offlinePolicyCurrent(r))stopOfflinePolicyReader();},200);r.observer=new MutationObserver(()=>{if(!offlinePolicyCurrent(r))stopOfflinePolicyReader();});r.observer.observe(section,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['hidden','open']});
'''+x[b:]
x=x.replace("credentials:'omit',cache:'no-store'","credentials:'same-origin',cache:'no-store'")
x += "\n addOfflinePolicyReader('original',archive,document.getElementById('originalText'));addOfflinePolicyReader('draft',view,text);\n window.addEventListener('storage',()=>stopOfflinePolicyReader());\n"
assert 'api(' not in x and 'grant' not in x and 'postButton' not in x and 'stopReading(' not in x
p=Path('v11-header-work/offline-policy-reader712/candidate/dist/server')
(p/'offline-policy-reader712.mjs').write_text("""import {createHash} from 'node:crypto';
import {wasmBase64} from './vendor/private-reader-awb712.mjs';
import {sandboxHtml} from './vendor/private-reader-sandbox712.mjs';
import {notice as copying} from './vendor/private-reader-copying712.mjs';
import {notice as notices} from './vendor/private-reader-notices712.mjs';
const origin='"""+origin+"""',prefix='"""+prefix+"""',path='/v11/connected/stream-bandit-policy-centre-v11.0.001-build-018-test.html',hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
const anchor=" window.addEventListener('pagehide',()=>clear());";
const addition=String.raw`"""+x+"""`;
export function patchPolicyReader(s){if(s.split(anchor).length!==2||!s.includes('const session=()=>')||!s.includes('const same=(a,n)=>')||!s.includes('function sameReview(a,b)')||!s.includes('function show(record)')||!s.includes('let original;')||!s.includes('let generation=0,busy=false'))return null;return s.replace(anchor,()=>addition+anchor);}
const fixedHeaders={'cache-control':'private, no-store','referrer-policy':'no-referrer','x-content-type-options':'nosniff','x-robots-tag':'noindex, nofollow'};
export function mountOfflinePolicyReader(inner){return{async fetch(req,env,ctx){
 const u=new URL(req.url),name=u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):'';
 if(['awb.wasm','sandbox.html','COPYING.txt','NOTICES.txt'].includes(name)){
  if(u.origin!==origin||!req.headers.get('oai-authenticated-user-id')?.trim())return new Response('Unauthorized',{status:401,headers:fixedHeaders});
  if(!env?.V11_PLAYLIST_DB||Date.now()>=Date.UTC(2027,0,24)||u.search||!['GET','HEAD'].includes(req.method))return new Response('Unavailable',{status:404,headers:fixedHeaders});
  const child=name==='sandbox.html',wasm=name==='awb.wasm',content=wasm?Uint8Array.from(atob(wasmBase64),c=>c.charCodeAt(0)):child?sandboxHtml:name==='COPYING.txt'?copying:notices;
  const csp=child?sandboxHtml.match(/Content-Security-Policy" content="([^"]+)"/)?.[1]+"; frame-ancestors "+origin:"default-src 'none'; frame-ancestors 'none'";
  return new Response(req.method==='HEAD'?null:content,{headers:{...fixedHeaders,'content-type':wasm?'application/wasm':child?'text/html; charset=utf-8':'text/plain; charset=utf-8','content-security-policy':csp}});
 }
 const r=await inner.fetch(req,env,ctx);
 if(req.method!=='GET'||u.origin!==origin||u.pathname!==path||u.searchParams.has('mode')||!env?.V11_PLAYLIST_DB||Date.now()>=Date.UTC(2027,0,24)||r.status!==200||!r.headers.get('content-type')?.includes('text/html'))return r;
 const h=new Headers(r.headers),csp=h.get('content-security-policy')??'',html=await r.text();let f=null;for(const m of html.matchAll(/<script\\b([^>]*)>([\\s\\S]*?)<\\/script>/gi)){const p=patchPolicyReader(m[2]);if(p){if(f)return new Response(html,r);f={s:m[2],p};}}
 if(!f||csp.split(hash(f.s)).length!==2||html.split(f.s).length!==2||/\\b(?:media-src|frame-src)\\b/.test(csp))return new Response(html,r);
 h.set('content-security-policy',csp.replace(hash(f.s),hash(f.p))+"; media-src blob:; frame-src "+origin+prefix+"sandbox.html");h.delete('content-length');h.delete('etag');return new Response(html.replace(f.s,()=>f.p),{status:r.status,headers:h});
}};}
""")
idx=p/'index.js'; s=idx.read_text(); needle='export default mountDetailsSources(beforeDetailsSources710);'; assert s.count(needle)==1
idx.write_text(s.replace(needle,'export const beforeOfflinePolicyReader712=mountDetailsSources(beforeDetailsSources710);\nimport {mountOfflinePolicyReader} from "./offline-policy-reader712.mjs";\nexport default mountOfflinePolicyReader(beforeOfflinePolicyReader712);'))
