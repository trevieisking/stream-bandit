// Exact approved saved Pages tool only. Supplemental mixed order does not change native block data.
import {createHash} from 'node:crypto';
import {jsonResponse} from './group-membership018.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',route='/v11/connected/stream-bandit-studio-v11.0.001-build-018-test.html';
const sha=x=>"'sha256-"+createHash('sha256').update(x).digest('base64')+"'";
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Exact saved page anchor changed');return s.replace(a,()=>b);};
function directPageRuntime751(){
 const ids=x=>typeof x==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(x),fp=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x),number=(x,min=1,max=9007199254740990)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
 const exact=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join(',')===keys;
 const node=(t,v)=>{const n=document.createElement(t);if(v!==undefined)n.textContent=v;return n;},button=t=>{const b=node('button',t);b.type='button';b.className='action';return b;};
 const typed=b=>b&&ids(b.id)&&ids(b.sourceId)&&['draft-playlist','draft-channel','draft-collection'].includes(b.type);
 let generation=0,summaryAbort=null,dialog=null,dialogAbort=null,watch=null;
 const closeDialog=()=>{const d=dialog;dialog=null;dialogAbort?.abort();dialogAbort=null;if(d){if(d.open)d.close();d.replaceChildren();d.remove();}};
 function reset(){generation++;clearInterval(watch);watch=null;summaryAbort?.abort();summaryAbort=null;closeDialog();}
 const live=s=>active()&&s.generation===generation&&s.root===root&&s.root.isConnected&&s.account===account&&s.siteId===portableSiteIdentity&&s.siteRevision===rev&&s.selected===selected;
 const summaryOK=(d,s)=>exact(d,'bindings,ok,siteId,siteRevision')&&d.ok===true&&d.siteId===s.siteId&&d.siteRevision===s.siteRevision&&Array.isArray(d.bindings)&&d.bindings.length<=300&&d.bindings.every((x,i)=>exact(x,'bindingRevision,blockId,designCurrent,pageId,placementPresent')&&ids(x.pageId)&&ids(x.blockId)&&number(x.bindingRevision)&&typeof x.designCurrent==='boolean'&&typeof x.placementPresent==='boolean'&&(!x.designCurrent||x.placementPresent)&&(!i||x.pageId+'|'+x.blockId>d.bindings[i-1].pageId+'|'+d.bindings[i-1].blockId));
 function bindingOK(d,b,action,request){
  if(!exact(d,action==='read'?'bindingRevision,blockId,candidate,ok,pageId,siteId,siteRevision,siteStamp,status':'bindingRevision,blockId,candidate,changed,ok,pageId,siteId,siteRevision,siteStamp,status')||d.ok!==true||['siteId','pageId','blockId','siteRevision'].some(k=>d[k]!==b[k])||!fp(d.siteStamp)||!number(d.bindingRevision,0)||!['not-bound','bound','needs-review'].includes(d.status))return false;
  const c=d.candidate;if(c!==null&&(!exact(c,'count,directCount,groupId,kind,revision,scope')||!ids(c.groupId)||!['playlist','channel','collection'].includes(c.kind)||!fp(c.scope)||!number(c.revision)||!number(c.count,1,200)||!number(c.directCount,1,20)||c.directCount>c.count))return false;
  if(d.status==='bound'&&(!c||d.bindingRevision===0)||d.status==='needs-review'&&d.bindingRevision===0)return false;
  if(action==='read')return true;
  return typeof d.changed==='boolean'&&d.bindingRevision===request.expectedRevision+1&&d.siteStamp===request.siteStamp&&(action==='bind'?d.status==='bound'&&c&&c.scope===request.groupScope&&c.revision===request.groupRevision:d.status==='not-bound'&&c===null);
 }
 async function api(path,body,s,ab){
  try{const r=await fetch(path,{method:'POST',headers:{authorization:'Bearer '+s.account.token,'content-type':'application/json'},body:JSON.stringify(body),credentials:'same-origin',cache:'no-store',redirect:'error',signal:AbortSignal.any([ab.signal,AbortSignal.timeout(15000)])});if(!live(s)||ab.signal.aborted||!r.ok||r.headers.get('content-type')?.split(';')[0]!=='application/json')return null;const d=await r.json();return live(s)&&!ab.signal.aborted?d:null;}catch{return null;}
 }
 function install(page,blocks){
  if(!active()||!ids(portableSiteIdentity)||!number(rev)||!ids(page?.id))return;
  const s={generation,root,account,siteId:portableSiteIdentity,siteRevision:rev,selected};
  const host=node('section');host.className='panel sidefield';host.id='directPlacementSummary751';host.setAttribute('aria-label','Private direct-inclusive placements');const status=node('p','Checking saved direct-inclusive placements…');status.setAttribute('role','status');const list=node('ul');list.className='sidefield';const refresh=button('Refresh direct-inclusive placements');host.append(node('h3','Direct-inclusive playback placements'),node('p','Connect the saved order that includes direct MP4, WebM or HLS links to a saved group block. Existing native and mixed playback remain separate. Private placement preparation only; a new website copy remains held until direct-inclusive capture is connected.'),refresh,status,list);
  // Existing markup contains saved block rows only; do not attach to unsaved composer rows.
  for(const [i,b] of blocks.entries())if(typed(b)){
   const label=q(root,'[data-block-name="'+i+'"]'),row=label?.closest('li'),actions=row?.querySelector('.actions');if(!actions)continue;
   const open=button('Direct order');open.dataset.studioDirectBlock751=b.id;open.setAttribute('aria-label','Manage direct order for saved block '+(i+1));open.onclick=()=>openDialog(page.id,b.id,open);actions.append(open);
  }
  const content=q(root,'#contentBlockDialog');if(content)content.before(host);else root.append(host);
  const scope=(pageId,blockId)=>({siteId:s.siteId,pageId,blockId,siteRevision:s.siteRevision});
  const rowLabel=x=>{const p=all.pages.find(z=>z.id===x.pageId);if(!p)return 'Removed page · placement '+x.blockId.slice(-8);const i=pageBlocks(p).findIndex(b=>b.id===x.blockId);return p.title+' · '+(i<0?'removed block '+x.blockId.slice(-8):'block '+(i+1));};
  async function loadSummary(){
   if(!live(s))return;summaryAbort?.abort();const ab=new AbortController();summaryAbort=ab;refresh.disabled=true;list.replaceChildren();status.textContent='Checking saved direct-inclusive placements…';
   const d=await api('/v11/api/private-studio-direct-summary',{siteId:s.siteId,siteRevision:s.siteRevision},s,ab);
   if(!live(s)||ab.signal.aborted||summaryAbort!==ab)return;refresh.disabled=false;
   if(!summaryOK(d,s)){status.textContent='Saved direct-inclusive placements unavailable. Try again.';return;}
   status.textContent=d.bindings.length?d.bindings.length+' active private direct-inclusive placement'+(d.bindings.length===1?'':'s')+'. Review each before playback or release.':'No active direct-inclusive placements.';
   for(const x of d.bindings){const li=node('li');li.className='sidefield';const b=button('Review direct placement');b.onclick=()=>openDialog(x.pageId,x.blockId,b);li.append(node('strong',rowLabel(x)),node('p',!x.placementPresent?'Saved block has been removed or replaced. Remove this placement if it is no longer needed.':!x.designCurrent?'Saved page changed. Review the placement.':'Saved design matches. Open to check the current group order.'),b);list.append(li);}
  }
  function openDialog(pageId,blockId,trigger){
   if(!live(s)||busy||dialog||!ids(pageId)||!ids(blockId))return;
   const b=scope(pageId,blockId),d=node('dialog');d.id='studioDirectPlacementDialog751';d.setAttribute('aria-labelledby','studioDirectPlacementHeading751');const f=node('form');f.className='sidefield';f.onsubmit=e=>e.preventDefault();const top=node('div');top.className='v11-dialog-scroll';const heading=node('h3','Manage direct-inclusive playback');heading.id='studioDirectPlacementHeading751';
   const info=node('p','Checking this exact saved block…'),error=node('p');error.setAttribute('role','status');const label=node('label'),confirm=node('input');confirm.type='checkbox';label.append(confirm,document.createTextNode(' I confirm this change to the saved direct-inclusive placement.'));const foot=node('div');foot.className='v11-dialog-footer';const actions=node('div');actions.className='actions';const bind=button('Connect direct order'),detach=button('Remove direct placement'),cancel=button('Close'),retry=button('Retry');retry.hidden=true;actions.append(cancel,bind,detach,retry);foot.append(error,actions);top.append(heading,node('p',rowLabel(b)),info,label);f.append(top,foot);d.append(f);root.append(d);dialog=d;
   let current=null,pending=null,working=false;const here=()=>live(s)&&dialog===d&&d.open&&d.isConnected;
   const controls=()=>{cancel.disabled=working;confirm.disabled=working||!!pending;bind.disabled=working||!!pending||!current?.candidate||!confirm.checked||current.status==='bound';detach.disabled=working||!!pending||!current||current.status==='not-bound'||!confirm.checked;retry.hidden=!pending;retry.disabled=working;};
   const close=()=>{if(!here()||working)return;closeDialog();if(trigger.isConnected)trigger.focus();void loadSummary();};
   cancel.onclick=close;d.addEventListener('cancel',e=>{e.preventDefault();close();});confirm.onchange=controls;
   async function read(){if(!here())return;working=true;controls();const ab=new AbortController();dialogAbort=ab;const x=await api('/v11/api/private-studio-direct-binding',{action:'read',...b},s,ab);if(!here()||ab.signal.aborted)return;working=false;dialogAbort=null;
    if(!bindingOK(x,b,'read')){error.textContent='This saved block or account changed. Close and reopen Pages.';controls();return;}
    current=x;bind.textContent=x.status==='needs-review'?'Reconnect current direct order':'Connect direct order';
    info.textContent=x.status==='bound'?'Connected to the current direct order · '+x.candidate.count+' items, including '+x.candidate.directCount+' direct links.':x.status==='needs-review'?('The saved placement needs review. '+(x.candidate?'Current direct-inclusive order has '+x.candidate.count+' items. Reconnect explicitly or remove the old placement.':'No current direct order is available. Remove the old placement if it is no longer needed.')):x.candidate?'Current direct-inclusive order is ready · '+x.candidate.count+' items, including '+x.candidate.directCount+' direct links. Confirm to connect this block.':'No saved complete direct-inclusive order is available for this block. Save one in Playlists, Channels or Collections first.';
    controls();
   }
   async function perform(action){
    if(!here()||working)return;
    if(!pending){if(!current||!confirm.checked||action==='bind'&&!current.candidate||action==='detach'&&current.status==='not-bound')return;pending={action,...b,siteStamp:current.siteStamp,expectedRevision:current.bindingRevision,requestId:crypto.randomUUID(),confirm:true,...(action==='bind'?{groupScope:current.candidate.scope,groupRevision:current.candidate.revision}:{})};}
    const request=pending;working=true;controls();error.textContent='Saving the exact placement…';const ab=new AbortController();dialogAbort=ab;const x=await api('/v11/api/private-studio-direct-binding',request,s,ab);if(!here()||ab.signal.aborted)return;working=false;dialogAbort=null;
    if(!bindingOK(x,b,request.action,request)){error.textContent='Save not confirmed. Retry this same request, or close and reopen Pages to check the saved placement.';controls();return;}
    pending=null;closeDialog();show(request.action==='bind'?'Private direct-inclusive placement connected. Website copy remains held.':'Private direct-inclusive placement removed. Native block is unchanged.');
   }
   bind.onclick=()=>perform('bind');detach.onclick=()=>perform('detach');retry.onclick=()=>perform(pending?.action);d.showModal();controls();void read();
  }
  watch=setInterval(()=>{if(!live(s)||!host.isConnected){reset();if(host.isConnected)host.remove();if(root===s.root&&!active())clear('Reopen to check your account.');}},250);
  refresh.onclick=loadSummary;void loadSummary();
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();});window.addEventListener('pagehide',reset);
 return {install,reset};
}
export function patchDirectEditor751(s){
 try{
  if(!s.includes("mixedPage722.install(page,blocks);")||!s.includes("mixedPage722.reset();portableSiteIdentity=null;"))return null;
  s=once(s,"mixedPage722.reset();portableSiteIdentity=null;","mixedPage722.reset();directPage751.reset();portableSiteIdentity=null;");
  s=once(s,"mixedPage722.reset();\n","mixedPage722.reset();directPage751.reset();\n");
  s=once(s,"mixedPage722.install(page,blocks);","mixedPage722.install(page,blocks);directPage751.install(page,blocks);");
  s=once(s,"const savedSearchQueries={pages:'',forms:''};","const savedSearchQueries={pages:'',forms:''};\n const directPage751=("+directPageRuntime751.toString()+")();");
  s=once(s,"Supplemental mixed playback placements are not copied. Review and reconnect them explicitly on the new page.","Supplemental mixed and direct-inclusive playback placements are not copied. Review and reconnect them explicitly on the new page.");
  return s;
 }catch{return null;}
}
const style='<style>#studioDirectPlacementDialog751[open]{box-sizing:border-box;position:fixed;inset:0;width:calc(100% - .5rem);height:calc(100dvh - .5rem);max-width:none;max-height:none;margin:auto;overflow:hidden;background:var(--surface,#fff);color:var(--ink,#15234d);padding:clamp(.65rem,1.25vw,1.25rem)}#studioDirectPlacementDialog751 form{display:flex;flex-direction:column;height:100%;min-height:0;overflow:hidden}#studioDirectPlacementDialog751 label{display:flex;align-items:center;gap:.5rem}#studioDirectPlacementDialog751 input[type=checkbox]{appearance:auto!important;width:1.125rem!important;height:1.125rem!important;flex:none}#directPlacementSummary751{overflow-wrap:anywhere;min-width:0}</style>';
export function mountStudioDirectEditor751(inner){return{async fetch(req,env,ctx){
 const r=await inner.fetch(req,env,ctx),u=new URL(req.url);if(req.method!=='GET'||u.origin!==origin||u.pathname!==route||u.searchParams.get('mode')!=='account-tool'||u.searchParams.get('tool')!=='pages'||r.status!==200||!env?.V11_PLAYLIST_DB||Date.now()>=Date.UTC(2027,0,24))return r;
 const html=await r.text(),h=new Headers(r.headers);let hit=null;for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){const p=patchDirectEditor751(m[2]);if(p){if(hit)return jsonResponse(503,{ok:false});hit={s:m[2],p};}}
 const csp=h.get('content-security-policy')??'';if(!hit||csp.split(sha(hit.s)).length!==2||html.split(hit.s).length!==2||html.split('</head>').length!==2)return jsonResponse(503,{ok:false});
 h.set('content-security-policy',csp.replace(sha(hit.s),sha(hit.p)));h.delete('content-length');h.delete('etag');return new Response(html.replace('</head>',style+'</head>').replace(hit.s,()=>hit.p),{status:r.status,headers:h});
}};}
