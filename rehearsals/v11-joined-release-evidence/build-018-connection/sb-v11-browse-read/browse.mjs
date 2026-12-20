const ORIGIN='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';
const PROJECT='https://xzxqfrvqdgkzwujbkdbk.supabase.co';
const uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const bearer=/^Bearer [\w-]+\.[\w-]+\.[\w-]+$/;
const fields='id,title,description,year,rating,age_rating,runtime_text,genres,director,cast_text,tags';
const cors={'access-control-allow-origin':ORIGIN,'access-control-allow-methods':'POST, OPTIONS','access-control-allow-headers':'authorization, apikey, content-type','access-control-max-age':'300'};
const base={'cache-control':'private, no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer','vary':'Origin'};
const reply=(status,body,allow=true)=>Response.json(body,{status,headers:{...base,...(allow?cors:{})}});
const clean=(v,max)=>typeof v==='string'?v.trim().slice(0,max):'';
const strings=x=>Array.isArray(x)?x.filter(v=>typeof v==='string').slice(0,40).map(v=>clean(v,100)).filter(Boolean):[];
const movie=m=>({id:m.id,title:clean(m.title,240),description:clean(m.description,12000),year:clean(m.year,24),rating:clean(m.age_rating||m.rating,32),runtime:clean(m.runtime_text,64),genres:strings(m.genres),director:clean(m.director,1000),cast:clean(m.cast_text,3000),tags:strings(m.tags)});
export function makeBrowse({projectUrl,anonKey,fetcher=fetch}){
 return async request=>{
  if(request.headers.get('origin')!==ORIGIN)return reply(403,{ok:false},false);
  if(request.method==='OPTIONS')return new Response(null,{status:204,headers:{...base,...cors}});
  if(request.method!=='POST')return reply(405,{ok:false});
  const auth=request.headers.get('authorization')??'';
  if(auth.length>8192||!bearer.test(auth))return reply(401,{ok:false});
  if(!anonKey||projectUrl!==PROJECT)return reply(503,{ok:false});
  const params=new URL(request.url).searchParams,scope=params.get('scope'),id=params.get('id');
  if(!['details','genres','collections','saved'].includes(scope)||[...params.keys()].some(k=>!['scope','id'].includes(k))||params.getAll('scope').length!==1||params.getAll('id').length>1||(scope==='details'?!uuid.test(id??''):id!==null))return reply(400,{ok:false});
  const headers={apikey:anonKey,authorization:auth,accept:'application/json','cache-control':'no-store'};
  const call=(path,options={})=>fetcher(projectUrl+path,{headers,signal:AbortSignal.timeout(5500),redirect:'error',...options});
  const rows=async(table,params,cap)=>{
   const r=await call('/rest/v1/'+table+'?'+new URLSearchParams(params));
   if(!r.ok)throw Error('provider');const data=await r.json();
   if(!Array.isArray(data)||data.length>cap)throw Error('limit');return data;
  };
  async function verify(){
   const a=await call('/auth/v1/user');
   if(a.status===401||a.status===403)return {status:401};
   if(!a.ok)return {status:503};
   const u=await a.json();if(!uuid.test(u?.id??'')||u.is_anonymous!==false)return {status:401};
   const o=await call('/rest/v1/rpc/sb_is_owner',{method:'POST',headers:{...headers,'content-type':'application/json'},body:'{}'});
   if(!o.ok)return {status:503}; if(await o.json()!==true)return {status:403};
   const p=await rows('sb_profiles',{select:'id,account_status',id:'eq.'+u.id,limit:'2'},2);
   return p.length===1&&p[0].id===u.id&&p[0].account_status==='active'?{status:200,uid:u.id}:{status:403};
  }
  const movies=async(filter={})=>{
   const r=await rows('sb_movies',{select:fields,status:'eq.published',order:'created_at.desc.nullslast,id.asc',limit:'201',...filter},201);
   if(r.length>200||r.some(m=>!uuid.test(m?.id??'')||typeof m.title!=='string'))throw Error('limit');
   return r.map(movie);
  };
  const saved=async(uid)=>{
   const tables=['sb_watchlist','sb_favourites','sb_likes'];
   const data=await Promise.all(tables.map(t=>rows(t,{select:'movie_id',user_id:'eq.'+uid,limit:'501'},501)));
   if(data.some(r=>r.length>500||r.some(x=>!uuid.test(x.movie_id??''))))throw Error('limit');
   return Object.fromEntries(['watchlist','favourites','likes'].map((k,i)=>[k,[...new Set(data[i].map(x=>x.movie_id))]]));
  };
  try{
   const first=await verify();if(first.status!==200)return reply(first.status,{ok:false});
   let result;
   if(scope==='details'){
    const [r,s]=await Promise.all([movies({id:'eq.'+id,limit:'2'}),saved(first.uid)]);
    if(r.length!==1)return reply(404,{ok:false});result={movie:r[0],saved:Object.fromEntries(Object.entries(s).map(([k,v])=>[k,v.includes(id)]))};
   }else if(scope==='genres'){
    const [r,m]=await Promise.all([rows('sb_genres',{select:'name,slug,description,sort_order',is_active:'eq.true',order:'sort_order.asc.nullslast,name.asc',limit:'201'},201),movies()]);
    if(r.length>200)throw Error('limit');
    result={genres:r.filter(x=>typeof x.name==='string'&&typeof x.slug==='string').map(x=>({name:clean(x.name,100),slug:clean(x.slug,120),description:clean(x.description,2000)})),movies:m};
   }else if(scope==='collections'){
    const [r,m]=await Promise.all([rows('sb_collections',{select:'id,name,description,created_by',order:'created_at.desc.nullslast,id.asc',limit:'101'},101),movies()]);
    if(r.length>100||r.some(x=>!uuid.test(x.id??'')))throw Error('limit');
    const ids=new Set(m.map(x=>x.id));
    const links=r.length?await rows('sb_collection_movies',{select:'collection_id,movie_id,sort_order',collection_id:'in.('+r.map(x=>x.id).join(',')+')',order:'sort_order.asc.nullslast,movie_id.asc',limit:'1001'},1001):[];
    if(links.length>1000)throw Error('limit');
    result={collections:r.map(x=>({id:x.id,name:clean(x.name,200),description:clean(x.description,3000),own:x.created_by===first.uid,items:links.filter(l=>l.collection_id===x.id&&ids.has(l.movie_id)).map(l=>l.movie_id)})),movies:m};
   }else {
    const [s,m]=await Promise.all([saved(first.uid),movies()]);
    result={saved:Object.fromEntries(Object.entries(s).map(([k,v])=>[k,v.filter(id=>m.some(x=>x.id===id))])),movies:m.filter(x=>Object.values(s).some(v=>v.includes(x.id)))};
   }
   const final=await verify();if(final.status!==200||final.uid!==first.uid)return reply(final.status===200?403:final.status,{ok:false});
   return reply(200,{ok:true,...result});
  }catch{return reply(503,{ok:false});}
 };
}
