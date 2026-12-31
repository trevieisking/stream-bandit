// Owner-only read-only readiness projection. Does not capture, approve, grant media access or publish.
import {parseGroupRequest,GroupError,groupFailure,jsonResponse,isUuid} from './group-membership018.mjs';
import {actorFor} from './private-accessibility018.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',projectUrl='https://xzxqfrvqdgkzwujbkdbk.supabase.co',publishableKey='sb_publishable_1wHhSq2xo0XBwsKXO_64HQ_xyVY9xRN',cutoff=Date.UTC(2027,0,24);
export const studioMixedRightsReviewPath='/v11/api/private-studio-mixed-rights-review';
export function studioMixedRightsReviewContract(){
 const exact=(x,k)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join(',')===k;
 const rev=x=>Number.isSafeInteger(x)&&x>=1&&x<=9007199254740990,hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
 function request(x){return exact(x,'reviewStamp,siteId,siteRevision')&&isUuid(x.siteId)&&rev(x.siteRevision)&&(x.reviewStamp===null||hex(x.reviewStamp));}
 function result(d,v){
  if(!request(v)||!exact(d,'ok,placements,publishEnabled,reviewStamp,siteId,siteRevision,state')||d.ok!==true||d.siteId!==v.siteId||d.siteRevision!==v.siteRevision||d.publishEnabled!==false||!Array.isArray(d.placements)||d.placements.length>32)return false;
  if(d.state==='changed'||d.state==='review-limit')return d.reviewStamp===null&&d.placements.length===0&&(d.state!=='changed'||v.reviewStamp!==null);
  if(!hex(d.reviewStamp)||v.reviewStamp!==null&&d.reviewStamp!==v.reviewStamp||!['empty','current','needs-review'].includes(d.state))return false;
  let previous='',total=0,stale=0;for(const p of d.placements){
   if(!exact(p,'bindingRevision,blockId,entries,pageId,state')||!isUuid(p.pageId)||!isUuid(p.blockId)||!rev(p.bindingRevision)||!Array.isArray(p.entries)||p.entries.length>200)return false;
   const key=p.pageId+'|'+p.blockId;if(key<=previous)return false;previous=key;
   if(p.state==='needs-review'){if(p.entries.length)return false;stale++;continue;}
   if(p.state!=='current'||!p.entries.length)return false;total+=p.entries.length;if(total>400)return false;
   for(const [position,e] of p.entries.entries()){
    if(!exact(e,'audience,hold,kind,position,requestedVisibility,rightsState,title')||e.position!==position||typeof e.title!=='string'||e.title.length<1||[...e.title].length>240||/[\x00-\x1f\x7f-\x9f]/.test(e.title))return false;
    if(e.kind==='external'){if(e.audience!=='owner-only'||e.hold!=='private-external-link'||e.requestedVisibility!=='private'||e.rightsState!=='private-link-only')return false;}
    else if(e.kind==='video'){if(!['public','private','unrecorded'].includes(e.requestedVisibility)||!['not-eligible','not-recorded','withdrawn','source-changed','current-declaration'].includes(e.rightsState)||e.audience==='public-intent'&&e.requestedVisibility!=='public'||e.audience==='unrecorded'&&e.requestedVisibility!=='unrecorded'||e.rightsState!=='not-eligible'&&e.audience!=='owner-only'||!((e.audience==='owner-only'&&e.hold==='private-native')||(e.audience==='public-intent'&&e.hold==='separate-public-proof-required')||(e.audience==='unrecorded'&&e.hold==='audience-unrecorded')))return false;}else return false;
   }
  }
  return d.state==='empty'?d.placements.length===0:d.state==='current'?d.placements.length>0&&stale===0:stale>0;
 }
 return {request,result};
}
async function bounded(r){
 if(r.headers.get('content-type')?.split(';')[0]!=='application/json'||!r.body)throw new GroupError(503);
 const reader=r.body.getReader(),dec=new TextDecoder('utf-8',{fatal:true});let n=0,body='';try{for(;;){const p=await reader.read();if(p.done)break;n+=p.value.byteLength;if(n>524288)throw Error('Too large');body+=dec.decode(p.value,{stream:true});}body+=dec.decode();return JSON.parse(body);}catch{await reader.cancel().catch(()=>{});throw new GroupError(503);}finally{reader.releaseLock();}
}
export function makeStudioMixedRightsReviewHandler({fetcher=fetch,verifyActor=actorFor,isVisitor=r=>!!r.headers.get('oai-authenticated-user-id')?.trim(),now=Date.now}={}){
 const c=studioMixedRightsReviewContract(),opts={projectUrl,publishableKey,fetcher};
 return async req=>{try{
  const {auth,value:v}=await parseGroupRequest(req,{origin,path:studioMixedRightsReviewPath,isVisitor,maxBytes:1024});if(now()>=cutoff)throw new GroupError(403);
  if(!c.request(v))throw new GroupError(400);const a=await verifyActor(auth,opts);if(!isUuid(a))throw new GroupError(403);
  const r=await fetcher(projectUrl+'/rest/v1/rpc/sb_v11_private_studio_mixed_rights_review',{method:'POST',headers:{authorization:auth,apikey:publishableKey,accept:'application/json','content-type':'application/json'},body:JSON.stringify({p_site:v.siteId,p_revision:v.siteRevision,p_review_stamp:v.reviewStamp}),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(20000)});
  if(!r.ok)throw new GroupError([400,401,403,409].includes(r.status)?r.status:503);
  const d=await bounded(r);if(!c.result(d,v))throw new GroupError(503);if(await verifyActor(auth,opts)!==a||now()>=cutoff)throw new GroupError(403);
  return jsonResponse(200,d);
 }catch(e){return groupFailure(e);}};
}
export function mountStudioMixedRightsReview725(inner,{handler=makeStudioMixedRightsReviewHandler()}={}){return{async fetch(req,env,ctx){
 if(new URL(req.url).pathname!==studioMixedRightsReviewPath)return inner.fetch(req,env,ctx);
 return env?.V11_PLAYLIST_DB?handler(req):jsonResponse(404,{ok:false});
}};}
