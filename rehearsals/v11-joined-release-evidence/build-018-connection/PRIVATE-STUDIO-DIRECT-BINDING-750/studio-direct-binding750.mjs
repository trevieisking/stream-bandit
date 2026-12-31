// Local-only direct-inclusive Studio binding and metadata-only queue. No media load or public route.
import {parseGroupRequest,GroupError,groupFailure,jsonResponse,isUuid} from './group-membership018.mjs';
import {actorFor} from './private-accessibility018.mjs';
import {directMixedQueueContract748} from './private-direct-mixed-queue748.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',projectUrl='https://xzxqfrvqdgkzwujbkdbk.supabase.co',publishableKey='sb_publishable_1wHhSq2xo0XBwsKXO_64HQ_xyVY9xRN',cutoff=Date.UTC(2027,0,24);
export const studioDirectBindingPath750='/v11/api/private-studio-direct-binding',studioDirectQueuePath750='/v11/api/private-studio-direct-queue';
export function studioDirectContract750(){
 const exact=(x,k)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join(',')===k;
 const id=x=>typeof x==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(x),fp=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x),rev=(x,min=1,max=9007199254740990)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
 const kind=x=>['playlist','channel','collection'].includes(x),site=x=>id(x?.siteId)&&id(x.pageId)&&id(x.blockId)&&rev(x.siteRevision);
 const sameSite=(a,b)=>site(a)&&site(b)&&['siteId','pageId','blockId','siteRevision'].every(k=>a[k]===b[k]);
 const base=(v)=>({siteId:v.siteId,pageId:v.pageId,blockId:v.blockId,siteRevision:v.siteRevision});
 const studio=x=>exact(x,'bindingRevision,blockId,pageId,siteId,siteRevision,siteStamp')&&site(x)&&fp(x.siteStamp)&&rev(x.bindingRevision);
 const candidate=x=>x===null||exact(x,'count,directCount,groupId,kind,revision,scope')&&id(x.groupId)&&kind(x.kind)&&rev(x.revision)&&fp(x.scope)&&rev(x.count,1,200)&&rev(x.directCount,1,20)&&x.directCount<=x.count;
 function bindingRequest(v){
  if(!site(v))return false;
  if(v.action==='read')return exact(v,'action,blockId,pageId,siteId,siteRevision');
  if(!fp(v.siteStamp)||!rev(v.expectedRevision,0,9007199254740989)||!id(v.requestId)||v.confirm!==true)return false;
  if(v.action==='bind')return exact(v,'action,blockId,confirm,expectedRevision,groupRevision,groupScope,pageId,requestId,siteId,siteRevision,siteStamp')&&fp(v.groupScope)&&rev(v.groupRevision);
  return v.action==='detach'&&exact(v,'action,blockId,confirm,expectedRevision,pageId,requestId,siteId,siteRevision,siteStamp')&&v.expectedRevision>0;
 }
 function bindingResult(d,v){
  if(d?.ok!==true||!sameSite(d,v)||!fp(d.siteStamp)||!rev(d.bindingRevision,0)||!['not-bound','bound','needs-review'].includes(d.status)||!candidate(d.candidate)||d.status==='bound'&&(d.bindingRevision===0||d.candidate===null)||d.status==='needs-review'&&d.bindingRevision===0)return false;
  if(v.action==='read')return exact(d,'bindingRevision,blockId,candidate,ok,pageId,siteId,siteRevision,siteStamp,status');
  if(!exact(d,'bindingRevision,blockId,candidate,changed,ok,pageId,siteId,siteRevision,siteStamp,status')||typeof d.changed!=='boolean'||d.bindingRevision!==v.expectedRevision+1||d.siteStamp!==v.siteStamp)return false;
  return v.action==='bind'?d.status==='bound'&&d.candidate!==null&&d.candidate.scope===v.groupScope&&d.candidate.revision===v.groupRevision:d.status==='not-bound'&&d.candidate===null;
 }
 function playRequest(v,c){
  if(!studio(v?.studio))return false;const {studio:s,...q}=v;return q.action==='queue'&&c.request(q);
 }
 function playResult(d,v,c){
  if(!exact(d,'bindingRevision,blockId,ok,pageId,queue,siteId,siteRevision,siteStamp')||d.ok!==true||!sameSite(d,v.studio)||d.siteStamp!==v.studio.siteStamp||d.bindingRevision!==v.studio.bindingRevision)return false;
  const {studio:s,...q}=v;return c.result(d.queue,q);
 }
 return {exact,base,studio,sameSite,bindingRequest,bindingResult,playRequest,playResult};
}
async function bounded(r){
 if(r.headers.get('content-type')?.split(';')[0]!=='application/json'||!r.body)throw new GroupError(503);
 const reader=r.body.getReader(),dec=new TextDecoder('utf-8',{fatal:true});let n=0,body='';try{for(;;){const p=await reader.read();if(p.done)break;n+=p.value.byteLength;if(n>262144)throw Error('Too large');body+=dec.decode(p.value,{stream:true});}body+=dec.decode();return JSON.parse(body);}catch{await reader.cancel().catch(()=>{});throw new GroupError(503);}finally{reader.releaseLock();}
}
export function makeStudioDirectBindingHandler750({fetcher=fetch,verifyActor=actorFor,isVisitor=r=>!!r.headers.get('oai-authenticated-user-id')?.trim(),now=Date.now}={}){
 const c=studioDirectContract750(),q=directMixedQueueContract748(),opts={projectUrl,publishableKey,fetcher};
 return async req=>{try{
  const path=new URL(req.url).pathname,play=path===studioDirectQueuePath750;if(!play&&path!==studioDirectBindingPath750)throw new GroupError(404);
  const {auth,value:v}=await parseGroupRequest(req,{origin,path,isVisitor,maxBytes:4096});if(now()>=cutoff)throw new GroupError(403);
  if(play?!c.playRequest(v,q):!c.bindingRequest(v))throw new GroupError(400);
  const a=await verifyActor(auth,opts);if(!isUuid(a))throw new GroupError(403);
  const s=play?v.studio:v,args={p_action:v.action,p_site:s.siteId,p_page:s.pageId,p_block:s.blockId,p_site_revision:s.siteRevision,p_site_stamp:s.siteStamp??null};
  const body=play?{...args,p_expected:s.bindingRevision,p_group_scope:null,p_group_revision:null,p_request:null,p_confirm:true}:{...args,p_expected:v.expectedRevision??null,p_group_scope:v.groupScope??null,p_group_revision:v.groupRevision??null,p_request:v.requestId??null,p_confirm:v.confirm===true};
  const rpc='sb_v11_private_studio_direct_binding',r=await fetcher(projectUrl+'/rest/v1/rpc/'+rpc,{method:'POST',headers:{authorization:auth,apikey:publishableKey,accept:'application/json','content-type':'application/json'},body:JSON.stringify(body),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000)});
  if(!r.ok)throw new GroupError([400,401,403,409].includes(r.status)?r.status:503);
  const d=await bounded(r);
  if(play?!c.playResult(d,v,q):!c.bindingResult(d,v))throw new GroupError(503);
  if(await verifyActor(auth,opts)!==a||now()>=cutoff)throw new GroupError(403);
  // Only after matching exact site/page/block/current binding and actor, return queue contract.
  return jsonResponse(200,play?d.queue:d);
 }catch(e){return groupFailure(e);}};
}
