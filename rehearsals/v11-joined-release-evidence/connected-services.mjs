// Server-only V11 connection coordinator. No secrets, provider IDs or object URLs
// leave this module. Use the exact pinned makeLibrary and makeIsolatedMuxTransport.
const UUID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const KEY = /^sb_publishable_[\w-]+$/;
const BEARER = /^[\w.-]{20,4200}$/;
const TABLES = Object.freeze({
  sb_profiles:'id,account_status',
  sb_movies:'id,owner_id,status,thumbnail_url,title,year,genres',
  sb_watch_progress:'user_id,movie_id,progress_seconds,finished,last_watched_at',
  sb_likes:'user_id,movie_id,created_at',
  sb_favourites:'user_id,movie_id,created_at',
  sb_watchlist:'user_id,movie_id,created_at',
  sb_playlists:'id,name,owner_id,updated_at',
  sb_playlist_movies:'playlist_id,movie_id,sort_order',
  sb_collections:'id,name,created_by,updated_at',
  sb_collection_movies:'collection_id,movie_id,sort_order',
  sb_channels:'id,name,owner_id',
});
const BUCKETS = Object.freeze({'stream-bandit-images':true,'stream-bandit-profile-gallery':false});
const closed = () => new Error('V11 provider connection is unavailable');
const unavailable = (res, status=503) => {
  res.writeHead(status,{'content-type':'application/json; charset=utf-8','cache-control':'no-store, private','vary':'Authorization','x-content-type-options':'nosniff'});
  res.end(JSON.stringify({error:'V11 service unavailable.'}));
};
function checkedBase(value, expected) {
  const u=new URL(value), e=new URL(expected);
  if (!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(u.origin) || u.href!==u.origin+'/' ||
      e.href!==e.origin+'/' || u.origin!==e.origin) throw closed();
  return u;
}
/**
 * Only instantiate in a verified private server. Connection controls must
 * never be exposed to a browser. A caller may supply a test fetcher, but all
 * real requests use the bound provider. This coordinates connectivity; it
 * does not replace the release auth, write-fence, upload ledger or signer.
 */
export function makeConnectedServices({supabaseUrl, expectedSupabaseOrigin,
  publishableKey, makeLibrary, muxTransport, fetcher=fetch}) {
  const base=checkedBase(supabaseUrl,expectedSupabaseOrigin);
  if(!KEY.test(publishableKey??'') || typeof makeLibrary!=='function') throw closed();
  const state={database:{epoch:0,ready:false},storage:{epoch:0,ready:false},mux:{epoch:0,ready:false}};
  const begin=(service)=>{const s=state[service];s.ready=false;return ++s.epoch;};
  const present=(service,epoch)=>state[service].epoch===epoch;
  const grant=(service,epoch,value)=> {
    if(!present(service,epoch))return false;
    state[service].ready=value===true;
    return state[service].ready;
  };
  const disconnect=(service)=>{if(!Object.hasOwn(state,service))throw closed();begin(service);};
  const isCurrent=(snapshot)=>Object.entries(snapshot).every(([name,epoch])=>state[name].ready&&present(name,epoch));
  async function request(path,{method='GET',params={},token,body}={}) {
    // Every path comes from the fixed schema or verified server-side account.
    const url=new URL(path,base);
    if(url.origin!==base.origin || url.username || url.password || url.hash)throw closed();
    for(const [k,v] of Object.entries(params))url.searchParams.set(k,v);
    if(token!==undefined&&!BEARER.test(token))throw closed();
    return fetcher(url,{method,redirect:'error',cache:'no-store',signal:AbortSignal.timeout(6000),
      headers:{apikey:publishableKey,accept:'application/json',...(token?{authorization:'Bearer '+token}:{}),...(body?{'content-type':'application/json'}:{})},
      ...(body?{body}:{})});
  }
  async function activeOwner(token) {
    if(!BEARER.test(token??''))return null;
    const auth=await request('/auth/v1/user',{token});
    if(!auth.ok)return null;
    const {id}=await auth.json();
    if(!UUID.test(id??''))return null;
    const profile=await request('/rest/v1/sb_profiles',{token,params:{select:'id,account_status',id:'eq.'+id,limit:'2'}});
    if(!profile.ok)return null;
    const rows=await profile.json();
    if(!Array.isArray(rows)||rows.length!==1||rows[0]?.id!==id||rows[0]?.account_status!=='active')return null;
    const owner=await request('/rest/v1/rpc/sb_is_owner',{method:'POST',token,body:'{}'});
    return owner.ok&&await owner.json()===true?id:null;
  }
  const status=()=>Object.fromEntries(Object.entries(state).map(([k,v])=>[k,v.ready?'connected':'closed']));
  async function connectDatabase(token) {
    const epoch=begin('database');
    try{
      const owner=token===undefined?null:await activeOwner(token);
      if(token!==undefined&&!owner)return false;
      const auth=await request('/auth/v1/health');
      if(!auth.ok||!present('database',epoch))return false;
      // HEAD with limit=0: no personal/catalogue records or media URLs read.
      for(const [table,select] of Object.entries(TABLES)){
        const r=await request('/rest/v1/'+table,{method:'HEAD',params:{select,limit:'0'},token});
        if(!r.ok||!present('database',epoch))return false;
      }
      if(owner&&await activeOwner(token)!==owner)return false;
      return grant('database',epoch,true);
    }catch{return false;}
  }
  async function connectStorage(token) {
    const epoch=begin('storage');
    try {
      const owner=await activeOwner(token);
      if(!owner||!present('storage',epoch))return false;
      for(const [bucket,publicFlag] of Object.entries(BUCKETS)){
        // Existing bucket metadata only. Do not list, download, upload or
        // repurpose private gallery objects as branding.
        const r=await request('/storage/v1/bucket/'+bucket,{token});
        if(!r.ok||!present('storage',epoch))return false;
        const data=await r.json();
        if(data?.id!==bucket||data?.public!==publicFlag)return false;
      }
      if(await activeOwner(token)!==owner)return false;
      return grant('storage',epoch,true);
    }catch{return false;}
  }
  async function connectMux() {
    const epoch=begin('mux');
    try{
      // The existing exact transport verifies the Development environment,
      // organization, permissions and server-side signer configuration.
      if(typeof muxTransport?.verifiedTestMode!=='function' ||
          await muxTransport.verifiedTestMode()!==true)return false;
      return grant('mux',epoch,true);
    }catch{return false;}
  }
  // Real data handler: delegate to the exact, existing Supabase RLS and
  // owner-scoped read-only library. No duplicate or fallback data source.
  const library=makeLibrary({provider:base.origin,key:publishableKey,transport:async(input,init)=>{
    const u=new URL(input,base);
    if(u.origin!==base.origin||u.username||u.password||u.hash||!['GET','POST'].includes(init?.method??'GET')||
       ((init?.method??'GET')==='POST'&&u.pathname!=='/rest/v1/rpc/sb_is_owner'))throw closed();
    return fetcher(u,{...init,redirect:'error',cache:'no-store'});
  }});
  async function handleLibrary(req,res) {
    if(req.method!=='GET')return unavailable(res,405);
    const url=new URL(req.url,'http://localhost');
    // Only the account data routes, not the library HTML or login/config.
    if(!(url.pathname==='/api/library'||url.pathname==='/api/continue'||
       url.pathname.startsWith('/api/account/')||url.pathname.startsWith('/api/poster/')))return unavailable(res,404);
    const needsStorage=url.pathname.startsWith('/api/poster/');
    const snapshot={database:state.database.epoch,...(needsStorage?{storage:state.storage.epoch}:{})};
    if(!isCurrent(snapshot))return unavailable(res);
    const token=typeof req.headers?.authorization==='string'&&req.headers.authorization.startsWith('Bearer ')?req.headers.authorization.slice(7):'';
    try {
      const owner=await activeOwner(token);
      if(!owner)return unavailable(res,403);
      if(!isCurrent(snapshot))return unavailable(res);
      let response;
      await library(req,{
        writeHead(code,headers){response={code,headers,body:undefined};},
        end(body){if(!response)throw closed();response.body=body;}
      });
      // Recheck current account and connection after the final provider
      // response; never release in-flight contents after disconnect.
      if(!response||!isCurrent(snapshot)||await activeOwner(token)!==owner||!isCurrent(snapshot))return unavailable(res);
      res.writeHead(response.code,{...response.headers,'cache-control':'no-store, private, max-age=0'});
      res.end(response.body);
    }catch{return unavailable(res);}
  }
  // No provider upload or playback capability is exposed here. Buddy must
  // join the existing one-shot and lease guards, with their own exact tests.
  return Object.freeze({connectDatabase,connectStorage,connectMux,disconnect,status,handleLibrary});
}
