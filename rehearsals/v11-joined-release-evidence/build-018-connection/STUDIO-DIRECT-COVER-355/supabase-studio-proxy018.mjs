import {readPlacedVideoCover} from './studio-direct-cover355.mjs';
import {parseGroupRequest,GroupError,groupFailure,jsonResponse} from './group-membership018.mjs';
import {studioSitesPath} from './private-studio-sites018.mjs';
const project='https://xzxqfrvqdgkzwujbkdbk.supabase.co';
export async function supabaseStudioProxy(request,{origin,projectUrl,publishableKey,fetcher=fetch,isVisitor}){
 try{
  if(projectUrl!==project||!/^sb_publishable_[\w-]+$/.test(publishableKey??''))throw new GroupError(503);
  const {auth,value}=await parseGroupRequest(request,{origin,path:studioSitesPath,isVisitor,maxBytes:160000});
  if(value.action==='placed-video-cover')return await readPlacedVideoCover(value,async(name,body)=>{
   const r=await fetcher(project+'/functions/v1/'+name,{method:'POST',headers:{origin,authorization:auth,apikey:publishableKey,'content-type':'application/json'},body:JSON.stringify(body),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(13000)});
   if(!r.ok)throw new GroupError([400,401,403,404,409,429].includes(r.status)?r.status:503);
   return r.json();
  });
  const upstream=await fetcher(project+'/functions/v1/sb-v11-studio-account',{method:'POST',headers:{origin,authorization:auth,apikey:publishableKey,'content-type':'application/json'},body:JSON.stringify(value),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(value.action==='playback-check'?42000:13000)});
  if(!upstream.ok){const status=[400,401,403,404,405,409,413,415,423,429,503].includes(upstream.status)?upstream.status:503;return jsonResponse(status,{ok:false});}
  const data=await upstream.json();if(!data||data.ok!==true||Array.isArray(data))throw new GroupError(503);
  return jsonResponse(200,data);
 }catch(e){return groupFailure(e);}
}
