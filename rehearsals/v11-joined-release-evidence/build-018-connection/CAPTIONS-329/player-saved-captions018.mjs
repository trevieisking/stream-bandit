import {createHash} from 'node:crypto';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',route='/v11/connected/stream-bandit-player-v11.0.001-build-018-test.html';
/** Only already-present native subtitle/caption tracks. Never add external tracks or alter provider playback. */
export function applyNativeCaptionPreference(video,preferred,language='en'){
 if(typeof preferred!=='boolean'||!video?.textTracks)return {state:'unavailable',count:0};
 const tracks=Array.from(video.textTracks).filter(t=>t&&['captions','subtitles'].includes(t.kind));
 if(!tracks.length)return {state:'unavailable',count:0};
 try{
  if(!preferred){for(const t of tracks)if(t.mode==='showing')t.mode='disabled';return {state:tracks.some(t=>t.mode==='showing')?'unavailable':'off',count:tracks.length};}
  if(tracks.some(t=>t.mode==='showing'))return {state:'on',count:tracks.length};
  const lang=String(language||'en').toLowerCase().split('-')[0],target=tracks.find(t=>String(t.language||'').toLowerCase().split('-')[0]===lang)??tracks[0];
  target.mode='showing';return {state:target.mode==='showing'?'on':'unavailable',count:tracks.length};
 }catch{return {state:'unavailable',count:tracks.length};}
}
function captionsControl(apply){
 const root=document.getElementById('content');if(!root)return;
 const session=()=>{try{const s=JSON.parse(sessionStorage.getItem('sb-v11-build018-tab-session-v1')||'null');return typeof s?.token==='string'&&s.token.length<=8185&&/^[\w-]+\.[\w-]+\.[\w-]+$/.test(s.token)&&Number.isFinite(s.until)&&s.until>Date.now()?s:null;}catch{return null;}};
 const same=(a,b)=>!!a&&!!b&&a.token===b.token&&a.until===b.until;
 let panel=null,button=null,status=null,video=null,observedSession=null,sequence=0,controller=null,detachMedia=null;
 const exactMedia=()=>{const items=Array.from(root.querySelectorAll('video')).filter(v=>v.isConnected&&!v.closest('[hidden]')&&v.getClientRects().length>0);return items.length===1?items[0]:null;};
 const clear=()=>{sequence++;controller?.abort();controller=null;detachMedia?.();detachMedia=null;panel?.remove();panel=button=status=video=null;observedSession=null;};
 const make=(tag,text='')=>Object.assign(document.createElement(tag),{textContent:text});
 const current=(n,s,v,source)=>sequence===n&&!document.hidden&&same(s,session())&&video===v&&exactMedia()===v&&panel?.isConnected&&source===v.currentSrc;
 function refresh(){
  const s=session(),v=exactMedia();
  if(document.hidden||!s||!v){if(panel)clear();return;}
  if(panel?.isConnected&&video===v&&same(s,observedSession))return;
  clear();observedSession=s;video=v;
  const note=root.querySelector('[data-comfort-reminder]'),anchor=note&&note.closest('section')&&note.closest('section').contains(v)?note:null;
  panel=make('div');panel.className='actions';panel.id='v11-native-captions-preference';button=make('button','Apply saved captions');button.type='button';button.className='action';status=make('span','Applies only to captions this video already provides.');status.setAttribute('role','status');panel.append(button,status);
  if(anchor)anchor.after(panel);else v.after(panel);
  const changed=()=>{sequence++;controller?.abort();controller=null;if(button?.isConnected){button.disabled=false;status.textContent='Video changed. Apply your preference when captions are available.';}};v.addEventListener('loadstart',changed);v.addEventListener('emptied',changed);detachMedia=()=>{v.removeEventListener('loadstart',changed);v.removeEventListener('emptied',changed);};
  button.onclick=async()=>{
   const n=++sequence,a=session(),selected=video,source=selected?.currentSrc;
   if(!a||!selected||selected!==exactMedia()||!same(a,observedSession)||document.hidden)return clear();
   // Do not attempt to add a track to unsupported media or control an embedded provider.
   if(!Array.from(selected.textTracks??[]).some(t=>['captions','subtitles'].includes(t.kind))){status.textContent='No native captions are available for this video. Use the source player’s captions if provided.';return;}
   controller?.abort();controller=new AbortController();button.disabled=true;status.textContent='Checking your saved captions preference…';
   try{
    const r=await fetch('/v11/api/account-private-preferences',{method:'POST',headers:{authorization:'Bearer '+a.token,'content-type':'application/json'},body:'{"action":"read"}',credentials:'same-origin',cache:'no-store',redirect:'error',signal:AbortSignal.any([controller.signal,AbortSignal.timeout(12000)])});
    if(!current(n,a,selected,source))return;
    if(!r.ok)throw Error('denied');const d=await r.json();if(!current(n,a,selected,source))return;
    if(d?.ok!==true||Object.keys(d).sort().join(',')!=='captions,ok,previewAudience,revision'||d.previewAudience!=='owner_only'||!Number.isSafeInteger(d.revision)||d.revision<0||typeof d.captions!=='boolean')throw Error('invalid');
    const applied=apply(selected,d.captions,document.documentElement.lang);
    status.textContent=applied.state==='on'?'Saved preference applied: captions on.':applied.state==='off'?'Saved preference applied: captions off.':'Native captions could not be applied. Use the player controls if available.';
   }catch{if(current(n,a,selected,source))status.textContent='Saved captions preference unavailable. No playback settings were changed.';}
   finally{if(sequence===n&&panel?.isConnected&&button){button.disabled=false;}}
  };
 }
 // React only to replacement of the video or account; never repeatedly override manual caption changes.
 const observer=new MutationObserver(()=>refresh());observer.observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','src']});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();else refresh();});
 window.addEventListener('pagehide',clear);window.addEventListener('pageshow',e=>{if(e.persisted)refresh();});
 setInterval(refresh,500);refresh();
}
export const savedCaptionsScript='('+captionsControl.toString()+')('+applyNativeCaptionPreference.toString()+');',savedCaptionsHash="'sha256-"+createHash('sha256').update(savedCaptionsScript).digest('base64')+"'";
export function mountSavedCaptions(worker){return{async fetch(req,env,ctx){const r=await worker.fetch(req,env,ctx),u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==origin||u.pathname!==route||r.status!==200||!r.headers.get('content-type')?.includes('text/html'))return r;
 const html=await r.text(),h=new Headers(r.headers),csp=h.get('content-security-policy')??'';
 if(!html.includes('id="v11-player-config"')||!html.includes('</body>')||!csp.includes('script-src '))return new Response(html,r);
 h.delete('content-length');h.delete('etag');h.set('content-security-policy',csp.replace(/script-src ([^;]+)/,'script-src $1 '+savedCaptionsHash));
 return new Response(html.replace('</body>','<script>'+savedCaptionsScript+'</script></body>'),{status:r.status,headers:h});
}};}
