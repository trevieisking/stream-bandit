import {parseGroupRequest,GroupError,groupFailure,isUuid,revisionOk,jsonResponse} from './group-membership018.mjs';
import {creatorReviewPath,validMetadata} from './creator-review018.mjs';
import {privateReviewRequest} from './private-review018.mjs';
import {actorFor} from './private-accessibility018.mjs';
const project='https://xzxqfrvqdgkzwujbkdbk.supabase.co',origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';
export const privateReviewEdgeName='sb-v11-private-creator-review';
const metadata=m=>Object.fromEntries(['title','genre','rating','kids','description','note'].map(k=>[k,m[k]]));
export function reviewStore({actor,projectUrl,serviceKey,fetcher=fetch}){
 if(projectUrl!==project||!isUuid(actor)||typeof serviceKey!=='string'||serviceKey.length<20||serviceKey.startsWith('sb_publishable_'))throw new GroupError(503);
 const fail=()=>{throw new GroupError(503)},own=a=>{if(a!==actor)throw new GroupError(403);},uid=x=>{if(!isUuid(x))fail();return x};
 const base='SELECT * FROM v11_preview_creator_review WHERE owner_id=?';
 const insert="INSERT OR IGNORE INTO v11_preview_creator_review (owner_id,id,channel_id,video_id,submit_request,metadata,status,archived,revision,review_note) SELECT ?,?,?,?,?,?,'Pending',0,0,'' WHERE (SELECT count(*) FROM v11_preview_creator_review WHERE owner_id=?)<50";
 const update='UPDATE v11_preview_creator_review SET status=?,archived=?,revision=revision+1,review_note=?,last_request=?,last_payload=? WHERE owner_id=? AND id=? AND revision=? AND archived=0';
 const fields='owner_id,id,channel_id,video_id,submit_request,metadata,status,archived,revision,review_note,last_request,last_payload';
 const map=r=>{if(r.owner_id!==actor||!isUuid(r.id)||!isUuid(r.channel_id)||!isUuid(r.video_id)||!isUuid(r.submit_request)||!validMetadata(r.metadata)||!['Pending','Approved','Declined'].includes(r.status)||typeof r.archived!=='boolean'||!revisionOk(r.revision)||typeof r.review_note!=='string'||r.review_note.length>300||(r.last_request===null?r.last_payload!==null:!isUuid(r.last_request)||!Array.isArray(r.last_payload)||r.last_payload.length!==3))fail();return {...r,metadata:JSON.stringify(metadata(r.metadata)),archived:Number(r.archived),last_payload:r.last_payload===null?null:JSON.stringify(r.last_payload)};};
 async function rest(path,method,query,body,scopeStatus=false){
  const r=await fetcher(project+'/rest/v1/'+path+(query?'?'+new URLSearchParams(query):''),{method,headers:{apikey:serviceKey,authorization:'Bearer '+serviceKey,accept:'application/json',...(body?{'content-type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{}),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(9000)});
  if(!r.ok){if(scopeStatus&&[400,401,403,409].includes(r.status))throw new GroupError(r.status);fail();}return r.json();
 }
 const read=async(query,max)=>{const r=await rest('sb_v11_creator_review','GET',{owner_id:'eq.'+actor,select:fields,...query});if(!Array.isArray(r)||r.length>max)fail();return r.map(map)};
 const result=n=>{if(![0,1].includes(n))fail();return {success:true,meta:{changes:n}};};
 async function destinationDraft(a,channel,action,expected,accept){
  own(a);if(!['read','save'].includes(action)||action==='read'&&(expected!==null||accept!==null)||action==='save'&&(!revisionOk(expected)||typeof accept!=='boolean'))fail();
  return rest('rpc/sb_v11_review_destination_draft','POST',null,{p_owner:actor,p_channel:uid(channel),p_action:action,p_expected:expected,p_accept:accept},true);
 }
 async function siteBinding(a,channel,site,action,expected,bind){
  own(a);if(!['list','read','save'].includes(action)||action==='list'&&site!==null||action!=='list'&&!isUuid(site)||action!=='save'&&(expected!==null||bind!==null)||action==='save'&&(!revisionOk(expected)||typeof bind!=='boolean'))fail();
  return rest('rpc/sb_v11_review_site_binding','POST',null,{p_owner:actor,p_channel:uid(channel),p_site:site,p_action:action,p_expected:expected,p_bind:bind},true);
 }
 async function siteReadiness(a,channel,site){own(a);return rest('rpc/sb_v11_review_site_readiness','POST',null,{p_owner:actor,p_channel:uid(channel),p_site:uid(site)},true);}
 async function ownSiteReview(a,command){own(a);if(!['own-site-review-list','own-site-review-submit','own-site-review-withdraw'].includes(command?.action))fail();return rest('rpc/sb_v11_own_site_review','POST',null,{p_owner:actor,p_command:command},true);}
 async function ownSiteDecision(a,command){own(a);if(!['own-site-review-decision-check','own-site-review-approve','own-site-review-decline'].includes(command?.action))fail();return rest('rpc/sb_v11_own_site_review_decision','POST',null,{p_owner:actor,p_command:command},true);}
 async function ownSiteArchive(a,command){own(a);if(!['own-site-review-archive','own-site-review-restore'].includes(command?.action))fail();return rest('rpc/sb_v11_own_site_review_archive','POST',null,{p_owner:actor,p_command:command},true);}
 async function ownSiteRemove(a,command){own(a);if(command?.action!=='own-site-review-remove')fail();return rest('rpc/sb_v11_own_site_review_remove','POST',null,{p_owner:actor,p_command:command},true);}
 async function ownSiteReviewCount(a){own(a);return rest('rpc/sb_v11_own_site_review_pending_count','POST',null,{p_owner:actor},true);}
 return {destinationDraft,siteBinding,siteReadiness,ownSiteReview,ownSiteDecision,ownSiteArchive,ownSiteRemove,ownSiteReviewCount,prepare(q){return {bind(...args){return {
  async first(){if(args.length!==2)fail();own(args[0]);const field=q===base+' AND submit_request=?'?'submit_request':q===base+' AND id=?'?'id':null;if(!field)fail();const rows=await read({[field]:'eq.'+uid(args[1]),limit:'2'},1);return rows[0]??null;},
  async all(){if(q!==base+' ORDER BY id LIMIT 51'||args.length!==1)fail();own(args[0]);return {success:true,results:await read({order:'id.asc',limit:'51'},50)};},
  async run(){
   if(q===insert&&args.length===7){const [a,id,channel,video,req,m,check]=args;own(a);own(check);const data=JSON.parse(m);if(!validMetadata(data))fail();return result(await rest('rpc/sb_v11_submit_creator_review','POST',null,{p_owner:actor,p_id:uid(id),p_channel:uid(channel),p_video:uid(video),p_request:uid(req),p_metadata:data}));}
   if(q===update&&args.length===8){const [status,archived,note,req,payload,a,id,rev]=args;own(a);const arr=JSON.parse(payload);if(!Array.isArray(arr)||arr.length!==3||!['approve','decline','archive'].includes(arr[0])||arr[1]!==rev||arr[2]!==note||!revisionOk(rev)||typeof note!=='string'||note.length>300||archived!==Number(arr[0]==='archive')||!['Pending','Approved','Declined'].includes(status))fail();return result(await rest('rpc/sb_v11_transition_creator_review','POST',null,{p_owner:actor,p_id:uid(id),p_request:uid(req),p_expected:rev,p_action:arr[0],p_note:note}));}
   return fail();
  }
 }}}}};
}
export function makePrivateReviewEdgeHandler({projectUrl,publishableKey,serviceKey,fetcher=fetch}){
 return async request=>{
  try{
   if(projectUrl!==project||!/^sb_publishable_[\w-]+$/.test(publishableKey??''))throw new GroupError(503);
   const u=new URL(request.url);if(!['/functions/v1/'+privateReviewEdgeName,'/'+privateReviewEdgeName].includes(u.pathname)||u.search)throw new GroupError(404);
   if(request.method!=='POST')throw new GroupError(405);if(request.headers.get('origin')!==origin)throw new GroupError(403);
   const auth=request.headers.get('authorization')??'';if(auth.length>8192||!/^Bearer [\w-]+\.[\w-]+\.[\w-]+$/.test(auth))throw new GroupError(401);
   const opts={origin,projectUrl,publishableKey,fetcher};const actor=await actorFor(auth,opts);
   return privateReviewRequest(new Request(origin+creatorReviewPath,request),reviewStore({actor,projectUrl,serviceKey,fetcher}),{...opts,isVisitor:()=>true});
  }catch(e){return groupFailure(e);}
 };
}
export async function privateReviewProxy(request,{origin,projectUrl,publishableKey,fetcher=fetch,isVisitor}){
 try{
  if(projectUrl!==project||!/^sb_publishable_[\w-]+$/.test(publishableKey??''))throw new GroupError(503);
  const {auth,value}=await parseGroupRequest(request,{origin,path:creatorReviewPath,isVisitor});
  const r=await fetcher(project+'/functions/v1/'+privateReviewEdgeName,{method:'POST',headers:{origin,authorization:auth,apikey:publishableKey,'content-type':'application/json'},body:JSON.stringify(value),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(13000)});
  if(!r.ok)return jsonResponse([400,401,403,404,405,409,413,415,429,503].includes(r.status)?r.status:503,{ok:false});const d=await r.json();if(d?.ok!==true)throw new GroupError(503);return jsonResponse(200,d);
 }catch(e){return groupFailure(e);}
}
