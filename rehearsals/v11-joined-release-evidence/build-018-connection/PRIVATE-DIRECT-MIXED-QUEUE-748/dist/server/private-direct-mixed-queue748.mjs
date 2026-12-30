import {parseGroupRequest,GroupError,groupFailure,jsonResponse,isUuid} from './group-membership018.mjs';
import {actorFor} from './private-accessibility018.mjs';
import {canonicalDirectDraft} from './private-direct-draft739.mjs';
import {privateProviderFrame} from './private-external-playback714.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',projectUrl='https://xzxqfrvqdgkzwujbkdbk.supabase.co',publishableKey='sb_publishable_1wHhSq2xo0XBwsKXO_64HQ_xyVY9xRN',cutoff=Date.UTC(2027,0,24);
export const directMixedQueuePath748='/v11/api/private-direct-mixed-queue';
// Typed queue contract contains no media URL. Only selected external load yields a provider ID.
export function directMixedQueueContract748(){
 const exact=(x,k)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join(',')===k;
 const id=x=>typeof x==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(x),fp=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x),rev=x=>Number.isSafeInteger(x)&&x>0&&x<=9007199254740990;
 const kind=x=>['playlist','channel','collection'].includes(x),index=x=>Number.isSafeInteger(x)&&x>=0&&x<200,title=(x,n)=>typeof x==='string'&&Array.from(x).length>0&&Array.from(x).length<=n&&!/[\u0000-\u001f\u007f-\u009f]/u.test(x);
 const key=x=>x.kind+':'+x.id,ref=x=>id(x?.id)&&(x.kind==='video'&&exact(x,'id,kind,stamp')&&fp(x.stamp)||['external','direct'].includes(x.kind)&&exact(x,'assignmentRevision,id,kind,sourceRevision')&&rev(x.assignmentRevision)&&rev(x.sourceRevision));
 const project=x=>x.kind==='video'?{kind:'video',id:x.id,stamp:x.stamp}:{kind:x.kind,id:x.id,sourceRevision:x.sourceRevision,assignmentRevision:x.assignmentRevision};
 const equals=(a,b)=>ref(a)&&ref(b)&&a.kind===b.kind&&a.id===b.id&&(a.kind==='video'?a.stamp===b.stamp:a.sourceRevision===b.sourceRevision&&a.assignmentRevision===b.assignmentRevision);
 const entry=x=>exact(x,'id,kind,privateUpload,stamp,title')&&x.kind==='video'&&ref(project(x))&&typeof x.privateUpload==='boolean'&&title(x.title,240)||exact(x,'assignmentRevision,id,kind,provider,sourceRevision,title')&&['external','direct'].includes(x.kind)&&ref(project(x))&&title(x.title,120)&&(x.kind==='external'?['youtube','vimeo'].includes(x.provider):['mp4','webm','hls'].includes(x.provider));
 function request(v){
  return kind(v?.kind)&&id(v.groupId)&&fp(v.scope)&&rev(v.revision)&&v.confirm===true&&(
   v.action==='queue'&&exact(v,'action,confirm,groupId,kind,revision,scope')||
   ['select','load'].includes(v.action)&&exact(v,'action,confirm,groupId,index,kind,ref,revision,scope')&&index(v.index)&&ref(v.ref)&&(v.action==='select'||['external','direct'].includes(v.ref.kind)));
 }
 function result(d,v){
  if(d?.ok!==true||d.orderKind!=='direct-mixed'||d.kind!==v.kind||d.groupId!==v.groupId||d.scope!==v.scope||d.revision!==v.revision)return false;
  if(v.action==='queue')return exact(d,'entries,groupId,kind,ok,orderKind,revision,scope')&&Array.isArray(d.entries)&&d.entries.length>0&&d.entries.length<=200&&d.entries.every(entry)&&new Set(d.entries.map(key)).size===d.entries.length&&d.entries.filter(x=>x.kind==='external').length<=100&&d.entries.filter(x=>x.kind==='direct').length>=1&&d.entries.filter(x=>x.kind==='direct').length<=20&&d.entries.filter(x=>x.kind==='video').length<=(v.kind==='playlist'?50:100);
  if(d.index!==v.index||!entry(d.entry)||!equals(project(d.entry),v.ref))return false;
  if(v.action==='select')return exact(d,'entry,groupId,index,kind,ok,orderKind,revision,scope');
  return exact(d,'entry,groupId,index,kind,ok,orderKind,providerId,revision,scope')&&(d.entry.kind==='direct'?typeof d.providerId==='string'&&d.providerId.length<=500&&/^https:\/\/[a-z0-9.-]+\/[A-Za-z0-9._~/-]+$/.test(d.providerId):d.entry.kind==='external'&&(d.entry.provider==='youtube'?typeof d.providerId==='string'&&/^[A-Za-z0-9_-]{11}$/.test(d.providerId):typeof d.providerId==='string'&&/^[1-9][0-9]{0,14}$/.test(d.providerId)));
 }
 return {request,result,project,equals,key};
}
export function makeDirectMixedQueueHandler748({fetcher=fetch,verifyActor=actorFor,isVisitor=r=>!!r.headers.get('oai-authenticated-user-id')?.trim(),now=Date.now}={}){
 const c=directMixedQueueContract748();return async req=>{try{
  const {auth,value:v}=await parseGroupRequest(req,{origin,path:directMixedQueuePath748,isVisitor,maxBytes:2000});if(now()>=cutoff)throw new GroupError(403);if(!c.request(v))throw new GroupError(400);
  const opts={projectUrl,publishableKey,fetcher},a=await verifyActor(auth,opts);if(!isUuid(a))throw new GroupError(403);
  const r=await fetcher(projectUrl+'/rest/v1/rpc/sb_v11_private_direct_mixed_queue',{method:'POST',headers:{authorization:auth,apikey:publishableKey,accept:'application/json','content-type':'application/json'},body:JSON.stringify({p_action:v.action,p_kind:v.kind,p_group:v.groupId,p_scope:v.scope,p_revision:v.revision,p_index:v.index??null,p_ref:v.ref??null,p_confirm:true}),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000)});
  if(!r.ok)throw new GroupError([400,401,403,409].includes(r.status)?r.status:503);const d=await r.json();if(!c.result(d,v)||v.action==='load'&&!(d.entry.kind==='direct'?canonicalDirectDraft(d.entry.provider,d.providerId):privateProviderFrame(d.entry.provider,d.providerId)))throw new GroupError(503);
  if(await verifyActor(auth,opts)!==a||now()>=cutoff)throw new GroupError(403);return jsonResponse(200,d);
 }catch(e){return groupFailure(e);}};
}
