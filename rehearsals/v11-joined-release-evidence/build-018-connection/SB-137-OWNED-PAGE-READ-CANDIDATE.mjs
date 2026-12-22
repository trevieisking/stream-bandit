// Unmounted candidate: reuse the exact existing V7-backed V11 owned-page RPC.
// Page records are not a website-membership directory. Never infer membership or write authority here.
const uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const statuses=new Set(['draft','published','hidden','unknown']);
const path='/v11/api/creator-owned-page-read';
const reply=(status,body)=>Response.json(body,{status,headers:{'cache-control':'private, no-store','x-content-type-options':'nosniff','x-robots-tag':'noindex, nofollow'}});
export function makeOwnedPageRead({origin,project,publishableKey,fetcher=fetch,isPreviewVisitor}){
 return async request=>{
  const url=new URL(request.url);
  if(url.origin!==origin||url.pathname!==path||url.search||!isPreviewVisitor(request))return reply(401,{ok:false});
  if(request.method!=='POST')return reply(405,{ok:false});
  if(request.headers.get('origin')!==origin)return reply(403,{ok:false});
  const authorization=request.headers.get('authorization')||'';
  if(authorization.length>8192||!/^Bearer [\w-]+\.[\w-]+\.[\w-]+$/.test(authorization))return reply(401,{ok:false});
  try{
   const headers={apikey:publishableKey,authorization,accept:'application/json'};
   const checked=await fetcher(project+'/auth/v1/user',{headers,method:'GET',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(5000)});
   if(!checked.ok)return reply(checked.status===401||checked.status===403?401:503,{ok:false});
   const user=await checked.json();if(!uuid.test(user?.id??'')||user.is_anonymous!==false)return reply(401,{ok:false});
   const r=await fetcher(project+'/rest/v1/rpc/sb_v11_list_owned_pages',{headers:{...headers,'content-type':'application/json'},body:'{}',method:'POST',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(9000)});
   if(!r.ok)return reply(r.status===401||r.status===403?403:503,{ok:false});
   const data=await r.json();
   if(!data||Object.keys(data).join(',')!=='pages'||!Array.isArray(data.pages)||data.pages.length>120)return reply(503,{ok:false});
   const seen=new Set();
   for(const p of data.pages){if(!p||Object.keys(p).sort().join(',')!=='id,status,title'||!uuid.test(p.id??'')||seen.has(p.id)||typeof p.title!=='string'||!p.title.trim()||Array.from(p.title).length>160||!statuses.has(p.status))return reply(503,{ok:false});seen.add(p.id);}
   return reply(200,{ok:true,pages:data.pages});
  }catch{return reply(503,{ok:false});}
 };
}
