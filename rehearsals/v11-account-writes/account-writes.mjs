import {usableRevision} from './progress-fence.mjs';
// Draft-only write contract. Enable only in a verified isolated environment.
// authorize must validate the bearer, active account, and this title's current access.
const pk=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const saves=Object.freeze({like:'sb_likes',favourite:'sb_favourites',watchlist:'sb_watchlist'});
const response=(status,body={})=>({status,body,headers:{'cache-control':'private, no-store','vary':'Authorization'}});
export function makeAccountWrites({enabled=false,origin,authorize,perform,progressFence}){
 return async ({method,path,requestOrigin,bearer,body})=>{
  if(enabled!==true)return response(503);
  if(path!=='/api/account/action'||method!=='POST'||requestOrigin!==origin)return response(400);
  if(typeof bearer!=='string'||!/^Bearer [\w.-]{20,4200}$/.test(bearer))return response(401);
  if(typeof body!=='string'||body.length>512)return response(400);
  let x;
  try{x=JSON.parse(body);}catch{return response(400);}
  if(!x||Array.isArray(x)||typeof x!=='object'||!pk.test(x.movieId??''))return response(400);
  const progress=x.kind==='progress',save=Object.hasOwn(saves,x.kind);
  const exact=keys=>Object.keys(x).sort().join(',')===keys;
  if(save?(!exact('kind,movieId,on')||typeof x.on!=='boolean'):
   (!progress||!exact('expected,finished,kind,movieId,seconds')||!(x.expected===null||usableRevision(x.expected))||typeof x.finished!=='boolean'||
    !Number.isFinite(x.seconds)||x.seconds<0||x.seconds>86400))return response(400);
  try{
   const actor=await authorize(bearer.slice(7),x.movieId);
   if(!actor||!pk.test(actor.id??'')||actor.active!==true||actor.canUseTitle!==true)return response(403);
   if(progress&&(!Number.isFinite(actor.duration)||actor.duration<=0||x.seconds>actor.duration+0.5||
      (x.finished&&x.seconds<Math.max(0,actor.duration-1))))return response(400);
   const row={user_id:actor.id,movie_id:x.movieId};
   if(progress){
    if(typeof progressFence!=='function')return response(503);
    const result=await progressFence({access:bearer.slice(7),userId:actor.id,movieId:x.movieId,expected:x.expected,seconds:x.seconds,finished:x.finished});
    if(result.status!==200)return response(result.status);
    return response(200,{saved:true,revision:result.revision});
   }
   const operation={kind:x.on?'add':'remove',table:saves[x.kind],row};
   return await perform(operation,bearer.slice(7))===true?response(200,{saved:true}):response(502);
  }catch{return response(502);}
 };
}
// Existing composite primary keys support idempotent saves. The caller supplies
// an authenticated Supabase Data API transport with a publishable key, never service_role.
export function makePostgrestWrite({request}){
 return async (action,access)=>{
  if(!['add','remove'].includes(action.kind)||!Object.values(saves).includes(action.table))return false;
  const row=action.row;
  if(action.kind==='remove'){
   return (await request({method:'DELETE',path:'/rest/v1/'+action.table,token:access,
    query:{user_id:'eq.'+row.user_id,movie_id:'eq.'+row.movie_id},prefer:'return=minimal'})).ok===true;
  }
  return (await request({method:'POST',path:'/rest/v1/'+action.table,token:access,
    query:{on_conflict:'user_id,movie_id'},prefer:'resolution=ignore-duplicates,return=minimal',
    body:row})).ok===true;
 };
}
