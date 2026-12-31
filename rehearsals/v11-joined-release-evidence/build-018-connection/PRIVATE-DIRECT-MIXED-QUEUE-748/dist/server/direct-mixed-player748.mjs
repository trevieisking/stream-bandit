import {createHash} from 'node:crypto';
import {mixedQueueContract} from './private-mixed-group-queue721.mjs';
import {parseMixedPlayerParams} from './mixed-player-721.mjs';
import {directMixedQueueContract748,makeDirectMixedQueueHandler748,directMixedQueuePath748} from './private-direct-mixed-queue748.mjs';
import {jsonResponse} from './group-membership018.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',path='/v11/connected/stream-bandit-player-v11.0.001-build-018-test.html',directChild='/v11/connected/private-direct-player-740-sandbox.html',hlsChild='/v11/connected/private-hls-player-741-sandbox.html',cutoff=Date.UTC(2027,0,24);
const sha=x=>"'sha256-"+createHash('sha256').update(x).digest('base64')+"'";
function directMixedStage748({root,entry,active,groupStill,loadSource,appendQueue,backToQueue,disposeRegister}){
 const el=(tag,t='',cls='')=>{const n=document.createElement(tag);n.textContent=t;if(cls)n.className=cls;return n;};
 const title=entry.provider.toUpperCase(),header=el('section','','intro'),back=el('a','Back to private group','button');back.href=backToQueue;header.append(el('p','Player 2 / Direct-inclusive queue','eyebrow'),el('h2',entry.title),el('p',title+' · Private saved source'),back);
 const panel=el('section','','panel sidefield'),host=el('div','','queue-stage'),status=el('p','Choose Load direct video, then use the isolated controls. Use Next or Previous to move through direct links.'),load=el('button','Load direct video','button primary'),close=el('button','Close direct player','button');status.setAttribute('role','status');load.type=close.type='button';close.hidden=true;panel.append(load,close,status,host);root.replaceChildren(header,panel);root.hidden=false;appendQueue();
 let frame=null,port=null,waiting=false,gen=0,timer=null,started=false,initialized=false,record=null,checkedAt=0,checking=false;
 function canonical(x){if(typeof x!=='string'||x.length>500||!/^https:\/\/[a-z0-9.-]+\/[A-Za-z0-9._~/-]+$/.test(x))return false;try{const u=new URL(x),labels=u.hostname.split('.'),tld=labels.at(-1);return u.href===x&&u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&!u.search&&!u.hash&&u.hostname.length<=253&&labels.length>1&&/^[a-z]{2,63}$/.test(tld)&&!['local','localhost','internal','test','invalid','example','onion','home','lan','arpa'].includes(tld)&&labels.every(v=>/^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/.test(v))&&!/(^|\/)\.{1,2}(\/|$)/.test(u.pathname)&&!u.pathname.includes('//')&&(entry.provider==='mp4'?u.pathname.toLowerCase().endsWith('.mp4'):entry.provider==='webm'?u.pathname.toLowerCase().endsWith('.webm'):entry.provider==='hls'&&u.pathname.toLowerCase().endsWith('.m3u8'));}catch{return false;}}
 function dispose(){gen++;clearInterval(timer);timer=null;waiting=checking=started=initialized=false;record=null;try{port?.postMessage({type:'stop'});port?.close();}catch{}port=null;frame?.remove();frame=null;host.replaceChildren();close.hidden=true;load.disabled=false;}
 disposeRegister(dispose);close.onclick=()=>{if(active()){dispose();status.textContent='Direct player closed. Your queue position is unchanged.';}};
 async function verify(n){if(!active()||n!==gen||!await groupStill())throw Error();const address=await loadSource();if(!active()||n!==gen||!canonical(address)||record&&address!==record||!await groupStill())throw Error();checkedAt=performance.now();return address;}
 function fail(n){if(active()&&gen===n){dispose();status.textContent='This source or your current access changed. Return to the group or check again.';}}
 load.onclick=async()=>{if(!active()||waiting||frame)return;waiting=true;load.disabled=true;const n=++gen;status.textContent='Checking the exact account-private source…';
  try{record=await verify(n);if(!active()||n!==gen)return;
   const f=el('iframe');f.title='Isolated direct video player';f.referrerPolicy='no-referrer';f.setAttribute('sandbox','allow-scripts');f.setAttribute('allow','fullscreen');f.allowFullscreen=true;f.style.width='100%';f.style.height='clamp(240px,58vw,460px)';f.style.border='0';frame=f;const ch=new MessageChannel();port=ch.port1;
   port.onmessage=async e=>{if(!active()||n!==gen||!e.data||Object.keys(e.data).join(',')!=='type')return;const t=e.data.type;
    if(t==='initialized'&&!initialized){initialized=true;status.textContent='Ready. Use the isolated video controls to load the source.';return;}
    if(t==='request-play'&&initialized&&!started){started=true;try{await verify(n);if(!active()||n!==gen)return;port.postMessage({type:'start'});status.textContent='Use the isolated controls. Next and Previous remain available.';}catch{fail(n);}return;}
    if(t==='failed'&&started)status.textContent='This host or browser did not permit playback. Close the player or choose another title.';
   };port.start();f.addEventListener('load',()=>{if(!active()||n!==gen||frame!==f){ch.port2.close();return;}f.contentWindow.postMessage({type:'direct-video-init',url:record},'*',[ch.port2]);},{once:true});f.src='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/'+(entry.provider==='hls'?'private-hls-player-741-sandbox.html':'private-direct-player-740-sandbox.html');host.append(f);close.hidden=false;
   timer=setInterval(()=>{if(!active()||n!==gen){dispose();return;}if(performance.now()-checkedAt>=15000){fail(n);return;}if(!checking&&performance.now()-checkedAt>=8000){checking=true;void verify(n).catch(()=>fail(n)).finally(()=>checking=false);}},500);
  }catch{fail(n);}finally{if(n===gen)waiting=false;}
 };
}
function parseDirectParams748(p){if(p.get('source')!=='private-direct-mixed-group')return null;const x=new URLSearchParams(p);x.set('source','private-mixed-group');if(p.getAll('source').length!==1)return null;return parseMixedPlayerParams(x);}
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Direct mixed anchor changed');return s.replace(a,()=>b);};
// Patch the already-tested 721 browser player; leave all previous routes and media controls untouched.
export function patchDirectPlayer748(s){
 if(!s.includes('function mixedProviderStage(')||!s.includes('function parseMixedPlayerParams(')||!s.includes('const selectedCommand=action=>'))return null;
 try{
  s=once(s,parseMixedPlayerParams.toString(),parseMixedPlayerParams.toString().replace("'private-mixed-group'","'private-direct-mixed-group'"));
  s=once(s,mixedQueueContract.toString(),directMixedQueueContract748.toString().replace('function directMixedQueueContract748','function mixedQueueContract'));
  s=once(s,"fetch('/v11/api/private-mixed-group-queue'","fetch('/v11/api/private-direct-mixed-queue'");
  s=once(s,"function mixedProviderStage(",directMixedStage748.toString()+"\nfunction mixedProviderStage(");
  s=once(s,"   if(selected.kind==='external'){",`   if(selected.kind==='direct'){
    const loadSource=async()=>{const q=selectedCommand('load'),r=await studioRead(q);if(!active()||!contract.result(r,q)||JSON.stringify(r.entry)!==JSON.stringify(selected))throw Error('Unavailable');return r.providerId;};
    directMixedStage748({root,entry:selected,active,groupStill,loadSource,appendQueue,backToQueue,disposeRegister:f=>{externalDispose=f;}});return;
   }
   if(selected.kind==='external'){`);
  return s;
 }catch{return null;}
}
const pages={'stream-bandit-playlists-v11.0.001-build-018-test.html':'playlist','stream-bandit-channels-v11.0.001-build-018-test.html':'channel','stream-bandit-collections-v11.0.001-build-018-test.html':'collection'};
function patchDirectLaunch748(s){if(!s.includes('function mountDirectMixedOrder747('))return null;try{
 const a=s.indexOf('function mountDirectMixedOrder747(');
 let old=s.slice(a),head=s.slice(0,a);
 old=once(old,"rows.replaceChildren();edit.disabled=true;remove.disabled=true;};","rows.replaceChildren();edit.disabled=true;remove.disabled=true;startDirect.disabled=true;};");
 old=once(old,"edit.disabled=remove.disabled=true;actions.append(edit,remove,refresh);","const startDirect=button('Open direct-inclusive queue',()=>{if(!active()||!canOpen()||writing||box||!snapshot||snapshot.state!=='saved'||!snapshot.order.length||performance.now()-verified>=15000)return;const x=snapshot.order[0];location.href='stream-bandit-player-v11.0.001-build-018-test.html?'+new URLSearchParams({source:'private-direct-mixed-group',id:x.id,group:groupId,kind,scope:snapshot.scope,revision:String(snapshot.revision),index:'0'});});startDirect.disabled=true;edit.disabled=remove.disabled=true;actions.append(edit,remove,refresh,startDirect);");
 old=once(old,"remove.disabled=d.state==='not-started';refresh.disabled=false;","remove.disabled=d.state==='not-started';startDirect.disabled=d.state!=='saved';refresh.disabled=false;");
 // Previous mixed order script follows direct controller, so exact once across full tail may fail. This is resolved by bounding to the direct controller below.
 return head+old;
 }catch{return null;}}
function patchLaunch(s){
 const a=s.indexOf('function mountDirectMixedOrder747('),b=s.indexOf(';function mountDirectGroupLinks(',a);if(a<0||b<0)return null;const part=s.slice(a,b);const x=patchDirectLaunch748(part);return x?s.slice(0,a)+x+s.slice(b):null;
}
function replaceScript(r,html,patch,frames=false){
 const h=new Headers(r.headers),csp=h.get('content-security-policy')??'';let match=null;
 for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){const s=m[2],p=patch(s);if(p){if(match)return null;match={s,p};}}
 if(!match||csp.split(sha(match.s)).length!==2||html.split(match.s).length!==2)return null;
 let policy=csp.replace(sha(match.s),sha(match.p));
 if(frames){if(policy.split('frame-src https://www.youtube-nocookie.com https://player.vimeo.com').length!==2)return null;policy=policy.replace('frame-src https://www.youtube-nocookie.com https://player.vimeo.com','frame-src https://www.youtube-nocookie.com https://player.vimeo.com '+origin+directChild+' '+origin+hlsChild);}
 h.set('content-security-policy',policy);h.delete('content-length');h.delete('etag');return new Response(html.replace(match.s,()=>match.p),{status:r.status,headers:h});
}
export function mountDirectMixedPlayer748(inner,{handler=makeDirectMixedQueueHandler748()}={}){return{async fetch(req,env,ctx){
 const u=new URL(req.url);if(u.pathname===directMixedQueuePath748)return env?.V11_PLAYLIST_DB?handler(req):jsonResponse(404,{ok:false});
 if(req.method==='GET'&&u.origin===origin&&env?.V11_PLAYLIST_DB&&Date.now()<cutoff&&u.pathname===path&&u.searchParams.get('source')==='private-direct-mixed-group'){
  const scope=parseDirectParams748(u.searchParams);if(!scope)return new Response('Unavailable',{status:404,headers:{'cache-control':'private, no-store'}});
  const base=new URL(u);base.searchParams.set('source','private-mixed-group');const r=await inner.fetch(new Request(base,req),env,ctx);if(r.status!==200||!r.headers.get('content-type')?.includes('text/html'))return r;
  const html=await r.text();return replaceScript(r,html,patchDirectPlayer748,true)??new Response('Unavailable',{status:404,headers:{'cache-control':'private, no-store'}});
 }
 const r=await inner.fetch(req,env,ctx);if(req.method!=='GET'||u.origin!==origin||!env?.V11_PLAYLIST_DB||Date.now()>=cutoff||!u.pathname.startsWith('/v11/connected/')||!pages[u.pathname.split('/').at(-1)]||u.searchParams.has('mode')||r.status!==200||!r.headers.get('content-type')?.includes('text/html'))return r;const html=await r.text();
 return replaceScript(r,html,patchLaunch)??new Response(html,r);
}};}
