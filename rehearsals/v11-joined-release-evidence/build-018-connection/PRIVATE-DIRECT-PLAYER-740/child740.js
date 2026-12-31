(()=>{'use strict';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';
const blocked=new Set(['local','localhost','internal','test','invalid','example','onion','home','lan','arpa']);
function canonical(raw){if(typeof raw!=='string'||raw.length>500||!/^https:\/\/[a-z0-9.-]+\/[A-Za-z0-9._~/-]+$/.test(raw)||/\s/.test(raw))return null;try{const u=new URL(raw),ls=u.hostname.split('.'),t=ls.at(-1);if(u.href!==raw||u.protocol!=='https:'||u.username||u.password||u.port||u.search||u.hash||u.hostname.length>253||ls.length<2||!(/^[a-z]{2,63}$/.test(t))||blocked.has(t)||ls.some(l=>!/^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/.test(l))||/(^|\/)\.{1,2}(\/|$)/.test(u.pathname)||u.pathname.includes('//')||!(/\.(mp4|webm)$/i.test(u.pathname)))return null;return u;}catch{return null;}}
const status=document.getElementById('status'),load=document.getElementById('load'),stage=document.getElementById('stage');
if(window.parent===window){status.textContent='Open a saved private direct video from Stream Bandit.';return;}
let port=null,url=null,video=null,pending=false;
function clear(){if(video){video.pause();video.removeAttribute('src');video.load();video.remove();video=null;}stage.replaceChildren();load.disabled=true;}
function send(type){try{port?.postMessage({type});}catch{}}
function init(e){if(port||e.origin!==origin||e.source!==parent||e.ports.length!==1||!e.data||Object.keys(e.data).join(',')!=='type,url'||e.data.type!=='direct-video-init'||!(url=canonical(e.data.url)))return;
 window.removeEventListener('message',init);port=e.ports[0];
 // A second CSP narrows the generic inert child to only the verified source's exact HTTPS origin.
 const policy=document.createElement('meta');policy.httpEquiv='Content-Security-Policy';policy.content='media-src '+url.origin+';';document.head.append(policy);
 load.disabled=false;status.textContent='Load the selected video, then use its player controls. The host must permit cross-origin playback.';
 port.onmessage=ev=>{if(!ev.data||Object.keys(ev.data).join(',')!=='type')return;if(ev.data.type==='stop'){clear();port.close();return;}if(ev.data.type!=='start'||!pending||video)return;pending=false;const v=document.createElement('video');v.controls=true;v.preload='none';v.crossOrigin='anonymous';v.playsInline=true;v.autoplay=false;v.setAttribute('aria-label','Direct video');video=v;stage.append(v);v.addEventListener('error',()=>{status.textContent='The source or browser did not permit playback. Close this player or open the original source instead.';send('failed');});v.addEventListener('loadedmetadata',()=>{status.textContent='Video loaded. Use the playback controls.';send('metadata');});v.addEventListener('playing',()=>{status.textContent='Playing direct video.';send('playing');});v.src=url.href;status.textContent='Press Play on the video to begin. The external host controls access.';send('ready');};
 port.start();send('initialized');
 load.onclick=()=>{if(!url||pending||video)return;pending=true;load.disabled=true;status.textContent='Checking this saved video again…';send('request-play');};
}
window.addEventListener('message',init);window.addEventListener('pagehide',()=>{clear();port?.close();},{once:true});
})();
