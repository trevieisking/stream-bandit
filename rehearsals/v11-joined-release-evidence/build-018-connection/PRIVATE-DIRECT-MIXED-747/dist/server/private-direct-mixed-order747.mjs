import {createHash} from 'node:crypto';
import {parseGroupRequest,GroupError,groupFailure,jsonResponse,isUuid} from './group-membership018.mjs';
import {actorFor} from './private-accessibility018.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',projectUrl='https://xzxqfrvqdgkzwujbkdbk.supabase.co',publishableKey='sb_publishable_1wHhSq2xo0XBwsKXO_64HQ_xyVY9xRN',cutoff=Date.UTC(2027,0,24);
export const directMixedGroupOrderPath747='/v11/api/private-direct-mixed-order';
// Exactly the same bounded contract runs on the server and in the browser.
export function directMixedContract747(){
 const exact=(o,k)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).sort().join(',')===k;
 const id=x=>typeof x==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(x),fp=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x),rev=x=>Number.isSafeInteger(x)&&x>=0&&x<=9007199254740990,positive=x=>rev(x)&&x>0;
 const kind=x=>['playlist','channel','collection'].includes(x),title=(x,n)=>typeof x==='string'&&x.length>0&&Array.from(x).length<=n&&!/[\u0000-\u001f\u007f-\u009f]/u.test(x);
 const key=x=>x.kind+':'+x.id,ref=x=>id(x?.id)&&(x.kind==='video'&&exact(x,'id,kind,stamp')&&fp(x.stamp)||['external','direct'].includes(x.kind)&&exact(x,'assignmentRevision,id,kind,sourceRevision')&&positive(x.assignmentRevision)&&positive(x.sourceRevision));
 const refs=x=>Array.isArray(x)&&x.length<=200&&x.every(ref)&&new Set(x.map(key)).size===x.length;
 const project=x=>x.kind==='video'?{kind:'video',id:x.id,stamp:x.stamp}:{kind:x.kind,id:x.id,sourceRevision:x.sourceRevision,assignmentRevision:x.assignmentRevision};
 const canonical=x=>x.kind==='video'?[x.kind,x.id,x.stamp]:[x.kind,x.id,x.sourceRevision,x.assignmentRevision];
 const eq=(a,b)=>refs(a)&&refs(b)&&JSON.stringify(a.map(canonical))===JSON.stringify(b.map(canonical));
 const setEq=(a,b)=>eq([...a].sort((x,y)=>key(x).localeCompare(key(y))),[...b].sort((x,y)=>key(x).localeCompare(key(y))));
 const native=x=>exact(x,'id,kind,privateUpload,stamp,title')&&x.kind==='video'&&ref(project(x))&&typeof x.privateUpload==='boolean'&&title(x.title,240);
 const external=x=>exact(x,'assignmentRevision,id,kind,provider,sourceRevision,title')&&x.kind==='external'&&ref(project(x))&&title(x.title,120)&&['youtube','vimeo'].includes(x.provider);
 const direct=x=>exact(x,'assignmentRevision,id,kind,provider,sourceRevision,title')&&x.kind==='direct'&&ref(project(x))&&title(x.title,120)&&['mp4','webm','hls'].includes(x.provider);
 const count=(x,n)=>Number.isSafeInteger(x)&&x>=0&&x<=n;
 function request(v){return kind(v?.kind)&&id(v.groupId)&&(v.action==='read'&&exact(v,'action,groupId,kind')||['save','clear'].includes(v.action)&&fp(v.scope)&&rev(v.expectedRevision)&&v.expectedRevision<9007199254740990&&id(v.requestId)&&v.confirm===true&&(v.action==='save'&&exact(v,'action,confirm,expectedRevision,groupId,kind,order,requestId,scope')&&refs(v.order)&&v.order.some(x=>x.kind==='direct')||v.action==='clear'&&exact(v,'action,confirm,expectedRevision,groupId,kind,requestId,scope')&&v.expectedRevision>0));}
 function result(d,v){
  if(d?.ok!==true||d.orderKind!=='direct-mixed'||d.kind!==v.kind||d.groupId!==v.groupId||!fp(d.scope)||!rev(d.revision)||!refs(d.order))return false;
  if(v.action==='read'){
   if(!exact(d,'direct,external,groupId,kind,missingNativeCount,ok,order,orderKind,orderedNative,revision,scope,staleCount,state')||!Array.isArray(d.orderedNative)||d.orderedNative.length>100||!d.orderedNative.every(native)||!Array.isArray(d.external)||d.external.length>100||!d.external.every(external)||!Array.isArray(d.direct)||d.direct.length>20||!d.direct.every(direct)||!count(d.staleCount,220)||d.external.length+d.direct.length+d.staleCount>220||!count(d.missingNativeCount,100)||d.orderedNative.length+d.missingNativeCount>(v.kind==='playlist'?50:100))return false;
   const all=[...d.orderedNative,...d.external,...d.direct].map(project);if(!refs(all))return false;
   return d.state==='saved'?positive(d.revision)&&d.direct.length>0&&!d.staleCount&&!d.missingNativeCount&&setEq(d.order,all):d.state==='not-started'&&d.order.length===0||d.state==='needs-review'&&positive(d.revision)&&d.order.length===0;
  }
  return exact(d,'changed,groupId,kind,ok,order,orderKind,revision,scope,state')&&d.scope===v.scope&&typeof d.changed==='boolean'&&d.revision===v.expectedRevision+1&&(v.action==='save'?d.state==='saved'&&eq(d.order,v.order):d.state==='not-started'&&d.order.length===0);
 }
 return {request,result,project,key,eq};
}
export function makeDirectMixedHandler747({fetcher=fetch,verifyActor=actorFor,isVisitor=r=>!!r.headers.get('oai-authenticated-user-id')?.trim(),now=Date.now}={}){
 const c=directMixedContract747();return async req=>{try{
 const {auth,value:v}=await parseGroupRequest(req,{origin,path:directMixedGroupOrderPath747,isVisitor,maxBytes:40000});if(now()>=cutoff)throw new GroupError(403);if(!c.request(v))throw new GroupError(400);const opts={projectUrl,publishableKey,fetcher},a=await verifyActor(auth,opts);if(!isUuid(a))throw new GroupError(403);
 const r=await fetcher(projectUrl+'/rest/v1/rpc/sb_v11_private_direct_mixed_order',{method:'POST',headers:{authorization:auth,apikey:publishableKey,accept:'application/json','content-type':'application/json'},body:JSON.stringify({p_action:v.action,p_kind:v.kind,p_group:v.groupId,p_scope:v.scope??null,p_expected:v.expectedRevision??null,p_order:v.order??null,p_request:v.requestId??null,p_confirm:v.confirm??false}),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000)});
 if(!r.ok)throw new GroupError([400,401,403,409].includes(r.status)?r.status:503);const d=await r.json();if(!c.result(d,v))throw new GroupError(503);if(await verifyActor(auth,opts)!==a||now()>=cutoff)throw new GroupError(403);return jsonResponse(200,d);
 }catch(e){return groupFailure(e);}};
}
function mountDirectMixedOrder747({container,kind,groupId,token,still,canOpen=still}){
 const c=directMixedContract747(),el=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e;},button=(text,f)=>{const e=el('button',text,'action');e.type='button';e.onclick=f;return e;};
 const section=el('section','','panel');section.dataset.privateDirectMixedOrder='1';
 const note=el('p','Save a separate private order including your videos, external links and direct MP4, WebM and HLS links. This draft does not change the existing mixed order, Play All playback or website placement.'),status=el('p','Checking direct-inclusive order…'),rows=el('ol'),actions=el('div','','actions');status.setAttribute('role','status');section.append(el('h3','Direct-inclusive title order'),note,status,rows,actions);container.append(section);
 const abort=new AbortController();let snapshot=null,box=null,clock=null,closed=false,checking=false,writing=false,epoch=0,verified=0;
 const active=()=>section.isConnected&&still()&&!document.hidden&&!abort.signal.aborted;
 const close=()=>{const old=box;box=null;if(old){if(old.open)old.close();old.remove();}};
 const clear=()=>{snapshot=null;close();rows.replaceChildren();edit.disabled=true;remove.disabled=true;};
 const stop=()=>{if(closed)return;closed=true;++epoch;abort.abort();clearInterval(clock);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pagehide',stop);clear();refresh.disabled=true;status.textContent='Mixed order needs a fresh check.';};
 const visibility=()=>{if(document.hidden)stop();};document.addEventListener('visibilitychange',visibility);window.addEventListener('pagehide',stop,{once:true});
 const edit=button('Arrange direct-inclusive order',()=>open(false)),remove=button('Clear direct-inclusive order',()=>open(true)),refresh=button('Refresh direct-inclusive order',()=>void load());edit.disabled=remove.disabled=true;actions.append(edit,remove,refresh);
 const readCmd={action:'read',kind,groupId};
 async function request(v){
  if(!active()||!c.request(v))throw Error('Unavailable');
  const r=await fetch('/v11/api/private-direct-mixed-order',{method:'POST',headers:{authorization:'Bearer '+token,'content-type':'application/json'},body:JSON.stringify(v),credentials:'same-origin',cache:'no-store',redirect:'error',signal:AbortSignal.any([abort.signal,AbortSignal.timeout(12000)])});
  if(!active()||!r.ok)throw Error('Unavailable');const d=await r.json();if(!active()||!c.result(d,v))throw Error('Unavailable');return d;
 }
 function describe(x){return x.title+(x.kind==='direct'?' · '+x.provider.toUpperCase():x.kind==='external'?' · '+(x.provider==='youtube'?'YouTube':'Vimeo'):x.privateUpload?' · Private upload':' · Video');}
 function render(d){
  if(!active())return;rows.replaceChildren();const all=[...d.orderedNative,...d.external,...d.direct],by=new Map(all.map(x=>[c.key(x),x]));snapshot=d;verified=performance.now();section.hidden=!d.direct.length&&!d.staleCount&&d.state==='not-started';section.style.display=section.hidden?'none':'';
  status.textContent=d.state==='saved'?'Saved private order · '+d.order.length+' titles.':d.state==='needs-review'?'Group or source changed. Review and save a new mixed order.':'No direct-inclusive order saved.';
  if(d.staleCount||d.missingNativeCount)status.textContent+=' '+(d.staleCount+d.missingNativeCount)+' unavailable title or link assignments need review before saving.';
  if(d.state==='saved')for(const ref of d.order)rows.append(el('li',describe(by.get(c.key(ref)))));
  edit.disabled=!!(d.staleCount||d.missingNativeCount||!d.direct.length);remove.disabled=d.state==='not-started';refresh.disabled=false;
 }
 async function load(){if(!active()||writing)return;const n=++epoch;clear();status.textContent='Checking direct-inclusive order…';try{const d=await request(readCmd);if(active()&&n===epoch)render(d);}catch{if(active()&&n===epoch){clear();refresh.disabled=false;status.textContent='Mixed order unavailable. Refresh to check again.';}}}
 function open(removing){
  if(!active()||!canOpen()||box||writing||!snapshot||(removing?remove.disabled:edit.disabled))return;
  const old=snapshot,all=[...old.orderedNative,...old.external,...old.direct],by=new Map(all.map(x=>[c.key(x),x]));let chosen=(old.state==='saved'?old.order:all.map(c.project)).slice();
  const dialog=el('dialog','','panel');box=dialog;dialog.setAttribute('aria-label',removing?'Clear direct-inclusive order':'Arrange direct-inclusive order');
  for(const [k,v] of Object.entries({position:'fixed',inset:'0',width:'100vw',height:'100dvh','max-width':'none','max-height':'none',margin:'0','border-radius':'0','box-sizing':'border-box','overflow-y':'auto'}))dialog.style.setProperty(k,v,'important');
  const list=el('ol'),message=el('p',removing?'Remove only the saved direct-inclusive order. All titles, link assignments and existing playback order will remain.':'Move each title up or down. Every currently eligible title and link must be included exactly once.');message.setAttribute('role','status');
  const bar=el('div','','actions'),cancel=button('Cancel',close),save=button(removing?'Confirm clear direct-inclusive order':'Save direct-inclusive order',()=>void submit());bar.append(cancel,save);
  function draw(){list.replaceChildren();chosen.forEach((ref,i)=>{const row=el('li'),name=el('strong',describe(by.get(c.key(ref)))),controls=el('div','','actions'),move=direction=>{if(box!==dialog||!active()||writing)return;const j=i+direction;if(j<0||j>=chosen.length)return;[chosen[i],chosen[j]]=[chosen[j],chosen[i]];draw();list.children[j]?.querySelector(direction<0?'button:first-child':'button:last-child')?.focus();},up=button('Move up',()=>move(-1)),down=button('Move down',()=>move(1));up.setAttribute('aria-label','Move '+by.get(c.key(ref)).title+' up');down.setAttribute('aria-label','Move '+by.get(c.key(ref)).title+' down');up.disabled=i===0;down.disabled=i===chosen.length-1;controls.append(up,down);row.append(name,controls);list.append(row);});}
  if(!removing)draw();dialog.append(el('h2',removing?'Clear direct-inclusive order':'Arrange direct-inclusive order'),message,list,bar);document.body.append(dialog);dialog.addEventListener('cancel',e=>{e.preventDefault();if(!writing)close();});dialog.addEventListener('close',()=>{if(box===dialog)close();});dialog.showModal();cancel.focus();
  async function submit(){
   if(!active()||!canOpen()||box!==dialog||writing||snapshot!==old)return;
   writing=true;save.disabled=true;cancel.disabled=true;edit.disabled=remove.disabled=refresh.disabled=true;for(const b of list.querySelectorAll('button'))b.disabled=true;
   const n=++epoch,v={action:removing?'clear':'save',kind,groupId,scope:old.scope,expectedRevision:old.revision,requestId:crypto.randomUUID(),confirm:true};if(!removing)v.order=chosen;
   try{await request(v);if(active()&&n===epoch)status.textContent=removing?'Direct-inclusive order cleared.':'Direct-inclusive order saved.';}catch{if(active()&&n===epoch)status.textContent='Could not confirm the change. Rechecking the saved order.';}finally{writing=false;if(active()&&n===epoch){close();await load();}}
  }
 }
 async function recheck(){if(checking||writing||!snapshot)return;checking=true;const old=snapshot,n=epoch;try{const d=await request(readCmd);if(!active()||n!==epoch||snapshot!==old)return;
  if(JSON.stringify(d)!==JSON.stringify(old)){clear();status.textContent='Group or order changed. Refresh to review.';}else verified=performance.now();
 }catch{if(active()&&n===epoch&&snapshot===old){clear();status.textContent='Mixed order access could not be verified. Refresh to check again.';}}finally{checking=false;}}
 clock=setInterval(()=>{if(!active()){stop();return;}if(box&&!canOpen())close();if(!writing&&snapshot&&performance.now()-verified>=15000){++epoch;clear();status.textContent='Mixed order needs a fresh check.';return;}if(snapshot&&performance.now()-verified>=10000)void recheck();},1000);void load();
}
const sha=x=>"'sha256-"+createHash('sha256').update(x).digest('base64')+"'";
const pages={'stream-bandit-playlists-v11.0.001-build-018-test.html':'playlist','stream-bandit-channels-v11.0.001-build-018-test.html':'channel','stream-bandit-collections-v11.0.001-build-018-test.html':'collection'};
export function addDirectMixedMarkup747(html,csp,k){
 if(typeof csp!=='string'||!csp.includes("default-src 'none'"))return null;
 const match=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].filter(m=>m[1].includes('function mountDirectGroupLinks('));if(match.length!==1)return null;
 const old=match[0][1],anchor=k==='playlist'?"mountDirectGroupLinks({container:out,kind:'playlist',groupId:linkId,token:session.token,still:()=>same(linkSeq)&&record?.draftId===linkId});":"mountDirectGroupLinks({container:target,kind,groupId:data.id,token:active.token,still:()=>same(n)&&token===viewSeq,canOpen:()=>same(n)&&token===viewSeq&&!dlg.open});";
 if(csp.split(sha(old)).length!==2||!old.startsWith('(()=>{')||old.split(anchor).length!==2)return null;
 const script='(()=>{'+directMixedContract747.toString()+';'+mountDirectMixedOrder747.toString()+';'+old.slice(6).replace(anchor,anchor+anchor.replace('mountDirectGroupLinks','mountDirectMixedOrder747'));
 return {html:html.replace(match[0][0],()=>'<script>'+script+'</script>'),csp:csp.replace(sha(old),sha(script))};
}
export function mountDirectMixedOrder747Wrapper(worker,{handler=makeDirectMixedHandler747()}={}){return{async fetch(req,env,ctx){
 const u=new URL(req.url);if(u.pathname===directMixedGroupOrderPath747)return env?.V11_PLAYLIST_DB?handler(req):jsonResponse(404,{ok:false});
 const r=await worker.fetch(req,env,ctx);if(req.method!=='GET'||u.origin!==origin||!u.pathname.startsWith('/v11/connected/')||!pages[u.pathname.split('/').at(-1)]||u.searchParams.has('mode')||r.status!==200||!env?.V11_PLAYLIST_DB||!r.headers.get('content-type')?.includes('text/html'))return r;
 const html=await r.text(),h=new Headers(r.headers),out=addDirectMixedMarkup747(html,h.get('content-security-policy'),pages[u.pathname.split('/').at(-1)]);if(!out)return new Response(html,r);h.set('content-security-policy',out.csp);h.delete('content-length');h.delete('etag');return new Response(out.html,{status:r.status,headers:h});
}};}
