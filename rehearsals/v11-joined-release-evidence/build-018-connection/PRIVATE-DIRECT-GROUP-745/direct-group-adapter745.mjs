import {createHash} from 'node:crypto';
import {parseGroupRequest,GroupError,groupFailure,jsonResponse,isUuid,revisionOk} from '../v11-header-work/private-saved-source744/dist/server/group-membership018.mjs';
import {actorFor} from '../v11-header-work/private-saved-source744/dist/server/private-accessibility018.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',projectUrl='https://xzxqfrvqdgkzwujbkdbk.supabase.co',publishableKey='sb_publishable_1wHhSq2xo0XBwsKXO_64HQ_xyVY9xRN',cutoff=Date.UTC(2027,0,24),route='/v11/connected/stream-bandit-media-library-v11.0.001-build-018-test.html';
export const directGroupPath745='/v11/api/private-direct-group-assignment';
const exact=(v,k)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).sort().join(',')===k.split(',').sort().join(',');
const positive=n=>revisionOk(n)&&n>=1&&n<=9007199254740990, nonnegative=n=>n===0||positive(n);
const kind=x=>['playlist','channel','collection'].includes(x),fp=x=>typeof x==='string'&&/^[0-9a-f]{64}$/.test(x);
const ref=x=>exact(x,'kind,id,fingerprint')&&kind(x.kind)&&isUuid(x.id)&&fp(x.fingerprint);
const key=x=>x.kind+':'+x.id;
const unique=x=>new Set(x.map(key)).size===x.length;
const refs=x=>Array.isArray(x)&&x.length<=30&&x.every(ref)&&unique(x);
const choice=x=>exact(x,'kind,id,fingerprint,name')&&kind(x.kind)&&isUuid(x.id)&&fp(x.fingerprint)&&typeof x.name==='string'&&x.name.length>0&&Array.from(x.name).length<=(x.kind==='playlist'?200:80)&&!/[\x00-\x1f\x7f-\x9f]/.test(x.name);
const canonical=x=>[...x].sort((a,b)=>key(a)<key(b)?-1:key(a)>key(b)?1:0);
const equalRefs=(x,y)=>x.length===y.length&&canonical(x).every((a,i)=>{const b=canonical(y)[i];return key(a)===key(b)&&a.fingerprint===b.fingerprint;});
export function validDirectGroupCommand745(v){
 return exact(v,'action,sourceId')&&v.action==='read'&&isUuid(v.sourceId)||exact(v,'action,sourceId,sourceRevision,expectedRevision,refs,requestId,confirm')&&v.action==='save'&&isUuid(v.sourceId)&&positive(v.sourceRevision)&&nonnegative(v.expectedRevision)&&v.expectedRevision<9007199254740990&&refs(v.refs)&&isUuid(v.requestId)&&v.confirm===true;
}
export function validDirectGroupResult745(d,v){
 if(!d||d.ok!==true||d.sourceKind!=='direct'||d.sourceId!==v.sourceId||!positive(d.sourceRevision)||!nonnegative(d.assignmentRevision)||!refs(d.refs))return false;
 if(v.action==='read')return exact(d,'ok,sourceKind,sourceId,sourceRevision,assignmentRevision,assignedSourceRevision,refs,choices')&&(d.assignmentRevision===0?d.assignedSourceRevision===null&&d.refs.length===0:positive(d.assignedSourceRevision)&&d.assignedSourceRevision<=d.sourceRevision)&&Array.isArray(d.choices)&&d.choices.length<=300&&d.choices.every(choice)&&unique(d.choices);
 return exact(d,'ok,sourceKind,sourceId,sourceRevision,assignmentRevision,assignedSourceRevision,refs,changed')&&d.sourceRevision===v.sourceRevision&&d.assignedSourceRevision===v.sourceRevision&&d.assignmentRevision===v.expectedRevision+1&&typeof d.changed==='boolean'&&equalRefs(d.refs,v.refs);
}
export function makeDirectGroupHandler745({fetcher=fetch,verifyActor=actorFor,isVisitor=r=>!!r.headers.get('oai-authenticated-user-id')?.trim(),now=Date.now}={}){
 return async req=>{try{
  const {auth,value:v}=await parseGroupRequest(req,{origin,path:directGroupPath745,isVisitor,maxBytes:12000});if(now()>=cutoff)throw new GroupError(403);if(!validDirectGroupCommand745(v))throw new GroupError(400);
  const opts={projectUrl,publishableKey,fetcher},a=await verifyActor(auth,opts);if(!isUuid(a))throw new GroupError(403);
  const r=await fetcher(projectUrl+'/rest/v1/rpc/sb_v11_private_direct_group_assignment',{method:'POST',headers:{authorization:auth,apikey:publishableKey,accept:'application/json','content-type':'application/json'},body:JSON.stringify({p_action:v.action,p_source:v.sourceId,p_source_revision:v.sourceRevision??null,p_expected:v.expectedRevision??null,p_refs:v.refs??null,p_request:v.requestId??null,p_confirm:v.confirm??false}),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000)});
  if(!r.ok)throw new GroupError([400,401,403,409].includes(r.status)?r.status:503);const d=await r.json();if(!validDirectGroupResult745(d,v))throw new GroupError(503);
  if(await verifyActor(auth,opts)!==a||now()>=cutoff)throw new GroupError(403);return jsonResponse(200,d);
 }catch(e){return groupFailure(e);}};
}
