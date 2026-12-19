// V11 candidate only. This replaces the old draft's unfenced progress-upsert.
// It is not installed on any hosted player. Neither helper uses a privileged key.
const revisionPattern=/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,6})?(?:Z|[+-]\d\d:\d\d)$/;
const ID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
export function usableRevision(x){
 return typeof x==='string'&&revisionPattern.test(x)&&Number.isFinite(Date.parse(x));
}
export function makeFence({request,now=Date.now}){
 return async ({access,userId,movieId,expected,seconds,finished})=>{
  if(!ID.test(userId??'')||!ID.test(movieId??'')||typeof access!=='string'||!access||
     !(expected===null||usableRevision(expected))||typeof finished!=='boolean'||
     !Number.isFinite(seconds)||seconds<0||seconds>86400)return {status:400};
  const at=now();
  const old=expected===null?null:Date.parse(expected);
  if(!Number.isFinite(at)||(old!==null&&old>at+30000))return {status:409};
  const proposal=new Date(old===null?at:Math.max(at,old+1)).toISOString();
  const payload={progress_seconds:Math.round(seconds*100)/100,finished,last_watched_at:proposal};
  const newRow=expected===null;
  const requestShape=newRow?{
    method:'POST',query:{on_conflict:'user_id,movie_id',select:'user_id,movie_id,last_watched_at'},
    prefer:'resolution=ignore-duplicates,return=representation',body:{user_id:userId,movie_id:movieId,...payload}
   }:{
    method:'PATCH',query:{user_id:'eq.'+userId,movie_id:'eq.'+movieId,last_watched_at:'eq.'+expected,select:'user_id,movie_id,last_watched_at'},
    prefer:'return=representation',body:payload
   };
  try{
   const r=await request({path:'/rest/v1/sb_watch_progress',token:access,...requestShape});
   if(!r.ok)return {status:r.status===401||r.status===403?r.status:502};
   const rows=r.data;
   if(!Array.isArray(rows)||rows.length>1)return {status:502};
   if(!rows.length)return {status:409};
   const row=rows[0];
   if(row?.user_id!==userId||row.movie_id!==movieId||!usableRevision(row.last_watched_at)||
     Date.parse(row.last_watched_at)!==Date.parse(proposal))return {status:502};
   return {status:200,revision:row.last_watched_at};
  }catch{return {status:502};}
 };
}
