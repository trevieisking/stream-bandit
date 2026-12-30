import {parseGroupRequest,GroupError,groupFailure,jsonResponse,isUuid,revisionOk} from './group-membership018.mjs';
import {actorFor} from './private-accessibility018.mjs';

const blocked=new Set(['local','localhost','internal','test','invalid','example','onion','home','lan','arpa']);
export function parseDirectDraftLink(raw){
 if(typeof raw!=='string'||raw.length>500||!/^https:\/\/[a-z0-9.-]+\/[A-Za-z0-9._~/-]+$/.test(raw)||/\s/.test(raw))return null;
 try{const u=new URL(raw);if(u.href!==raw||u.protocol!=='https:'||u.username||u.password||u.port||u.search||u.hash||u.hostname.length>253||!u.hostname.includes('.'))return null;
  const labels=u.hostname.split('.'),tld=labels.at(-1);if(!/^[a-z]{2,63}$/.test(tld)||blocked.has(tld)||labels.some(l=>!/^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/.test(l))||/(^|\/)\.{1,2}(\/|$)/.test(u.pathname)||u.pathname.includes('//'))return null;
  const e=u.pathname.toLowerCase();const kind=e.endsWith('.mp4')?'mp4':e.endsWith('.webm')?'webm':e.endsWith('.m3u8')?'hls':null;return kind?{provider:kind,id:u.href,url:u.href}:null;
 }catch{return null;}
}

export function canonicalDirectDraft(provider,id){const p=parseDirectDraftLink(id);return p&&p.provider===provider?p:null;}
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',projectUrl='https://xzxqfrvqdgkzwujbkdbk.supabase.co',publishableKey='sb_publishable_1wHhSq2xo0XBwsKXO_64HQ_xyVY9xRN',cutoff=Date.UTC(2027,0,24);
export const directDraftPath='/v11/api/private-direct-source-draft';
const exact=(d,k)=>d&&typeof d==='object'&&!Array.isArray(d)&&Object.keys(d).sort().join(',')===k.split(',').sort().join(',');
const label=x=>typeof x==='string'&&x===x.trim()&&x.length>=1&&x.length<=120&&!/[\x00-\x1f\x7f-\x9f]/.test(x);
const description=x=>typeof x==='string'&&x.length<=2000&&!/[\x00-\x08\x0b-\x1f\x7f-\x9f]/.test(x);
const positive=n=>revisionOk(n)&&n>=1&&n<9007199254740990;
const common=x=>isUuid(x.id)&&positive(x.revision)&&['mp4','webm','hls'].includes(x.provider)&&label(x.title);
const summary=x=>exact(x,'id,revision,provider,title,description,updatedAt')&&common(x)&&description(x.description)&&typeof x.updatedAt==='string'&&x.updatedAt.length<=40&&Number.isFinite(Date.parse(x.updatedAt));
const full=x=>exact(x,'id,revision,provider,providerId,title,description,updatedAt')&&common(x)&&description(x.description)&&typeof x.updatedAt==='string'&&x.updatedAt.length<=40&&Number.isFinite(Date.parse(x.updatedAt))&&!!canonicalDirectDraft(x.provider,x.providerId);
export function validDirectDraftCommand(v){
 if(exact(v,'action')&&v.action==='list')return true;
 if(exact(v,'action,id')&&v.action==='read'&&isUuid(v.id))return true;
 if(exact(v,'action,id,expectedRevision,requestId,confirm')&&v.action==='remove'&&isUuid(v.id)&&positive(v.expectedRevision)&&isUuid(v.requestId)&&v.confirm===true)return true;
 return exact(v,'action,id,expectedRevision,requestId,provider,providerId,title,description,rights,confirm')&&['create','edit'].includes(v.action)&&isUuid(v.id)&&isUuid(v.requestId)&&(v.action==='create'?v.expectedRevision===0:positive(v.expectedRevision))&&!!canonicalDirectDraft(v.provider,v.providerId)&&label(v.title)&&description(v.description)&&v.rights===true&&v.confirm===true;
}
export function validDirectDraftResult(d,v){
 if(!d||d.ok!==true)return false;
 if(v.action==='list')return exact(d,'ok,drafts')&&Array.isArray(d.drafts)&&d.drafts.length<=20&&d.drafts.every(summary)&&new Set(d.drafts.map(x=>x.id)).size===d.drafts.length;
 if(v.action==='read')return exact(d,'ok,draft')&&full(d.draft)&&d.draft.id===v.id;
 if(v.action==='remove')return exact(d,'ok,id,revision,removed,changed')&&d.id===v.id&&d.revision===v.expectedRevision+1&&d.removed===true&&typeof d.changed==='boolean';
 if(v.action==='create'&&d.duplicate===true)return exact(d,'ok,duplicate,changed,existing')&&d.changed===false&&exact(d.existing,'id,revision,provider,title')&&common(d.existing)&&d.existing.id!==v.id&&d.existing.provider===v.provider;
 return exact(d,'ok,draft,changed')&&typeof d.changed==='boolean'&&full(d.draft)&&d.draft.id===v.id&&d.draft.provider===v.provider&&d.draft.providerId===v.providerId&&d.draft.title===v.title&&d.draft.description===v.description&&d.draft.revision===v.expectedRevision+1;
}
export function makeDirectDraftHandler({fetcher=fetch,verifyActor=actorFor,isVisitor=r=>!!r.headers.get('oai-authenticated-user-id')?.trim(),now=Date.now}={}){
 return async req=>{try{
  const {auth,value:v}=await parseGroupRequest(req,{origin,path:directDraftPath,isVisitor,maxBytes:12000});if(now()>=cutoff)throw new GroupError(403);if(!validDirectDraftCommand(v))throw new GroupError(400);
  const opts={projectUrl,publishableKey,fetcher},a=await verifyActor(auth,opts);if(!isUuid(a))throw new GroupError(403);
  const r=await fetcher(projectUrl+'/rest/v1/rpc/sb_v11_private_direct_source_draft',{method:'POST',headers:{authorization:auth,apikey:publishableKey,accept:'application/json','content-type':'application/json'},body:JSON.stringify({p_action:v.action,p_id:v.id??null,p_expected:v.expectedRevision??null,p_request:v.requestId??null,p_provider:v.provider??null,p_provider_id:v.providerId??null,p_title:v.title??null,p_description:v.description??null,p_rights:v.rights??false,p_confirm:v.confirm??false}),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000)});
  if(!r.ok)throw new GroupError([400,401,403,409].includes(r.status)?r.status:503);const d=await r.json();
  if(!validDirectDraftResult(d,v))throw new GroupError(503);
  if(await verifyActor(auth,opts)!==a||now()>=cutoff)throw new GroupError(403);return jsonResponse(200,d);
 }catch(e){return groupFailure(e);}};
}
function directDraftClient(parseLink,canonical){
 const root=document.getElementById('content'),cfg=document.getElementById('v11-browse-config');if(!root||cfg?.dataset.scope!=='media-library'||document.getElementById('v11DirectDrafts'))return;
 const key='sb-v11-build018-tab-session-v1',node=(tag,label='',cls='')=>{const e=document.createElement(tag);e.textContent=label;if(cls)e.className=cls;return e;},button=(label,fn)=>{const b=node('button',label,'action');b.type='button';b.onclick=fn;return b;};
 const panel=node('section','','panel sidefield'),title=node('h3','Saved direct video sources'),note=node('p','Save authorized plain HTTPS MP4, WebM or HLS (M3U8) references privately. They open externally in your browser; in-page direct playback still needs approved source support. Saving never contacts the source. Do not enter signed/private links or access keys.'),status=node('p'),output=node('div'),actions=node('div','','actions');panel.id='v11DirectDrafts';panel.hidden=true;status.setAttribute('role','status');output.setAttribute('aria-live','polite');
 const add=button('Save direct video source',()=>void open('create')),refresh=button('Show direct sources',()=>void load());actions.append(add,refresh);panel.append(title,note,actions,status,output);root.after(panel);
 let current=null,seq=0,controller=null,dialog=null,loaded=false;const session=()=>{try{const x=JSON.parse(sessionStorage.getItem(key)||'null');return typeof x?.token==='string'&&x.token.length<=8185&&/^[\w-]+\.[\w-]+\.[\w-]+$/.test(x.token)&&Number.isFinite(x.until)&&x.until>Date.now()?x:null;}catch{return null;}};
 const same=(s,n)=>!document.hidden&&!root.hidden&&n===seq&&current?.token===s?.token&&current?.until===s?.until&&session()?.token===s?.token&&session()?.until===s?.until;
 const close=()=>{if(dialog){const d=dialog;dialog=null;if(d.open)d.close();d.remove();}};
 const clear=()=>{seq++;controller?.abort();controller=null;close();output.replaceChildren();status.textContent='';current=null;loaded=false;add.disabled=refresh.disabled=false;panel.hidden=true;};
 function sync(){const s=session();if(!s||document.hidden||root.hidden){if(current)clear();return;}if(s.token!==current?.token||s.until!==current?.until){clear();current=s;panel.hidden=false;}}
 const notify=x=>status.textContent=x;const validId=x=>typeof x==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(x);
 const good=x=>x&&validId(x.id)&&Number.isSafeInteger(x.revision)&&x.revision>0&&['mp4','webm','hls'].includes(x.provider)&&typeof x.title==='string'&&x.title.length<=120;
 const provider=x=>x==='hls'?'HLS (M3U8)':x.toUpperCase();
 async function call(cmd,s,n){if(!same(s,n))throw Error('Account changed');const a=await fetch('/v11/api/private-direct-source-draft',{method:'POST',headers:{authorization:'Bearer '+s.token,'content-type':'application/json'},body:JSON.stringify(cmd),credentials:'same-origin',cache:'no-store',redirect:'error',signal:AbortSignal.any([controller.signal,AbortSignal.timeout(20000)])});if(!same(s,n))throw Error('Account changed');if(!a.ok)throw Error(a.status===409?'The link changed. Reopen the current draft.':'Could not confirm the saved link.');const d=await a.json();if(!same(s,n)||d?.ok!==true)throw Error('Account changed');return d;}
 function start(){sync();if(!current||panel.hidden)return null;controller?.abort();controller=new AbortController();return {s:current,n:++seq};}
 async function load(){const ctx=start();if(!ctx)return;const {s,n}=ctx;close();output.replaceChildren();notify('Checking your saved links…');refresh.disabled=add.disabled=true;
  try{const d=await call({action:'list'},s,n);if(!Array.isArray(d.drafts)||d.drafts.length>20||d.drafts.some(x=>!good(x)||typeof x.description!=='string'||x.description.length>2000)||new Set(d.drafts.map(x=>x.id)).size!==d.drafts.length)throw Error('Could not verify links.');if(!same(s,n))return;
   loaded=true;for(const x of d.drafts){const row=node('article','','card'),a=node('div','','actions');row.append(node('h4',x.title),node('p',provider(x.provider)+' · Saved private entry · Playback not checked'),node('p',x.description));a.append(button('Open direct source',()=>void open('source',x.id,x.revision)),button('Edit direct link',()=>void open('edit',x.id,x.revision)),button('Remove direct link',()=>void open('remove',x.id,x.revision)));row.append(a);output.append(row);}if(!d.drafts.length)output.append(node('p','No saved video links yet.'));notify(d.drafts.length+' saved link'+(d.drafts.length===1?'':'s')+'.');
  }catch(e){if(same(s,n)){loaded=false;output.replaceChildren();notify(e.message);}}finally{if(same(s,n))refresh.disabled=add.disabled=false;}
 }
 function field(label,tag='input'){const l=node('label',label),x=node(tag);l.append(x);return [l,x];}
 async function open(mode,id=null,expected=null){const ctx=start();if(!ctx)return;const {s,n}=ctx;close();if(mode!=='create'&&!validId(id))return;const d=node('dialog','','panel');dialog=d;d.setAttribute('aria-label',mode==='source'?'Open private direct source':mode==='remove'?'Remove saved direct source?':mode==='edit'?'Edit direct video source':'Save direct video source');d.style.setProperty('position','fixed','important');d.style.setProperty('inset','0','important');for(const [k,v] of Object.entries({width:'100vw',height:'100dvh','max-width':'none','max-height':'none',margin:'0','border-radius':'0','box-sizing':'border-box','overflow-y':'auto'}))d.style.setProperty(k,v,'important');
  const body=node('section'),heading=node('h2',d.getAttribute('aria-label')),message=node('p',''),footer=node('div','','actions');message.setAttribute('role','status');body.append(heading,message);const cancel=button('Cancel',()=>{if(!busy)close();}),save=button(mode==='remove'?'Remove private link':'Save link',()=>void commit());footer.append(cancel,save);d.append(body,footer);document.body.append(d);let busy=false,pending=null,record=null,inputs=[],url,display,details,rights;
  const still=()=>same(s,n)&&dialog===d&&d.open;
  d.addEventListener('cancel',e=>{e.preventDefault();if(!busy)close();});d.showModal();cancel.focus();save.disabled=true;
  if(mode!=='create'){message.textContent='Checking the current saved link…';try{const r=await call({action:'read',id},s,n);if(!still())return;if(!good(r.draft)||r.draft.id!==id||(expected!==null&&r.draft.revision!==expected)||!canonical(r.draft.provider,r.draft.providerId)||typeof r.draft.description!=='string')throw Error('Could not verify the link.');record=r.draft;}catch(e){if(still())message.textContent=e.message;return;}}
  if(mode==='source'){
   save.remove();message.textContent='External host: '+new URL(record.providerId).hostname+'. Opening the source sends your browser to that host. It may play, download or reject the file; Stream Bandit does not bypass permissions.';
   const link=node('a','Open source in new tab','action');link.href=canonical(record.provider,record.providerId).url;link.target='_blank';link.rel='noopener noreferrer';link.referrerPolicy='no-referrer';link.onclick=e=>{if(!still())e.preventDefault();};
   const verify=button('Verify and prepare source link',async()=>{if(!still()||busy)return;busy=true;verify.disabled=true;try{const fresh=await call({action:'read',id},s,n);if(!still())return;if(!good(fresh.draft)||fresh.draft.id!==record.id||fresh.draft.revision!==record.revision||fresh.draft.providerId!==record.providerId||fresh.draft.provider!==record.provider)throw Error('This source changed. Close and refresh.');footer.append(link);verify.remove();}catch(e){if(still()){message.textContent=e.message;link.remove();verify.disabled=false;}}finally{busy=false;}});
   footer.append(verify);return;
  }
  if(mode==='remove'){message.textContent='Remove “'+record.title+'” from your private Stream Bandit links? This cannot restore the same entry. It will not delete the original source or any Mux upload.';save.disabled=false;}
  else{const [u,x]=field('Direct HTTPS media URL');url=x;url.type='url';url.maxLength=500;url.required=true;const [t,y]=field('Title');display=y;display.maxLength=120;display.required=true;const [b,z]=field('Description','textarea');details=z;details.maxLength=2000;const l=node('label','I have the right to save and use this link in Stream Bandit.');rights=node('input');rights.type='checkbox';l.prepend(rights);inputs=[url,display,details,rights];body.append(u,t,b,l,node('p','Use an ordinary HTTPS .mp4, .webm or .m3u8 URL without query strings, credentials, fragments, unusual ports or encoded paths. No source is contacted when you save.'));if(record){url.value=canonical(record.provider,record.providerId).url;display.value=record.title;details.value=record.description;}message.textContent='';save.disabled=false;url.focus();}
  async function commit(){if(!still()||busy||save.disabled)return;if(!pending){if(mode==='remove')pending={action:'remove',id,expectedRevision:record.revision,requestId:crypto.randomUUID(),confirm:true};else{
    const parsed=parseLink(url.value.trim());if(!parsed){message.textContent='Use a canonical HTTPS .mp4, .webm or .m3u8 file or stream address without private tokens.';url.focus();return;}const t=display.value.trim();if(!t||t.length>120||!rights.checked){message.textContent='Enter a title and confirm you have the right to use the link.';return;}
    pending={action:mode,id:record?.id??crypto.randomUUID(),expectedRevision:record?.revision??0,requestId:crypto.randomUUID(),provider:parsed.provider,providerId:parsed.id,title:t,description:details.value,rights:true,confirm:true};
   }}
   busy=true;save.disabled=cancel.disabled=true;inputs.forEach(x=>x.disabled=true);message.textContent=mode==='remove'?'Removing this exact private entry…':'Saving your link…';
   try{const r=await call(pending,s,n);if(!still())return;
    if(r.duplicate===true&&good(r.existing)&&r.changed===false){message.textContent='This source already has a private draft: '+r.existing.title+'. No duplicate was created.';save.hidden=true;const edit=button('Open existing link',()=>void open('edit',r.existing.id));footer.append(edit);busy=false;cancel.disabled=false;return;}
    if(mode==='remove'?r.removed!==true||r.id!==id||r.revision!==pending.expectedRevision+1:!good(r.draft)||r.draft.id!==pending.id||r.draft.revision!==pending.expectedRevision+1||r.draft.providerId!==pending.providerId)throw Error('Could not confirm the change.');
    close();await load();if(current?.token===s.token&&current?.until===s.until)notify(mode==='remove'?'Private link removed. Original source unchanged.':'Link saved; playback not checked.');
   }catch(e){if(still()){busy=false;save.disabled=cancel.disabled=false;save.textContent='Retry exact '+(mode==='remove'?'removal':'save');message.textContent=e.message+' Retry the same request, or cancel and check saved links.';}}
  }
 }
 new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['hidden']});setInterval(sync,400);sync();window.addEventListener('pagehide',clear);window.addEventListener('pageshow',e=>{if(e.persisted)clear();});window.addEventListener('storage',clear);document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});
}
import {createHash} from 'node:crypto';

const route='/v11/connected/stream-bandit-media-library-v11.0.001-build-018-test.html';
export const directDraftScript=';(()=>{const blocked=new Set('+JSON.stringify([...blocked])+');const parseDirectDraftLink='+parseDirectDraftLink.toString()+',canonicalDirectDraft='+canonicalDirectDraft.toString()+';('+directDraftClient.toString()+')(parseDirectDraftLink,canonicalDirectDraft);})();';
const scriptHash="'sha256-"+createHash('sha256').update(directDraftScript).digest('base64')+"'";
export function mountDirectDraft739(worker,{handler=makeDirectDraftHandler()}={}){return{async fetch(req,env,ctx){const u=new URL(req.url);if(u.pathname===directDraftPath)return env?.V11_PLAYLIST_DB?handler(req):jsonResponse(404,{ok:false});const r=await worker.fetch(req,env,ctx);if(req.method!=='GET'||u.origin!==origin||u.pathname!==route||u.searchParams.has('mode')||r.status!==200||!env?.V11_PLAYLIST_DB||Date.now()>=cutoff||!r.headers.get('content-type')?.includes('text/html'))return r;const h=new Headers(r.headers),html=await r.text(),csp=h.get('content-security-policy')??'';if(html.split('</body>').length!==2||!html.includes('id="v11-browse-config"')||!html.includes('data-scope="media-library"')||!html.includes('id="content"')||!csp.includes("connect-src 'self'")||csp.split('; style-src').length!==2)return new Response(html,r);h.set('content-security-policy',csp.replace('; style-src',' '+scriptHash+'; style-src'));h.delete('content-length');h.delete('etag');return new Response(html.replace('</body>',()=>'<script>'+directDraftScript+'</script></body>'),{status:r.status,headers:h});}};}
