// V11 private owner rehearsal. Existing user-scoped tables only, no service role.
const ORIGIN='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';
const PROJECT='https://xzxqfrvqdgkzwujbkdbk.supabase.co';
const UUID=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const TABLES=Object.freeze({watchlist:'sb_watchlist',favourites:'sb_favourites',likes:'sb_likes'});
const common={'cache-control':'private, no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer','vary':'Origin'};
const cors={'access-control-allow-origin':ORIGIN,'access-control-allow-methods':'POST, OPTIONS','access-control-allow-headers':'authorization, apikey, content-type','access-control-max-age':'300'};
const reply=(s,b,allow=true)=>Response.json(b,{status:s,headers:{...common,...(allow?cors:{})}});
export function makeSaves({projectUrl,anonKey,fetcher=fetch}){
 return async req=>{
  if(req.headers.get('origin')!==ORIGIN)return reply(403,{ok:false},false);
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers:{...common,...cors}});
  if(req.method!=='POST')return reply(405,{ok:false});
  const auth=req.headers.get('authorization')??'';
  if(auth.length>8192||!/^Bearer [\w-]+\.[\w-]+\.[\w-]+$/.test(auth))return reply(401,{ok:false});
  if(projectUrl!==PROJECT||!anonKey)return reply(503,{ok:false});
  let body;
  try{if(new URL(req.url).search||!/^application\/json(?:;|$)/i.test(req.headers.get('content-type')??''))return reply(400,{ok:false});const raw=await req.text();if(raw.length>6000)return reply(400,{ok:false});body=JSON.parse(raw);}
  catch{return reply(400,{ok:false});}
  if(!body||typeof body!=='object'||Array.isArray(body))return reply(400,{ok:false});
  const fields=Object.keys(body).sort().join(',');
  const read=body.action==='read',set=body.action==='set';
  if(read){if(fields!=='action,movieIds'||!Array.isArray(body.movieIds)||body.movieIds.length<1||body.movieIds.length>101||body.movieIds.some(x=>typeof x!=='string'||!UUID.test(x))||new Set(body.movieIds).size!==body.movieIds.length)return reply(400,{ok:false});}
  else if(set){if(fields!=='action,kind,movieId,selected'||typeof body.movieId!=='string'||!UUID.test(body.movieId)||typeof body.kind!=='string'||!Object.hasOwn(TABLES,body.kind)||typeof body.selected!=='boolean')return reply(400,{ok:false});}
  else return reply(400,{ok:false});
  const headers={apikey:anonKey,authorization:auth,accept:'application/json','cache-control':'no-store'};
  const call=(path,opt={})=>fetcher(projectUrl+path,{headers,redirect:'error',signal:AbortSignal.timeout(5500),...opt});
  const get=async(table,params)=>{const r=await call('/rest/v1/'+table+'?'+new URLSearchParams(params));if(!r.ok)throw Error('provider');const rows=await r.json();if(!Array.isArray(rows))throw Error('provider');return rows;};
  async function verify(){
   const a=await call('/auth/v1/user');if(a.status===401||a.status===403)return {status:401};if(!a.ok)throw Error('auth');
   const u=await a.json();if(!UUID.test(u?.id??'')||u.is_anonymous!==false)return {status:401};
   const own=await call('/rest/v1/rpc/sb_is_owner',{method:'POST',headers:{...headers,'content-type':'application/json'},body:'{}'});
   if(!own.ok)throw Error('owner');if(await own.json()!==true)return {status:403};
   const rows=await get('sb_profiles',{select:'id,account_status',id:'eq.'+u.id,limit:'2'});
   return rows.length===1&&rows[0].id===u.id&&rows[0].account_status==='active'?{status:200,uid:u.id}:{status:403};
  }
  let attempted=false;
  try{
   const first=await verify();if(first.status!==200)return reply(first.status,{ok:false});
   const ids=read?body.movieIds:[body.movieId];
   const movies=await get('sb_movies',{select:'id',status:'eq.published',id:'in.('+ids.join(',')+')',limit:String(ids.length+1)});
   if(movies.length!==ids.length||new Set(movies.map(m=>m.id)).size!==ids.length||movies.some(m=>!ids.includes(m.id)))return reply(404,{ok:false});
   const readStates=async()=>Object.fromEntries(await Promise.all(Object.entries(TABLES).map(async([k,t])=>{
    const rows=await get(t,{select:'movie_id',user_id:'eq.'+first.uid,movie_id:'in.('+ids.join(',')+')',limit:String(ids.length+1)});
    if(rows.length>ids.length||rows.some(x=>!ids.includes(x.movie_id)))throw Error('scope');
    return [k,rows.map(x=>x.movie_id)];
   })));
   if(set){
    const check=await verify();if(check.status!==200||check.uid!==first.uid)return reply(check.status===200?403:check.status,{ok:false});
    const table=TABLES[body.kind];
    attempted=true;
    // Desired state, not a toggle: repeating the same request cannot invert the result.
    const r=body.selected
     ?await call('/rest/v1/'+table+'?on_conflict=user_id,movie_id',{method:'POST',headers:{...headers,'content-type':'application/json',prefer:'resolution=ignore-duplicates,return=minimal'},body:JSON.stringify({user_id:first.uid,movie_id:body.movieId})})
     :await call('/rest/v1/'+table+'?'+new URLSearchParams({user_id:'eq.'+first.uid,movie_id:'eq.'+body.movieId}),{method:'DELETE',headers:{...headers,prefer:'return=minimal'}});
    if(!r.ok)throw Error('mutation');
   }
   const saved=await readStates();
   const final=await verify();
   if(final.status!==200||final.uid!==first.uid)return reply(final.status===200?403:final.status,{ok:false,...(attempted?{refresh:true}:{})});
   if(set&&saved[body.kind].includes(body.movieId)!==body.selected)throw Error('confirmation');
   return reply(200,{ok:true,saved});
  }catch{return reply(503,{ok:false,...(attempted?{refresh:true}:{})});}
 };
}
