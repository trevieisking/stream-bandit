import {makeAccountWrites,makePostgrestWrite} from './account-writes.mjs';
import {makeFence} from './progress-fence.mjs';

const UUID=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const urls=new Map([
 ['GET /auth/v1/user',true],['GET /rest/v1/sb_profiles',true],['POST /rest/v1/rpc/sb_is_owner',true],
 ['GET /rest/v1/sb_movies',true],['POST /rest/v1/sb_watch_progress',false],['PATCH /rest/v1/sb_watch_progress',false],
 ...['sb_likes','sb_favourites','sb_watchlist'].flatMap(table=>['POST','DELETE'].map(method=>[method+' /rest/v1/'+table,false]))
]);

// Test-double only in this revision. A separate host binding, role review and
// atomic RLS/RPC authorization gate are required before enabling any live writer.
export function makeStagedSupabaseWriter({
 enabled=false,mode,provider,origin,key,ownerId,fixtureTitleId,sessionIsCurrent,transport,now
}={}){
 if(enabled!==true)return makeAccountWrites({enabled:false});
 if(mode!=='provider-double'||provider!=='https://fixture.supabase.co'||key!=='sb_publishable_fixture'||
    !UUID.test(ownerId??'')||!UUID.test(fixtureTitleId??'')||typeof sessionIsCurrent!=='function'||typeof transport!=='function')
  throw Error('Only the approved V11 Supabase fixture may be connected.');
 async function request({path,method='GET',token,query={},prefer,body}){
  const operation=method+' '+path;
  if(!urls.has(operation))return {ok:false,status:403};
  const url=new URL(path,provider);
  for(const [k,v] of Object.entries(query))url.searchParams.set(k,v);
  const options={method,redirect:'error',cache:'no-store',signal:AbortSignal.timeout(4500),
   headers:{apikey:key,authorization:'Bearer '+token,accept:'application/json'}};
  if(prefer)options.headers.prefer=prefer;
  if(body!==undefined){options.headers['content-type']='application/json';options.body=JSON.stringify(body);}
  const response=await transport(url,options);
  if(!response.ok)return {ok:false,status:response.status};
  return {ok:true,status:response.status,data:response.status===204?undefined:await response.json()};
 }
 const authorize=async(token,movie)=>{
  if(movie!==fixtureTitleId||!await sessionIsCurrent(token))return null;
  const user=await request({path:'/auth/v1/user',token});
  if(!user.ok||user.data?.id!==ownerId)return null;
  const profile=await request({path:'/rest/v1/sb_profiles',token,query:{id:'eq.'+ownerId,select:'id,account_status',limit:2}});
  if(!profile.ok||!Array.isArray(profile.data)||profile.data.length!==1||profile.data[0]?.id!==ownerId||profile.data[0].account_status!=='active')return null;
  const owner=await request({path:'/rest/v1/rpc/sb_is_owner',method:'POST',token,body:{}});
  if(!owner.ok||owner.data!==true)return null;
  const title=await request({path:'/rest/v1/sb_movies',token,query:{id:'eq.'+movie,owner_id:'eq.'+ownerId,status:'eq.published',
   select:'id,owner_id,status,duration_seconds',limit:2}});
  const row=title.data?.[0];
  if(!title.ok||!Array.isArray(title.data)||title.data.length!==1||row?.id!==movie||row?.owner_id!==ownerId||row?.status!=='published')return null;
  const duration=typeof row.duration_seconds==='number'||typeof row.duration_seconds==='string'&&/^\d+(?:\.\d+)?$/.test(row.duration_seconds)
   ?Number(row.duration_seconds):NaN;
  return {id:ownerId,active:true,canUseTitle:true,duration};
 };
 const writeRequest=async options=>{
  if(urls.get(options.method+' '+options.path)!==false||!await sessionIsCurrent(options.token))return {ok:false,status:403};
  return request(options);
 };
 return makeAccountWrites({enabled:true,origin,authorize,perform:makePostgrestWrite({request:writeRequest}),
  progressFence:makeFence({request:writeRequest,now})});
}
