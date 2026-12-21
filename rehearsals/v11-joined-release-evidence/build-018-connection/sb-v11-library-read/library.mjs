import {publicArtwork} from './artwork.mjs';
// Isolated V11 rehearsal. Authorize using the actual caller and existing RLS.
// Never use service-role credentials, write rows, or return media URLs.
const ORIGIN='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';
const UUID=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const BEARER=/^Bearer [\w-]+\.[\w-]+\.[\w-]+$/;
const PAGE=50;
const fields='id,title,description,year,rating,age_rating,runtime_text,genres,tags,thumbnail_url';
const clean=(v,n)=>typeof v==='string'?v.slice(0,n):'';
const common={'cache-control':'private, no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer','vary':'Origin'};
const cors={'access-control-allow-origin':ORIGIN,'access-control-allow-methods':'POST, OPTIONS','access-control-allow-headers':'authorization, apikey, content-type','access-control-max-age':'300'};
const reply=(status,body,allow=true)=>Response.json(body,{status,headers:{...common,...(allow?cors:{})}});
export function makeRead({projectUrl,anonKey,fetcher=fetch}){
 return async request=>{
  if(request.headers.get('origin')!==ORIGIN)return reply(403,{ok:false},false);
  if(request.method==='OPTIONS')return new Response(null,{status:204,headers:{...common,...cors}});
  if(request.method!=='POST')return reply(405,{ok:false});
  const auth=request.headers.get('authorization')??'';
  if(auth.length>8192||!BEARER.test(auth))return reply(401,{ok:false});
  if(!anonKey||projectUrl!=='https://xzxqfrvqdgkzwujbkdbk.supabase.co')return reply(503,{ok:false,stage:'configuration'});
  const u=new URL(request.url), offset=u.searchParams.get('offset')??'0';
  if(!/^(0|[1-9]\d{0,4})$/.test(offset)||Number(offset)%PAGE!==0||[...u.searchParams.keys()].some(k=>k!=='offset')||u.searchParams.getAll('offset').length>1)return reply(400,{ok:false});
  const headers={apikey:anonKey,authorization:auth,accept:'application/json','cache-control':'no-store'};
  let stage='auth';
  const call=(path,options={})=>fetcher(projectUrl+path,{headers,signal:AbortSignal.timeout(5500),redirect:'error',...options});
  async function verify(){
   stage='auth';
   const a=await call('/auth/v1/user');
   if(a.status===401||a.status===403)return 401;
   if(!a.ok)return 503;
   const user=await a.json();
   if(!UUID.test(user?.id??'')||user?.is_anonymous!==false)return 401;
   stage='owner';
   const owner=await call('/rest/v1/rpc/sb_is_owner',{method:'POST',headers:{...headers,'content-type':'application/json'},body:'{}'});
   if(!owner.ok)return 503;
   if(await owner.json()!==true)return 403;
   stage='profile';
   const query=new URLSearchParams({select:'id,account_status',id:'eq.'+user.id,limit:'2'});
   const profile=await call('/rest/v1/sb_profiles?'+query);
   if(!profile.ok)return 503;
   const rows=await profile.json();
   return Array.isArray(rows)&&rows.length===1&&rows[0].id===user.id&&rows[0].account_status==='active'?200:403;
  }
  try{
   const initial=await verify();
   if(initial!==200)return reply(initial,{ok:false,...(initial===503?{stage}:{})});
   stage='catalogue';
   const query=new URLSearchParams({select:fields,status:'eq.published',order:'created_at.desc.nullslast,id.asc',offset,limit:String(PAGE+1)});
   const r=await call('/rest/v1/sb_movies?'+query);
   if(!r.ok)return reply(503,{ok:false,stage});
   const rows=await r.json();
   if(!Array.isArray(rows)||rows.length>PAGE+1||rows.some(x=>!UUID.test(x?.id??'')||typeof x.title!=='string'))return reply(503,{ok:false,stage});
   const final=await verify();
   if(final!==200)return reply(final,{ok:false,...(final===503?{stage}:{})});
   return reply(200,{ok:true,items:rows.slice(0,PAGE).map(x=>({
    id:x.id,title:clean(x.title,240),description:clean(x.description,3000),year:clean(x.year,24),rating:clean(x.age_rating||x.rating,32),runtime:clean(x.runtime_text,64),artwork:publicArtwork(x.thumbnail_url),genres:Array.isArray(x.genres)?x.genres.filter(g=>typeof g==='string').slice(0,12).map(g=>clean(g,80)):[],tags:Array.isArray(x.tags)?x.tags.filter(v=>typeof v==='string').slice(0,40).map(v=>clean(v,100)).filter(Boolean):[]
   })),next:rows.length>PAGE?Number(offset)+PAGE:null});
  }catch{return reply(503,{ok:false,stage});}
 };
}
