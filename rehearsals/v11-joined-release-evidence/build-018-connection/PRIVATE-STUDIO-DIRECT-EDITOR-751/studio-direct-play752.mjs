// Local-only direct-inclusive Studio binding and metadata-only queue. No media load or public route.
import {parseGroupRequest,GroupError,groupFailure,jsonResponse,isUuid} from './group-membership018.mjs';
import {actorFor} from './private-accessibility018.mjs';
import {directMixedQueueContract748} from './private-direct-mixed-queue748.mjs';
import {canonicalDirectDraft} from './private-direct-draft739.mjs';
import {privateProviderFrame} from './private-external-playback714.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',projectUrl='https://xzxqfrvqdgkzwujbkdbk.supabase.co',publishableKey='sb_publishable_1wHhSq2xo0XBwsKXO_64HQ_xyVY9xRN',cutoff=Date.UTC(2027,0,24);
export const studioDirectPlayPath752='/v11/api/private-studio-direct-play';
export function studioDirectPlayContract752(){
 const exact=(x,k)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join(',')===k;
 const id=x=>typeof x==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(x),fp=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x),rev=x=>Number.isSafeInteger(x)&&x>=1&&x<=9007199254740990;
 function studio(s){return exact(s,'bindingRevision,blockId,pageId,siteId,siteRevision,siteStamp')&&id(s.siteId)&&id(s.pageId)&&id(s.blockId)&&rev(s.siteRevision)&&fp(s.siteStamp)&&rev(s.bindingRevision);}
 function request(x,q){if(!studio(x?.studio))return false;const {studio:s,...v}=x;return q.request(v);}
 function result(x,v,q){if(!exact(x,'bindingRevision,blockId,ok,pageId,queue,siteId,siteRevision,siteStamp')||x.ok!==true||Object.keys(v.studio).some(k=>x[k]!==v.studio[k]))return false;const {studio:s,...cmd}=v;return q.result(x.queue,cmd);}
 return {request,result};
}
async function bounded(r){
 if(r.headers.get('content-type')?.split(';')[0]!=='application/json'||!r.body)throw new GroupError(503);
 const reader=r.body.getReader(),dec=new TextDecoder('utf-8',{fatal:true});let n=0,body='';try{for(;;){const p=await reader.read();if(p.done)break;n+=p.value.byteLength;if(n>262144)throw Error('Too large');body+=dec.decode(p.value,{stream:true});}body+=dec.decode();return JSON.parse(body);}catch{await reader.cancel().catch(()=>{});throw new GroupError(503);}finally{reader.releaseLock();}
}
export function makeStudioDirectPlayHandler752({fetcher=fetch,verifyActor=actorFor,isVisitor=r=>!!r.headers.get('oai-authenticated-user-id')?.trim(),now=Date.now}={}){
 const c=studioDirectPlayContract752(),q=directMixedQueueContract748(),opts={projectUrl,publishableKey,fetcher};
 return async req=>{try{
  const {auth,value:v}=await parseGroupRequest(req,{origin,path:studioDirectPlayPath752,isVisitor,maxBytes:4096});if(now()>=cutoff)throw new GroupError(403);if(!c.request(v,q))throw new GroupError(400);
  const a=await verifyActor(auth,opts);if(!isUuid(a))throw new GroupError(403);const s=v.studio;
  const body={p_action:v.action,p_site:s.siteId,p_page:s.pageId,p_block:s.blockId,p_site_revision:s.siteRevision,p_site_stamp:s.siteStamp,p_binding_revision:s.bindingRevision,p_kind:v.kind,p_group:v.groupId,p_group_scope:v.scope,p_group_revision:v.revision,p_index:v.index??null,p_ref:v.ref??null,p_confirm:true};
  const r=await fetcher(projectUrl+'/rest/v1/rpc/sb_v11_private_studio_direct_play',{method:'POST',headers:{authorization:auth,apikey:publishableKey,accept:'application/json','content-type':'application/json'},body:JSON.stringify(body),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000)});
  if(!r.ok)throw new GroupError([400,401,403,409].includes(r.status)?r.status:503);const d=await bounded(r);if(!c.result(d,v,q))throw new GroupError(503);
  if(v.action==='load'&&!(d.queue.entry.kind==='direct'?canonicalDirectDraft(d.queue.entry.provider,d.queue.providerId):privateProviderFrame(d.queue.entry.provider,d.queue.providerId)))throw new GroupError(503);
  if(await verifyActor(auth,opts)!==a||now()>=cutoff)throw new GroupError(403);return jsonResponse(200,d.queue);
 }catch(e){return groupFailure(e);}};
}
