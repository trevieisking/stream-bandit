// Private V11 Library playback candidate. Read-only. No Mux writes, uploads or public fallback.
import {createPrivateKey,sign} from 'node:crypto';
import {Buffer} from 'node:buffer';
const ORIGIN='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';
const PROJECT='https://xzxqfrvqdgkzwujbkdbk.supabase.co';
const UUID=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i, ID=/^[A-Za-z0-9_-]{5,128}$/;
const cors={'access-control-allow-origin':ORIGIN,'access-control-allow-methods':'POST, OPTIONS','access-control-allow-headers':'authorization, apikey, content-type','access-control-max-age':'300'};
const common={'cache-control':'private, no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer','vary':'Origin'};
const reply=(status,body,allow=true)=>Response.json(body,{status,headers:{...common,...(allow?cors:{})}});
const reject=(status,stage)=>reply(status,{ok:false,...(stage?{stage}:{})});
const b64=v=>Buffer.from(v).toString('base64url');
export function signVideo(id,kid,pem,expires){
 if(!ID.test(id)||!ID.test(kid)||typeof pem!=='string'||pem.length>12000)throw Error('signer');
 const key=createPrivateKey(pem.includes('-----BEGIN ')?pem:Buffer.from(pem,'base64').toString('utf8'));
 if(key.asymmetricKeyType!=='rsa'||(key.asymmetricKeyDetails?.modulusLength??0)<2048)throw Error('signer');
 const input=b64(JSON.stringify({alg:'RS256',typ:'JWT',kid}))+'.'+b64(JSON.stringify({sub:id,aud:'v',exp:expires}));
 return input+'.'+sign('RSA-SHA256',Buffer.from(input),key).toString('base64url');
}
// Do not send legacy URLs to the browser. Only use them to prove the exact DB row maps to the approved asset.
function legacyId(raw){try{const u=new URL(raw);return u.origin==='https://stream.mux.com'&&!u.username&&!u.password&&!u.hash&&!u.search&&/^\/[\w-]{5,128}\.m3u8$/.test(u.pathname)?u.pathname.slice(1,-5):null;}catch{return null;}}
export function makeTitlePlayback({projectUrl,anonKey,enabled=false,bindingsJson='',environmentId,organizationId,tokenId,tokenSecret,keyId,privateKey,fetcher=fetch,clock=Date.now}={}){
 return async req=>{
  if(req.headers.get('origin')!==ORIGIN)return reply(403,{ok:false},false);
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers:{...common,...cors}});
  if(req.method!=='POST')return reject(405);
  const auth=req.headers.get('authorization')||'';
  if(auth.length>8192||!/^Bearer [\w-]+\.[\w-]+\.[\w-]+$/.test(auth))return reject(401);
  if(projectUrl!==PROJECT||!anonKey)return reject(503,'configuration');
  let b;try{if(new URL(req.url).search||!/^application\/json(?:;|$)/.test(req.headers.get('content-type')||''))return reject(400);const raw=await req.text();if(raw.length>160)return reject(400);b=JSON.parse(raw);}catch{return reject(400);}
  if(!b||!['info','play','list'].includes(b.action)||(b.action==='list'?Object.keys(b).join(',')!=='action':Object.keys(b).sort().join(',')!=='action,id'||!UUID.test(b.id??'')))return reject(400);
  const headers={apikey:anonKey,authorization:auth,accept:'application/json','cache-control':'no-store'};
  const get=(url,options={})=>fetcher(url,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(6500),...options});
  async function verify(){
   const a=await get(PROJECT+'/auth/v1/user',{headers});if([401,403].includes(a.status))return {status:401};if(!a.ok)throw Error('auth');const u=await a.json();if(!UUID.test(u?.id??'')||u.is_anonymous!==false)return {status:401};
   const own=await get(PROJECT+'/rest/v1/rpc/sb_is_owner',{method:'POST',headers:{...headers,'content-type':'application/json'},body:'{}'});if(!own.ok)throw Error('owner');if(await own.json()!==true)return {status:403};
   const p=await get(PROJECT+'/rest/v1/sb_profiles?'+new URLSearchParams({select:'id,account_status',id:'eq.'+u.id,limit:'2'}),{headers});if(!p.ok)throw Error('profile');const rows=await p.json();return Array.isArray(rows)&&rows.length===1&&rows[0].id===u.id&&rows[0].account_status==='active'?{status:200,uid:u.id}:{status:403};
  }
  // Rehearsal rows remain draft and belong to this exact owner. Published rows are never implicitly enabled.
  async function movie(id,uid,binding){const r=await get(PROJECT+'/rest/v1/sb_movies?'+new URLSearchParams({select:'id,title,status,source_type,mux_playback_url,video_url,owner_id',id:'eq.'+id,limit:'2'}),{headers});if(!r.ok)throw Error('row');const rows=await r.json();const m=Array.isArray(rows)&&rows.length===1?rows[0]:null;
   if(!m||m.id!==id||m.status!==binding.status||m.source_type!=='mux'||typeof m.title!=='string'||!m.title.trim()||m.title.length>240)return null;
   if(m.status==='draft'&&m.owner_id!==uid)return null;
   const expected=m.status==='draft'?binding.signedId:binding.legacyId;
   return [m.mux_playback_url,m.video_url].map(legacyId).includes(expected)?m:null;
  }
  function validBinding(binding){return binding&&Object.keys(binding).sort().join(',')==='assetId,legacyId,signedId,status'&&['draft','published'].includes(binding.status)&&[binding.assetId,binding.signedId,binding.legacyId].every(x=>typeof x==='string'&&ID.test(x))&&binding.signedId!==binding.legacyId;}

  let stage='authorization';
  try{
   const first=await verify();if(first.status!==200)return reject(first.status);
   // An explicit per-title owner-approved mapping is mandatory, even for the owner. Disabled by default.
   stage='configuration';if(!enabled)return reject(503,stage);
   const cfg=JSON.parse(bindingsJson);if(!cfg||typeof cfg!=='object'||Array.isArray(cfg)||Object.keys(cfg).length>100||!Object.entries(cfg).every(([id,v])=>UUID.test(id)&&validBinding(v)))return reject(503,stage);
   if(b.action==='list'){
    const movies=[];for(const [id,v] of Object.entries(cfg)){if(v.status!=='draft')continue;const m=await movie(id,first.uid,v);if(m)movies.push({id,title:m.title.trim(),rehearsal:true});}
    const last=await verify();if(last.status!==200||last.uid!==first.uid)return reject(last.status===200?403:last.status);
    return reply(200,{ok:true,movies});
   }
   if(!Object.hasOwn(cfg,b.id))return reject(404,'not-eligible');
   const binding=cfg[b.id];if(!environmentId||!organizationId||!ID.test(tokenId??'')||typeof tokenSecret!=='string'||tokenSecret.length<10||!ID.test(keyId??'')||!privateKey)return reject(503,stage);
   stage='library-binding';const m=await movie(b.id,first.uid,binding);if(!m)return reject(404,'not-eligible');
   const mux=async path=>{const r=await get('https://api.mux.com'+path,{headers:{authorization:'Basic '+Buffer.from(tokenId+':'+tokenSecret).toString('base64'),accept:'application/json'}});if(!r.ok)throw Error('provider');return (await r.json())?.data;};
   stage='production-scope';const env=await mux('/system/v1/whoami');if(env?.environment_type!=='production'||env.environment_id!==environmentId||env.organization_id!==organizationId||!env.permissions?.includes('video:read'))return reject(503,stage);
   stage='signed-asset';const asset=await mux('/video/v1/assets/'+binding.assetId);
   if(asset?.id!==binding.assetId||asset.status!=='ready'||asset.test===true||!Number.isFinite(asset.duration)||asset.duration<=0||asset.duration>86400||!Array.isArray(asset.playback_ids)||!asset.playback_ids.some(p=>p.id===binding.legacyId)||!asset.playback_ids.some(p=>p.id===binding.signedId&&p.policy==='signed'))return reject(503,stage);
   const result={ok:true,id:b.id,title:m.title.trim(),duration:asset.duration,rehearsal:binding.status==='draft'};
   let stream,expires;
   if(b.action==='play'){
    stage='signed-manifest';expires=Math.floor(clock()/1000)+120;const jwt=signVideo(binding.signedId,keyId,privateKey,expires);stream='https://stream.mux.com/'+binding.signedId+'.m3u8?token='+jwt;
    async function manifest(raw){let url=raw;for(let i=0;i<4;i++){const u=new URL(url);if(u.protocol!=='https:'||u.username||u.password||u.port||u.hash||!(u.hostname==='stream.mux.com'||u.hostname.endsWith('.mux.com')))throw Error('redirect');const r=await get(u.href,{redirect:'manual',headers:{accept:'application/vnd.apple.mpegurl, application/x-mpegURL, text/plain'}});if([301,302,303,307,308].includes(r.status)){const loc=r.headers.get('location');await r.body?.cancel();if(!loc)throw Error('redirect');url=new URL(loc,u).href;continue;}return r;}throw Error('redirect');}
    const unsigned=await manifest('https://stream.mux.com/'+binding.signedId+'.m3u8');await unsigned.body?.cancel();if(![401,403,404].includes(unsigned.status))return reject(503,'unsigned-denial');
    const signed=await manifest(stream);if(!signed.ok){await signed.body?.cancel();return reject(503,stage);}const reader=signed.body?.getReader();if(!reader)return reject(503,stage);const c=await reader.read();await reader.cancel();if(!c.value||!new TextDecoder().decode(c.value.slice(0,100)).trimStart().startsWith('#EXTM3U'))return reject(503,stage);
   }
   stage='authorization';const last=await verify();if(last.status!==200||last.uid!==first.uid)return reject(last.status===200?403:last.status);const current=await movie(b.id,first.uid,binding);if(!current||current.title!==m.title)return reject(404,'not-eligible');
   if(b.action==='play'&&expires*1000-clock()<20000)return reject(503,'expired');
   return reply(200,b.action==='info'?result:{...result,stream,expires});
  }catch{return reject(503,stage);}
 };
}
