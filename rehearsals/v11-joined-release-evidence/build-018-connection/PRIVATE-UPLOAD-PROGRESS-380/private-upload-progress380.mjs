// LOCAL HELD. No mount until exact isolated source-version storage is approved and installed.
import {parseGroupRequest,GroupError,groupFailure,jsonResponse,isUuid} from '../.sites-checkout/dist/server/group-membership018.mjs';
import {actorFor} from '../.sites-checkout/dist/server/private-accessibility018.mjs';
export const privateUploadProgressPath='/v11/api/private-upload-progress';
const keys=x=>Object.keys(x).sort().join(','),source=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x),rev=x=>Number.isInteger(x)&&x>=0&&x<=2147483646,seconds=x=>typeof x==='number'&&Number.isFinite(x)&&x>=0&&x<=86400;
export function validPrivateProgress(d,id){return d&&keys(d)==='movieId,ok,position,revision,sourceVersion'&&d.ok===true&&d.movieId===id&&source(d.sourceVersion)&&rev(d.revision)&&(d.position===null||d.revision>0&&keys(d.position)==='finished,lastWatchedAt,seconds'&&seconds(d.position.seconds)&&typeof d.position.finished==='boolean'&&typeof d.position.lastWatchedAt==='string'&&Number.isFinite(Date.parse(d.position.lastWatchedAt))&&Date.parse(d.position.lastWatchedAt)<=Date.now()+60000)}
export function makePrivateUploadProgressHandler(opts){return async request=>{
 try{const {auth,value:v}=await parseGroupRequest(request,{...opts,path:privateUploadProgressPath,maxBytes:1024});
 const read=v.action==='read'&&keys(v)==='action,movieId',save=v.action==='save'&&keys(v)==='action,finished,movieId,revision,seconds,sourceVersion'&&source(v.sourceVersion)&&rev(v.revision)&&v.revision<2147483646&&seconds(v.seconds)&&typeof v.finished==='boolean',remove=v.action==='remove'&&keys(v)==='action,confirm,movieId,revision,sourceVersion'&&v.confirm===true&&source(v.sourceVersion)&&rev(v.revision)&&v.revision<2147483646;
 if(!isUuid(v.movieId)||!read&&!save&&!remove)throw new GroupError(400);
 const actor=await actorFor(auth,opts);
 const r=await (opts.fetcher??fetch)(opts.projectUrl+'/rest/v1/rpc/sb_v11_own_private_upload_progress',{method:'POST',headers:{authorization:auth,apikey:opts.publishableKey,accept:'application/json','content-type':'application/json'},body:JSON.stringify({p_action:v.action,p_movie:v.movieId,p_source:read?null:v.sourceVersion,p_revision:read?null:v.revision,p_seconds:save?v.seconds:null,p_finished:save?v.finished:null,p_confirm:remove?true:null}),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(10000)});
 if(!r.ok)throw new GroupError([400,401,403,409,429].includes(r.status)?r.status:503);
 const d=await r.json();if(!validPrivateProgress(d,v.movieId))throw new GroupError(503);
 if(!read&&(d.sourceVersion!==v.sourceVersion||d.revision!==v.revision+1||(save?(d.position?.seconds!==v.seconds||d.position?.finished!==v.finished):d.position!==null)))throw new GroupError(409);
 if(await actorFor(auth,opts)!==actor)throw new GroupError(403);return jsonResponse(200,d);
 }catch(e){return groupFailure(e)}
}}
