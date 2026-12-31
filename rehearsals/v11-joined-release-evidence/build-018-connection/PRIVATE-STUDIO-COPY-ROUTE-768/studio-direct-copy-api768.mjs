// LOCAL ONLY. Exact private owner-token V3 saved-copy UI adapter. Existing V1/V2 API unchanged.
import {parseGroupRequest,GroupError,groupFailure,jsonResponse,isUuid} from './group-membership018.mjs';
import {actorFor} from './private-accessibility018.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',projectUrl='https://xzxqfrvqdgkzwujbkdbk.supabase.co',publishableKey='sb_publishable_1wHhSq2xo0XBwsKXO_64HQ_xyVY9xRN',cutoff=Date.UTC(2027,0,24);
export const studioDirectCopyPath768='/v11/api/private-studio-direct-copy';
export function studioDirectCopyContract768(){
 const exact=(x,k)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===k.length&&k.every(y=>Object.hasOwn(x,y));
 const rev=x=>Number.isSafeInteger(x)&&x>=1&&x<=9007199254740990,fp=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x),date=x=>typeof x==='string'&&x.length<=50&&Number.isFinite(Date.parse(x)),text=(x,n)=>typeof x==='string'&&x.length>=1&&x.length<=n&&!/[\x00-\x1f\x7f]/.test(x),count=(x,max)=>Number.isSafeInteger(x)&&x>=0&&x<=max;
 const scope=x=>isUuid(x.siteId)&&rev(x.siteRevision),copy=x=>isUuid(x.candidateId)&&rev(x.copyRevision)&&x.copyRevision<=x.siteRevision;
 const flags=x=>x?.publishEnabled===false&&x.playbackEnabled===false;
 const states=['matches-current-private-draft','historical','review-required'],rights=['private-link-confirmed','private-link-only','not-recorded','not-eligible','current-declaration','withdrawn','source-changed','not-verified'],intents=['private','public','unrecorded','unspecified'];
 const item=(r,v)=>exact(r,['id','revision','version','createdAt'])&&isUuid(r.id)&&rev(r.revision)&&r.revision<=v.siteRevision&&[1,2,3].includes(r.version)&&date(r.createdAt);
 const exactItem=(r,v)=>item(r,v)&&r.id===v.candidateId&&r.revision===v.copyRevision;
 const status=(x,k)=>k==='video'?exact(x,['eligibility','rights','intent'])&&['unavailable','withdrawn','private-eligible-reference','legacy-reference-only'].includes(x.eligibility)&&['not-verified','not-recorded','withdrawn','current-declaration','source-changed'].includes(x.rights)&&intents.includes(x.intent):exact(x,['state'])&&['unavailable','withdrawn','review-required','reference-recorded'].includes(x.state);
 function labels(x,current=false){
  if(!Array.isArray(x)||x.length>120||new Set(x.map(z=>z?.pageId+'|'+z?.blockId)).size!==x.length)return false;
  let total=0;
  return x.every(p=>exact(p,['pageId','blockId','groupName','kind','source','entries'])&&isUuid(p.pageId)&&isUuid(p.blockId)&&text(p.groupName,400)&&['playlist','channel','collection','existing-channel','existing-collection','video','private-playlist','private-video'].includes(p.kind)&&['native','mixed','direct'].includes(p.source)&&Array.isArray(p.entries)&&p.entries.length<=200&&p.entries.every((e,i)=>{total++;return total<=1000&&exact(e,['position','kind','title','audienceIntent','rightsAtCapture',...(current?['currentStatus']:[])])&&e.position===i&&['direct','external','video'].includes(e.kind)&&text(e.title,480)&&intents.includes(e.audienceIntent)&&rights.includes(e.rightsAtCapture)&&(!current||status(e.currentStatus,e.kind));}));
 }
 function request(v){
  if(!v||!scope(v))return false;
  const b=['action','siteId','siteRevision'];
  if(['list','review'].includes(v.action))return exact(v,b);
  if(['detail','export'].includes(v.action))return exact(v,[...b,'candidateId','copyRevision'])&&copy(v);
  if(v.action==='capture')return exact(v,[...b,'reviewStamp','candidateId','confirmed'])&&fp(v.reviewStamp)&&isUuid(v.candidateId)&&v.confirmed===true;
  if(v.action==='discard')return exact(v,[...b,'candidateId','copyRevision','requestId','confirmed'])&&copy(v)&&isUuid(v.requestId)&&v.confirmed===true;
  return false;
 }
 function rpc(v){
  if(!request(v))return null;
  const b={p_site:v.siteId,p_site_revision:v.siteRevision};
  if(v.action==='list')return {name:'sb_v11_private_studio_copies766',body:b};
  if(v.action==='review')return {name:'sb_v11_private_studio_copy_review767',body:b};
  if(['detail','export'].includes(v.action))return {name:'sb_v11_private_studio_copy766',body:{...b,p_candidate:v.candidateId,p_copy_revision:v.copyRevision,p_view:v.action}};
  if(v.action==='capture')return {name:'sb_v11_private_studio_copy_capture767',body:{...b,p_review_stamp:v.reviewStamp,p_candidate:v.candidateId,p_confirm:true}};
  return {name:'sb_v11_private_studio_copy_discard767',body:{...b,p_candidate:v.candidateId,p_copy_revision:v.copyRevision,p_request:v.requestId,p_confirm:true}};
 }
 function result(d,v){
  if(!d||d.ok!==true||!flags(d)||d.siteId!==v.siteId)return false;
  const common=['ok','siteId','siteRevision','publishEnabled','playbackEnabled'];
  if(v.action==='list')return exact(d,['ok','siteId','revision','candidates','publishEnabled','playbackEnabled'])&&d.revision===v.siteRevision&&Array.isArray(d.candidates)&&d.candidates.length<=5&&d.candidates.every(x=>item(x,v))&&new Set(d.candidates.map(x=>x.id)).size===d.candidates.length;
  if(d.siteRevision!==v.siteRevision)return false;
  if(v.action==='review')return exact(d,[...common,'version','reviewStamp','placements','entryCount','savedCopyCount','remainingSlots','existingCopy','saveEnabled'])&&d.version===3&&fp(d.reviewStamp)&&labels(d.placements)&&count(d.entryCount,1000)&&d.entryCount>0&&d.entryCount===d.placements.reduce((n,p)=>n+p.entries.length,0)&&count(d.savedCopyCount,5)&&d.remainingSlots===5-d.savedCopyCount&&(d.existingCopy===null||item(d.existingCopy,v)&&d.existingCopy.version===3&&d.existingCopy.revision===v.siteRevision&&d.savedCopyCount>0)&&d.saveEnabled===(d.remainingSlots>0&&d.existingCopy===null);
  if(v.action==='capture')return exact(d,[...common,'candidate','changed','savedCopyCount'])&&item(d.candidate,v)&&d.candidate.id===v.candidateId&&d.candidate.version===3&&d.candidate.revision===v.siteRevision&&typeof d.changed==='boolean'&&count(d.savedCopyCount,5)&&d.savedCopyCount>0;
  if(v.action==='discard')return exact(d,[...common,'candidateId','copyRevision','discarded','changed','savedCopyCount'])&&d.candidateId===v.candidateId&&d.copyRevision===v.copyRevision&&d.discarded===true&&typeof d.changed==='boolean'&&count(d.savedCopyCount,5);
  if(!exactItem(d.candidate,v))return false;
  const base=[...common,'candidate','legacyReaderRequired'];
  if(d.legacyReaderRequired===true)return exact(d,base)&&[1,2].includes(d.candidate.version);
  if(d.legacyReaderRequired!==false||d.candidate.version!==3)return false;
  if(v.action==='export'){const x=d.export;return exact(d,[...base,'export'])&&exact(x,['format','copyRevision','currentState','createdAt','audience','publication','playbackEnabled','placements'])&&x.format==='stream-bandit-private-copy-metadata-v3'&&x.copyRevision===v.copyRevision&&states.includes(x.currentState)&&date(x.createdAt)&&Date.parse(x.createdAt)===Date.parse(d.candidate.createdAt)&&x.audience==='owner-only'&&x.publication==='held'&&x.playbackEnabled===false&&labels(x.placements);}
  const x=d.copy;return exact(d,[...base,'copy'])&&exact(x,['ok','id','siteId','revision','siteRevision','version','createdAt','state','audience','publishEnabled','playbackEnabled','placements'])&&x.ok===true&&x.id===v.candidateId&&x.siteId===v.siteId&&x.revision===v.copyRevision&&x.siteRevision===v.siteRevision&&x.version===3&&date(x.createdAt)&&Date.parse(x.createdAt)===Date.parse(d.candidate.createdAt)&&states.includes(x.state)&&x.audience==='owner-only'&&flags(x)&&labels(x.placements,true);
 }
 return {request,rpc,result};
}
async function bounded(r){
 if(r.headers.get('content-type')?.split(';')[0]!=='application/json'||!r.body)throw new GroupError(503);
 const reader=r.body.getReader(),dec=new TextDecoder('utf-8',{fatal:true});let n=0,s='';try{for(;;){const p=await reader.read();if(p.done)break;n+=p.value.byteLength;if(n>700000)throw Error('too large');s+=dec.decode(p.value,{stream:true});}s+=dec.decode();return JSON.parse(s);}catch{await reader.cancel().catch(()=>{});throw new GroupError(503);}finally{reader.releaseLock();}
}
export function makeStudioDirectCopyHandler768({fetcher=fetch,verifyActor=actorFor,isVisitor=r=>!!r.headers.get('oai-authenticated-user-id')?.trim(),now=Date.now}={}){
 const c=studioDirectCopyContract768(),opts={projectUrl,publishableKey,fetcher};
 return async req=>{try{
  const {auth,value:v}=await parseGroupRequest(req,{origin,path:studioDirectCopyPath768,isVisitor,maxBytes:2048});if(now()>=cutoff)throw new GroupError(403);
  const scoped=c.rpc(v);if(!scoped)throw new GroupError(400);
  const a=await verifyActor(auth,opts);if(!isUuid(a))throw new GroupError(403);
  const r=await fetcher(projectUrl+'/rest/v1/rpc/'+scoped.name,{method:'POST',headers:{authorization:auth,apikey:publishableKey,accept:'application/json','content-type':'application/json'},body:JSON.stringify(scoped.body),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(20000)});
  if(!r.ok)throw new GroupError([400,401,403,409,429].includes(r.status)?r.status:503);
  const d=await bounded(r);if(!c.result(d,v))throw new GroupError(503);
  if(await verifyActor(auth,opts)!==a||now()>=cutoff)throw new GroupError(403);
  return jsonResponse(200,d);
 }catch(e){return groupFailure(e);}};
}
export function mountStudioDirectCopy768(inner,{handler=makeStudioDirectCopyHandler768()}={}){return{async fetch(req,env,ctx){if(new URL(req.url).pathname!==studioDirectCopyPath768)return inner.fetch(req,env,ctx);return env?.V11_PLAYLIST_DB?handler(req):jsonResponse(404,{ok:false});}};}
