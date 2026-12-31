import {createHash} from 'node:crypto';
import {parseGroupRequest,GroupError,groupFailure,jsonResponse,isUuid} from './group-membership018.mjs';
import {actorFor} from './private-accessibility018.mjs';
export const privateEventDraftsPath='/v11/api/private-event-drafts';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',projectUrl='https://xzxqfrvqdgkzwujbkdbk.supabase.co',publishableKey='sb_publishable_1wHhSq2xo0XBwsKXO_64HQ_xyVY9xRN',route='/v11/connected/stream-bandit-my-channel-v11.0.001-build-018-test.html';
const titleOK=v=>typeof v==='string'&&v===v.trim()&&v.length>=1&&v.length<=100&&!/[\x00-\x1f\x7f]/.test(v),descOK=v=>typeof v==='string'&&v.length<=800;
const instant=v=>typeof v==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,6})?(?:Z|\+00:00)$/.test(v)&&Number.isFinite(Date.parse(v));
const fieldsOK=v=>titleOK(v.title)&&descOK(v.description)&&instant(v.start)&&(v.end===null||instant(v.end)&&Date.parse(v.end)>Date.parse(v.start));
export function makePrivateEventDrafts({fetcher=fetch,verifyActor=actorFor,isVisitor=r=>!!r.headers.get('oai-authenticated-user-id')}={}){
 return async req=>{try{
  const {auth,value:v}=await parseGroupRequest(req,{origin,path:privateEventDraftsPath,isVisitor});const keys=Object.keys(v).sort().join(',');
  const read=v.action==='read'&&keys==='action',create=v.action==='create'&&keys==='action,description,end,id,start,title'&&isUuid(v.id)&&fieldsOK(v),edit=v.action==='edit'&&keys==='action,description,end,id,revision,start,title'&&isUuid(v.id)&&isUuid(v.revision)&&fieldsOK(v),del=v.action==='delete'&&keys==='action,confirm,id,revision'&&v.confirm===true&&isUuid(v.id)&&isUuid(v.revision);
  if(!read&&!create&&!edit&&!del)throw new GroupError(400);
  const opts={projectUrl,publishableKey,fetcher},a=await verifyActor(auth,opts);
  const r=await fetcher(projectUrl+'/rest/v1/rpc/sb_v11_own_event_drafts',{method:'POST',headers:{authorization:auth,apikey:publishableKey,accept:'application/json','content-type':'application/json'},body:JSON.stringify({p_action:v.action,p_id:v.id??null,p_revision:v.revision??null,p_title:v.title??null,p_description:v.description??null,p_start:v.start??null,p_end:v.end??null}),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000)});
  if(!r.ok)throw new GroupError([401,403].includes(r.status)?r.status:503);
  const d=await r.json();if(d===null)throw new GroupError(409);
  if(d?.ok!==true||read&&(!Array.isArray(d.events)||d.events.length>50||d.events.some(e=>!isUuid(e.id)||!isUuid(e.revision)||!fieldsOK(e)||Object.keys(e).sort().join(',')!=='description,end,id,revision,start,title')||new Set(d.events.map(e=>e.id)).size!==d.events.length)||!read&&(d.id!==v.id||del&&d.deleted!==true||!del&&!isUuid(d.revision)))throw new GroupError(503);
  if(await verifyActor(auth,opts)!==a)throw new GroupError(403);
  return jsonResponse(200,read?{ok:true,events:d.events}:del?{ok:true,id:d.id,deleted:true}:{ok:true,id:d.id,revision:d.revision});
 }catch(e){return groupFailure(e);}};
}
function client(){
 const panel=document.getElementById('sb-private-event-drafts');if(!panel)return;
 const list=panel.querySelector('[data-events]'),status=panel.querySelector('[role=status]'),load=panel.querySelector('[data-load]'),add=panel.querySelector('[data-add]'),dlg=panel.querySelector('dialog'),body=dlg.querySelector('[data-body]'),footer=dlg.querySelector('[data-footer]');
 const make=(tag,text='')=>{const n=document.createElement(tag);n.textContent=text;return n;};
 const session=()=>{try{const s=JSON.parse(sessionStorage.getItem('sb-v11-build018-tab-session-v1')||'null');return typeof s?.token==='string'&&/^\w[\w-]*\.[\w-]+\.[\w-]+$/.test(s.token)&&s.until>Date.now()?s:null;}catch{return null;}};
 let active=null,epoch=0,ctrl=null,busy=false;
 const same=n=>n===epoch&&active&&session()?.token===active.token&&session()?.until===active.until&&!document.hidden;
 function clear(){epoch++;ctrl?.abort();active=null;busy=false;list.replaceChildren();status.textContent='';load.disabled=false;add.disabled=true;if(dlg.open)dlg.close();body.replaceChildren();footer.replaceChildren();}
 async function call(v,n){const r=await fetch('/v11/api/private-event-drafts',{method:'POST',headers:{authorization:'Bearer '+active.token,'content-type':'application/json'},body:JSON.stringify(v),credentials:'same-origin',cache:'no-store',redirect:'error',signal:AbortSignal.any([ctrl.signal,AbortSignal.timeout(18000)])});if(!same(n)||!r.ok)throw Error('unverified');const d=await r.json();if(!same(n)||d.ok!==true)throw Error('unverified');return d;}
 function button(text,fn){const b=make('button',text);b.type='button';b.className='action';b.onclick=fn;return b;}
 const nice=v=>new Date(v).toLocaleString('en-GB',{timeZone:'UTC',dateStyle:'medium',timeStyle:'short'})+' UTC';
 async function refresh(n){load.disabled=true;add.disabled=true;list.replaceChildren();status.textContent='Loading private event drafts…';try{const d=await call({action:'read'},n);if(!same(n))return;
  if(!d.events.length)list.append(make('p','No private event drafts yet.'));
  for(const e of d.events){const row=make('article'),actions=make('div');row.className='panel';actions.className='actions';row.append(make('h3',e.title),make('p',nice(e.start)+(e.end?' to '+nice(e.end):'')),make('p',e.description),actions);actions.append(button('Edit',()=>open(e,n,false)),button('Delete',()=>open(e,n,true)));list.append(row);}
  status.textContent=d.events.length+' private event draft'+(d.events.length===1?'':'s')+'. No event is live.';add.disabled=d.events.length>=50;
 }catch{if(same(n)){status.textContent='Could not confirm your event drafts. Reload to retry.';}}finally{if(same(n))load.disabled=false;}}
 function open(e,n,remove){if(!same(n)||busy||dlg.open)return;body.replaceChildren();footer.replaceChildren();dlg.querySelector('h2').textContent=remove?'Delete private event draft':e?'Edit private event draft':'Create private event draft';
  const message=make('p');message.setAttribute('role','status');const cancel=button('Cancel',()=>dlg.close()),save=button(remove?'Delete draft':'Save draft',()=>void submit());const form=make('form');let fields={};
  const field=(label,key,type,max,required=false)=>{const l=make('label',label),input=make(type==='textarea'?'textarea':'input');input.id='sb-event-'+key;if(type!=='textarea')input.type=type;input.maxLength=max;input.required=required;l.htmlFor=input.id;form.append(l,input);fields[key]=input;return input;};
  if(remove)body.append(make('p','Delete “'+e.title+'”? This removes only this private schedule draft and cannot be undone.'));
  else{body.append(make('p','Schedule a private draft for My Channel. All times are UTC. This does not broadcast, publish, notify viewers or reserve a provider.'),form);
  field('Event title','title','text',100,true).value=e?.title??'';field('Description','description','textarea',800).value=e?.description??'';field('Start (UTC)','start','datetime-local',16,true).value=e?new Date(e.start).toISOString().slice(0,16):'';field('End (UTC, optional)','end','datetime-local',16).value=e?.end?new Date(e.end).toISOString().slice(0,16):'';form.onsubmit=x=>{x.preventDefault();void submit();};}
  body.append(message);footer.append(cancel,save);dlg.showModal();const id=e?.id??crypto.randomUUID();
  async function submit(){if(!same(n)||!dlg.open||busy||!remove&&!form.reportValidity())return;let v;if(remove)v={action:'delete',id,revision:e.revision,confirm:true};else{const start=fields.start.value,end=fields.end.value;if(end&&end<=start){message.textContent='End must be after start.';return;}v={action:e?'edit':'create',id,title:fields.title.value.trim(),description:fields.description.value,start:start+':00Z',end:end?end+':00Z':null,...(e?{revision:e.revision}:{})};}
  busy=true;save.disabled=cancel.disabled=true;message.textContent='Saving…';try{await call(v,n);if(same(n)){dlg.close();await refresh(n);}}catch{if(same(n))message.textContent='Change not confirmed. Close and reload before retrying.';}finally{if(same(n)){busy=false;save.disabled=cancel.disabled=false;}}}
 }
 load.onclick=()=>{clear();active=session();if(!active){status.textContent='Sign in through Library to manage your event drafts.';return;}ctrl=new AbortController();void refresh(epoch);};add.onclick=()=>open(null,epoch,false);
 dlg.addEventListener('cancel',e=>{if(busy)e.preventDefault();});dlg.addEventListener('close',()=>{if(!busy){body.replaceChildren();footer.replaceChildren();}});
 window.addEventListener('pagehide',clear);document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});setInterval(()=>{if(active&&!same(epoch))clear();},500);
}
export const eventScript='('+client.toString()+')();',eventHash="'sha256-"+createHash('sha256').update(eventScript).digest('base64')+"'";
const markup='<section id="sb-private-event-drafts" class="sb-content-wiring"><div class="panel"><h2>Private live-event schedule</h2><p>Prepare event times and descriptions for My Channel. Broadcasting and public release remain locked.</p><div class="actions"><button type="button" data-load>Load event drafts</button><button type="button" data-add disabled>+ Create event draft</button></div><p role="status"></p><div data-events></div><dialog aria-labelledby="sb-event-heading" style="position:fixed;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;overflow:auto;background:white;color:#15234d;padding:clamp(1rem,4vw,2rem)"><h2 id="sb-event-heading"></h2><div data-body></div><div class="actions" data-footer></div></dialog></div></section>';
export function mountPrivateEventDrafts(worker,opts={}){const handler=makePrivateEventDrafts(opts);return{async fetch(req,env,ctx){
 const u=new URL(req.url);if(u.pathname===privateEventDraftsPath)return env?.V11_PLAYLIST_DB?handler(req):jsonResponse(404,{ok:false});
 const r=await worker.fetch(req,env,ctx);if(req.method!=='GET'||u.origin!==origin||u.pathname!==route||u.searchParams.has('mode')||r.status!==200||!env?.V11_PLAYLIST_DB||Date.now()>=Date.UTC(2027,0,24)||!r.headers.get('content-type')?.includes('text/html'))return r;
 const html=await r.text(),h=new Headers(r.headers),csp=h.get('content-security-policy')??'',anchor='<aside id="v11-channel-content-wiring"';
 if(!html.includes(anchor)||!csp.includes("script-src "))return new Response(html,r);
 h.set('content-security-policy',csp.replace(/script-src ([^;]+)/,'script-src $1 '+eventHash));h.delete('content-length');h.delete('etag');
 return new Response(html.replace(anchor,markup+anchor).replace('</body>','<script>'+eventScript+'</script></body>'),{status:r.status,headers:h});
}};}
