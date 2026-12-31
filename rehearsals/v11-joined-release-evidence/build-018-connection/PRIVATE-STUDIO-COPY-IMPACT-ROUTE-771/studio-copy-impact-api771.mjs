// LOCAL ONLY. Exact owner-token, read-only V3 combined removal impact adapter.
import {parseGroupRequest,GroupError,groupFailure,jsonResponse,isUuid} from './group-membership018.mjs';
import {actorFor} from './private-accessibility018.mjs';
import {validSiteImpactV2} from './dependency-impact-v2018.mjs';
import {validClosureImpactV7} from './closure-impact-v7699.mjs';
import {validGroupImpact} from './group-removal-impact018.mjs';
import {validPlaylistImpact} from './playlist-draft-impact018.mjs';
import {validUploadImpact} from './upload-removal-impact018.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',projectUrl='https://xzxqfrvqdgkzwujbkdbk.supabase.co',publishableKey='sb_publishable_1wHhSq2xo0XBwsKXO_64HQ_xyVY9xRN',cutoff=Date.UTC(2027,0,24);
export const studioCopyImpactPath771='/v11/api/private-studio-copy-impact';
export function studioCopyImpactContract771(){
 const exact=(x,k)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===k.length&&k.every(y=>Object.hasOwn(x,y));
 const num=x=>Number.isSafeInteger(x)&&x>=0,rev=x=>Number.isSafeInteger(x)&&x>=1&&x<=9007199254740990;
 const kinds=['account','site','video','direct','external','playlist','channel','collection'];
 function request(v){
  if(!exact(v,['action','kind','targetId','revision'])||v.action!=='read'||!kinds.includes(v.kind))return false;
  if(v.kind==='account')return v.targetId===null&&v.revision===null;
  if(!isUuid(v.targetId))return false;
  return ['site','playlist','direct','external'].includes(v.kind)?rev(v.revision):v.revision===null;
 }
 const scoped=(d,v)=>d.ok===true&&d.kind===v.kind&&d.targetId===v.targetId&&d.revision===v.revision&&d.removalEnabled===false&&d.publishEnabled===false;
 function result(d,v){
  if(!request(v)||!exact(d,['ok','kind','targetId','revision','v3Impact','combinedImpact','legacyImpactIncluded','removalEnabled','publishEnabled','playbackEnabled'])||!scoped(d,v)||d.playbackEnabled!==false)return false;
  const x=d.v3Impact;if(!exact(x,['ok','kind','targetId','revision','directInclusiveSavedCopies','legacySavedCopies','combinedSavedCopies','removalEnabled','publishEnabled'])||!scoped(x,v)||!num(x.directInclusiveSavedCopies)||x.directInclusiveSavedCopies>500)return false;
  const combinedScope=['account','site'].includes(v.kind);
  if(combinedScope){if(!num(x.legacySavedCopies)||!num(x.combinedSavedCopies)||x.combinedSavedCopies!==x.legacySavedCopies+x.directInclusiveSavedCopies||v.kind==='site'&&x.combinedSavedCopies>5)return false;}
  else if(x.legacySavedCopies!==null||x.combinedSavedCopies!==null)return false;
  if(['direct','external'].includes(v.kind))return d.legacyImpactIncluded===false&&d.combinedImpact===null;
  if(d.legacyImpactIncluded!==true||!d.combinedImpact||!num(d.combinedImpact.savedReleaseCopies)||d.combinedImpact.savedReleaseCopies<x.directInclusiveSavedCopies||combinedScope&&d.combinedImpact.savedReleaseCopies!==x.combinedSavedCopies)return false;
  const c=d.combinedImpact;
  if(v.kind==='account')return validClosureImpactV7(c);
  if(v.kind==='site')return validSiteImpactV2(c,v.targetId,v.revision);
  if(v.kind==='video')return validUploadImpact(c,v.targetId);
  if(v.kind==='playlist')return validPlaylistImpact(c,v.targetId,v.revision);
  return validGroupImpact(c,v.kind,v.targetId);
 }
 return {request,result};
}
async function bounded(r){
 if(r.headers.get('content-type')?.split(';')[0]!=='application/json'||!r.body)throw new GroupError(503);
 const rd=r.body.getReader(),dec=new TextDecoder('utf-8',{fatal:true});let n=0,s='';try{for(;;){const p=await rd.read();if(p.done)break;n+=p.value.byteLength;if(n>32768)throw Error('too large');s+=dec.decode(p.value,{stream:true});}s+=dec.decode();return JSON.parse(s);}catch{await rd.cancel().catch(()=>{});throw new GroupError(503);}finally{rd.releaseLock();}
}
export function makeStudioCopyImpactHandler771({fetcher=fetch,verifyActor=actorFor,isVisitor=r=>!!r.headers.get('oai-authenticated-user-id')?.trim(),now=Date.now}={}){
 const c=studioCopyImpactContract771(),opts={projectUrl,publishableKey,fetcher};
 return async req=>{try{
  const {auth,value:v}=await parseGroupRequest(req,{origin,path:studioCopyImpactPath771,isVisitor,maxBytes:512});if(now()>=cutoff)throw new GroupError(403);if(!c.request(v))throw new GroupError(400);
  const a=await verifyActor(auth,opts);if(!isUuid(a))throw new GroupError(403);
  const r=await fetcher(projectUrl+'/rest/v1/rpc/sb_v11_private_studio_copy_impact766',{method:'POST',headers:{authorization:auth,apikey:publishableKey,accept:'application/json','content-type':'application/json'},body:JSON.stringify({p_kind:v.kind,p_target:v.targetId,p_revision:v.revision}),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(20000)});
  if(!r.ok)throw new GroupError([400,401,403,409,429].includes(r.status)?r.status:503);const d=await bounded(r);if(!c.result(d,v))throw new GroupError(d===null?403:503);
  if(await verifyActor(auth,opts)!==a||now()>=cutoff)throw new GroupError(403);return jsonResponse(200,d);
 }catch(e){return groupFailure(e);}};
}
export function mountStudioCopyImpact771(inner,{handler=makeStudioCopyImpactHandler771()}={}){return{async fetch(req,env,ctx){if(new URL(req.url).pathname!==studioCopyImpactPath771)return inner.fetch(req,env,ctx);return env?.V11_PLAYLIST_DB?handler(req):jsonResponse(404,{ok:false});}};}
