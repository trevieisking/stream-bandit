// Private owner-only active saved-page mixed placement summary. No source/provider data.
import {parseGroupRequest,GroupError,groupFailure,jsonResponse,isUuid} from './group-membership018.mjs';
import {actorFor} from './private-accessibility018.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',projectUrl='https://xzxqfrvqdgkzwujbkdbk.supabase.co',publishableKey='sb_publishable_1wHhSq2xo0XBwsKXO_64HQ_xyVY9xRN',cutoff=Date.UTC(2027,0,24);
export const studioDirectSummaryPath751='/v11/api/private-studio-direct-summary';
export function studioDirectSummaryContract751(){
 const exact=(x,k)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join(',')===k;
 const rev=x=>Number.isSafeInteger(x)&&x>=1&&x<=9007199254740990;
 function request(x){return exact(x,'siteId,siteRevision')&&isUuid(x.siteId)&&rev(x.siteRevision);}
 function result(d,v){
  if(!exact(d,'bindings,ok,siteId,siteRevision')||d.ok!==true||d.siteId!==v.siteId||d.siteRevision!==v.siteRevision||!Array.isArray(d.bindings)||d.bindings.length>300)return false;
  let prior='';for(const b of d.bindings){if(!exact(b,'bindingRevision,blockId,designCurrent,pageId,placementPresent')||!isUuid(b.pageId)||!isUuid(b.blockId)||!rev(b.bindingRevision)||typeof b.placementPresent!=='boolean'||typeof b.designCurrent!=='boolean'||b.designCurrent&&!b.placementPresent)return false;
   const key=b.pageId+'|'+b.blockId;if(key<=prior)return false;prior=key;
  }return true;
 }
 return {request,result};
}
async function bounded(r){
 if(r.headers.get('content-type')?.split(';')[0]!=='application/json'||!r.body)throw new GroupError(503);
 const reader=r.body.getReader(),dec=new TextDecoder('utf-8',{fatal:true});let n=0,body='';try{for(;;){const p=await reader.read();if(p.done)break;n+=p.value.byteLength;if(n>131072)throw Error('Too large');body+=dec.decode(p.value,{stream:true});}body+=dec.decode();return JSON.parse(body);}catch{await reader.cancel().catch(()=>{});throw new GroupError(503);}finally{reader.releaseLock();}
}
export function makeStudioDirectSummaryHandler751({fetcher=fetch,verifyActor=actorFor,isVisitor=r=>!!r.headers.get('oai-authenticated-user-id')?.trim(),now=Date.now}={}){
 const c=studioDirectSummaryContract751(),opts={projectUrl,publishableKey,fetcher};
 return async req=>{try{
  const {auth,value:v}=await parseGroupRequest(req,{origin,path:studioDirectSummaryPath751,isVisitor,maxBytes:1024});if(now()>=cutoff)throw new GroupError(403);
  if(!c.request(v))throw new GroupError(400);
  const a=await verifyActor(auth,opts);if(!isUuid(a))throw new GroupError(403);
  const r=await fetcher(projectUrl+'/rest/v1/rpc/sb_v11_private_studio_direct_summary',{method:'POST',headers:{authorization:auth,apikey:publishableKey,accept:'application/json','content-type':'application/json'},body:JSON.stringify({p_site:v.siteId,p_site_revision:v.siteRevision}),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000)});
  if(!r.ok)throw new GroupError([400,401,403,409].includes(r.status)?r.status:503);
  const d=await bounded(r);if(!c.result(d,v))throw new GroupError(503);
  if(await verifyActor(auth,opts)!==a||now()>=cutoff)throw new GroupError(403);
  return jsonResponse(200,d);
 }catch(e){return groupFailure(e);}};
}
export function mountStudioDirectSummary751(inner,{handler=makeStudioDirectSummaryHandler751()}={}){return{async fetch(req,env,ctx){
 if(new URL(req.url).pathname!==studioDirectSummaryPath751)return inner.fetch(req,env,ctx);
 return env?.V11_PLAYLIST_DB?handler(req):jsonResponse(404,{ok:false});
}};}
