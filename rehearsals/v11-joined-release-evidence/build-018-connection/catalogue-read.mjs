import { createOwnerPreflight } from "../settings-and-access/owner-preflight.mjs";
export const cataloguePath="/v11/api/catalogue-read";
const uuid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const reply=(status,body)=>Response.json(body,{status,headers:{
 "cache-control":"private, no-store","x-content-type-options":"nosniff","referrer-policy":"no-referrer"
}});
export function withCatalogueRead(existing,{origin,projectUrl,publishableKey,enabled=false,fetcher=fetch}={}){
 const authorize=createOwnerPreflight({projectUrl,publishableKey,enabled,fetcher});
 return {async fetch(request,env,ctx){
  const u=new URL(request.url);
  if(u.pathname!==cataloguePath) return existing.fetch(request,env,ctx);
  if(!origin?.startsWith("https://")||u.origin!==origin||u.search) return reply(404,{ok:false});
  if(request.method!=="POST") return reply(405,{ok:false});
  if(request.headers.get("origin")!==origin) return reply(403,{ok:false});
  const check=await authorize(request);
  if(check.status!==200) return reply(check.status,{ok:false});
  try{
   const headers={authorization:request.headers.get("authorization"),apikey:publishableKey,accept:"application/json"};
   const response=await fetcher(projectUrl+"/rest/v1/sb_movies?select=id,title,year&status=eq.published&order=created_at.desc.nullslast,id.asc&limit=25",{
    method:"GET",headers,signal:AbortSignal.timeout(6000),redirect:"error",cache:"no-store"
   });
   if(!response.ok) return reply(503,{ok:false});
   const rows=await response.json();
   if(!Array.isArray(rows)||rows.length>25||rows.some(x=>!uuid.test(x?.id??"")||typeof x.title!=="string"))return reply(503,{ok:false});
   // Recheck owner before disclosing if privileges changed while reading.
   const final=await authorize(request);
   if(final.status!==200)return reply(final.status,{ok:false});
   return reply(200,{ok:true,titles:rows.map(x=>({title:x.title.slice(0,240),year:/^\d{4}$/.test(x.year??"")?x.year:null}))});
  }catch{return reply(503,{ok:false});}
 }};
}
