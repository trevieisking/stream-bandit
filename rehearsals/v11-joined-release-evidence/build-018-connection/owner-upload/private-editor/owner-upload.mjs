import {createHash,createPrivateKey,sign} from 'node:crypto';
import {Buffer} from 'node:buffer';
const ORIGIN='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',PROJECT='https://xzxqfrvqdgkzwujbkdbk.supabase.co';
const UUID=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i,ID=/^[\w-]{5,128}$/,DIGEST=/^[0-9a-f]{64}$/;
const MARK='__sb_v11_owner_upload_v1',maxBytes=16*1024**3;
const REMOVED='__sb_v11_private_removed_v1';
const removed=r=>r.tags?.includes(REMOVED)===true;
const editorFields='thumbnail_url,director,cast_text,age_rating,updated_at';
const revision=v=>typeof v==='string'&&v.length<=40&&/^\d{4}-\d{2}-\d{2}T/.test(v)&&Number.isFinite(Date.parse(v));
const detailText=(v,n)=>typeof v==='string'&&v===v.trim()&&v.length<=n&&!v.includes(String.fromCharCode(0));
const cover=v=>{
 if(v===null)return true;
 if(typeof v!=='string'||v.length>98000||!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(v))return false;
 const raw=v.slice(23),b=Buffer.from(raw,'base64');
 if(b.toString('base64')!==raw||b.length<12||b[0]!==255||b[1]!==216||b[b.length-2]!==255||b[b.length-1]!==217)return false;
 for(let i=2;i+3<b.length;){
  if(b[i]!==255)return false;
  const m=b[i+1],n=b.readUInt16BE(i+2);
  if(n<2||i+n+2>b.length)return false;
  if(m===192||m===194){
   if(n<8)return false;const h=b.readUInt16BE(i+5),w=b.readUInt16BE(i+7);return h>0&&h<=640&&w>0&&w<=640;
  }
  if(m===218)return false;i+=n+2;
 }
 return false;
};
const cors={'access-control-allow-origin':ORIGIN,'access-control-allow-methods':'POST, OPTIONS','access-control-allow-headers':'authorization, apikey, content-type','access-control-max-age':'300'};
const common={'cache-control':'private, no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer','vary':'Origin'};
const reply=(status,body,allow=true)=>Response.json(body,{status,headers:{...common,...(allow?cors:{})}});
const reject=(status,stage)=>reply(status,{ok:false,stage});
const marker=id=>'stream-bandit-v11-owner-upload:'+id;
const fields='id,owner_id,title,description,year,genres,tags,status,source_type,video_url,mux_playback_url,duration_seconds';
const ownRow=(r,id,uid)=>r&&r.id===id&&r.owner_id===uid&&r.source_type==='mux'&&Array.isArray(r.tags)&&r.tags.includes(MARK)&&['pending','draft'].includes(r.status);
const validTitle=v=>typeof v==='string'&&v===v.trim()&&v.length>0&&v.length<=120&&!/[\x00-\x1f\x7f]/.test(v);
const validUploadId=v=>typeof v==='string'&&ID.test(v);
export function reservationId(uid,fingerprint,size){
 const x=createHash('sha256').update('sb-v11-owner-upload-v1\0'+uid+'\0'+fingerprint+'\0'+size).digest('hex');
 return x.slice(0,8)+'-'+x.slice(8,12)+'-5'+x.slice(13,16)+'-8'+x.slice(17,20)+'-'+x.slice(20,32);
}
export function validUploadURL(raw,id){
 if(!validUploadId(id)||typeof raw!=='string'||raw.length>12000)return null;
 try{const u=new URL(raw);if(u.protocol!=='https:'||u.username||u.password||u.port||u.hash||u.pathname==='/'||u.href!==raw)return null;
 // The authenticated Mux API returns the one exact authorized upload receipt. Mux moved its upload host in 2025.
 if(u.hostname.endsWith('.mux.com')&&u.hostname.length>8)return u.href;
 if(u.origin!=='https://storage.googleapis.com')return null;
 const p=u.pathname.split('/');if(p.length!==3||!/^video-storage-[a-z0-9-]+-uploads$/.test(p[1])||p[2]!==id)return null;
 const q=u.searchParams,legacy=q.getAll('Signature').length===1&&!!q.get('Signature')&&q.getAll('Expires').length===1&&/^\d{1,15}$/.test(q.get('Expires')??'');
 const modern=q.getAll('X-Goog-Signature').length===1&&!!q.get('X-Goog-Signature')&&q.getAll('X-Goog-Expires').length===1&&/^\d{1,15}$/.test(q.get('X-Goog-Expires')??'');
 return legacy||modern?u.href:null;
 }catch{return null;}
}
const pending=r=>r.status==='pending'&&r.video_url===null&&r.mux_playback_url===null;
function playbackId(m){
 if(m.status!=='draft'||m.video_url!==m.mux_playback_url||typeof m.video_url!=='string')return null;
 const a=m.video_url.match(/^https:\/\/stream\.mux\.com\/([\w-]{5,128})\.m3u8$/);
 return a?.[1]??null;
}
function metadata(b){
 if(!validTitle(b.title)||typeof b.description!=='string'||b.description.length>3000||typeof b.year!=='string'||!/^\d{0,4}$/.test(b.year)||!Array.isArray(b.genres)||b.genres.length>12||!b.genres.every(g=>typeof g==='string'&&g===g.trim()&&g.length>0&&g.length<=60&&!/[\x00-\x1f\x7f]/.test(g)))return null;
 return {title:b.title,description:b.description,year:b.year,genres:[...new Set(b.genres)]};
}
function sameFields(b,keys){return Object.keys(b).sort().join(',')===keys.split(',').sort().join(',');}
function validFile(b){return typeof b.fingerprint==='string'&&DIGEST.test(b.fingerprint)&&Number.isSafeInteger(b.size)&&b.size>0&&b.size<=maxBytes;}
function scopeSettings(upload,id){
 const s=upload?.new_asset_settings;
 const policies=s?.playback_policies??s?.playback_policy;
 return upload?.cors_origin===ORIGIN&&upload.test!==true&&s?.passthrough===marker(id)&&Array.isArray(policies)&&policies.length===1&&policies[0]==='signed';
}
function asyncStage(upload){return ['waiting','asset_created','errored','cancelled','timed_out'].includes(upload?.status)?upload.status:null;}
function readyAsset(a,id){
 if(!a||a.passthrough!==marker(id)||a.test===true||a.status!=='ready'||!Number.isFinite(a.duration)||a.duration<=0||a.duration>86400||!Array.isArray(a.playback_ids)||a.playback_ids.length!==1)return null;
 const p=a.playback_ids[0];return p?.policy==='signed'&&validUploadId(p.id)?p.id:null;
}
function signVideo(id,kid,pem,expires){
 if(!ID.test(id)||!ID.test(kid)||typeof pem!=='string'||pem.length>12000)throw Error('signer');
 const key=createPrivateKey(pem.includes('-----BEGIN ')?pem:Buffer.from(pem,'base64').toString('utf8'));
 if(key.asymmetricKeyType!=='rsa'||(key.asymmetricKeyDetails?.modulusLength??0)<2048)throw Error('signer');
 const b64=v=>Buffer.from(v).toString('base64url'),input=b64(JSON.stringify({alg:'RS256',typ:'JWT',kid}))+'.'+b64(JSON.stringify({sub:id,aud:'v',exp:expires}));
 return input+'.'+sign('RSA-SHA256',Buffer.from(input),key).toString('base64url');
}
export function makeOwnerUpload({projectUrl,anonKey,enabled=false,environmentId,organizationId,tokenId,tokenSecret,keyId,privateKey,fetcher=fetch,clock=Date.now}={}){
 return async req=>{
  if(req.headers.get('origin')!==ORIGIN)return reply(403,{ok:false},false);
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers:{...common,...cors}});
  if(req.method!=='POST')return reject(405,'method');
  const auth=req.headers.get('authorization')??'';
  if(auth.length>8192||!/^Bearer [\w-]+\.[\w-]+\.[\w-]+$/.test(auth))return reject(401,'authorization');
  if(projectUrl!==PROJECT||!anonKey||!enabled)return reject(503,'configuration');
  let b;try{if(new URL(req.url).search||!/^application\/json(?:;|$)/.test(req.headers.get('content-type')??''))return reject(400,'request');const raw=await req.text();if(raw.length>110000||(raw.length>6500&&!/^\s*\{\s*"action"\s*:\s*"edit-private"/.test(raw)))return reject(400,'request');b=JSON.parse(raw);}catch{return reject(400,'request');}
  if(!b||typeof b!=='object'||Array.isArray(b))return reject(400,'request');
  const a=b.action,manage=['edit-private','read-private','remove-private','restore-private'].includes(a), simple=['check','list'].includes(a), byId=['status','info','play'].includes(a), fileAction=['create','resume'].includes(a),saving=a==='save';
  if(!(simple||byId||fileAction||saving||manage))return reject(400,'request');
  if(simple&&!sameFields(b,'action')||byId&&(!UUID.test(b.id??'')||!sameFields(b,a==='status'&&Object.hasOwn(b,'uploadId')?'action,id,uploadId':'action,id'))||
   a==='status'&&Object.hasOwn(b,'uploadId')&&!validUploadId(b.uploadId)||
   fileAction&&(!validFile(b)||!sameFields(b,a==='create'?'action,fingerprint,size,title,description,year,genres,rights,consent':'action,fingerprint,size')||a==='create'&&(!metadata(b)||b.rights!==true||b.consent!==true))||
   saving&&(!UUID.test(b.id??'')||!validUploadId(b.uploadId)||!sameFields(b,'action,id,uploadId,title,description,year,genres')||!metadata(b)))return reject(400,'request');
  if(manage&&(!UUID.test(b.id??'')||
    (a==='read-private'?!sameFields(b,'action,id'):!revision(b.revision))||
    (a==='edit-private'?(!sameFields(b,'action,id,revision,title,description,year,genres,director,cast,ageRating,cover')||!metadata(b)||!detailText(b.director,160)||!detailText(b.cast,2400)||!detailText(b.ageRating,32)||!(b.cover==='keep'||cover(b.cover))):a!=='read-private'&&!sameFields(b,'action,id,revision'))))return reject(400,'request');
  const headers={apikey:anonKey,authorization:auth,accept:'application/json','cache-control':'no-store'};
  const get=(url,options={})=>fetcher(url,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(10000),...options});
  const sb=(path,options={})=>get(PROJECT+path,{headers,...options});
  async function verify(){
   const r=await sb('/auth/v1/user');if([401,403].includes(r.status))return {status:401};if(!r.ok)throw Error('auth');
   const u=await r.json();if(!UUID.test(u?.id??'')||u.is_anonymous!==false)return {status:401};
   const o=await sb('/rest/v1/rpc/sb_is_owner',{method:'POST',headers:{...headers,'content-type':'application/json'},body:'{}'});if(!o.ok)throw Error('owner');if(await o.json()!==true)return {status:403};
   const p=await sb('/rest/v1/sb_profiles?'+new URLSearchParams({select:'id,account_status',id:'eq.'+u.id,limit:'2'}));if(!p.ok)throw Error('profile');
   const v=await p.json();return Array.isArray(v)&&v.length===1&&v[0].id===u.id&&v[0].account_status==='active'?{status:200,uid:u.id}:{status:403};
  }
  const mux=async(path,options={})=>{
   const r=await get('https://api.mux.com'+path,{...options,headers:{authorization:'Basic '+Buffer.from(tokenId+':'+tokenSecret).toString('base64'),accept:'application/json',...(options.body?{'content-type':'application/json'}:{})}});
   if(!r.ok)throw Error('provider');return (await r.json())?.data;
  };
  const readRow=async(id,uid,editor=false)=>{
   const r=await sb('/rest/v1/sb_movies?'+new URLSearchParams({select:editor?fields+','+editorFields:fields,id:'eq.'+id,owner_id:'eq.'+uid,limit:'2'}));if(!r.ok)throw Error('row');const rows=await r.json();
   return Array.isArray(rows)&&rows.length===1&&ownRow(rows[0],id,uid)?rows[0]:null;
  };
  const summary=m=>({id:m.id,title:m.title,description:m.description??'',year:m.year??'',genres:Array.isArray(m.genres)?m.genres:[],state:removed(m)?'removed':m.status==='draft'?'saved':'pending',duration:m.status==='draft'?Number(m.duration_seconds):0});
  let stage='authorization',uid;
  const recheck=async()=>{const x=await verify();return x.status===200&&x.uid===uid?200:x.status===200?403:x.status;};
  async function production(){
   if(!environmentId||!organizationId||!ID.test(tokenId??'')||typeof tokenSecret!=='string'||tokenSecret.length<10||!ID.test(keyId??'')||!privateKey)throw Error('config');
   const env=await mux('/system/v1/whoami');if(env?.environment_type!=='production'||env.environment_id!==environmentId||env.organization_id!==organizationId||!env.permissions?.includes('video:read')||!env.permissions?.includes('video:write'))throw Error('scope');
  }
  async function findUpload(id,hint){
   if(hint){const u=await mux('/video/v1/uploads/'+hint);return u?.id===hint&&scopeSettings(u,id)&&asyncStage(u)?u:null;}
   // Receipt may be recovered after refresh, without sending another POST to Mux.
   for(let page=1;page<=4;page++){const list=await mux('/video/v1/uploads?limit=100&page='+page);if(!Array.isArray(list))throw Error('list');const matches=list.filter(u=>scopeSettings(u,id)&&validUploadId(u.id));if(matches.length>1)throw Error('ambiguous');if(matches.length===1){return await findUpload(id,matches[0].id);}if(list.length<100)break;}
   return null;
  }
  async function resumeOffset(upload,id,size){
   let url=validUploadURL(upload.url,upload.id);if(!url)throw Error('target');
   // A zero-byte resumable status probe asks for the persisted offset only.
   // No file bytes, Supabase token, or Mux API credential are forwarded.
   for(let redirects=0;redirects<4;redirects++){
    const r=await get(url,{method:'PUT',redirect:'manual',headers:{'content-range':'bytes */'+size,'content-type':'application/octet-stream'},body:new Uint8Array(0)});
    const range=r.headers.get('range'),location=r.headers.get('location');await r.body?.cancel();
    if([301,302,307,308].includes(r.status)&&location){url=validUploadURL(new URL(location,url).href,upload.id);if(!url)throw Error('target');continue;}
    if([200,201].includes(r.status))return size;
    if(r.status!==308)throw Error('offset');
    if(!range)return 0;
    const m=/^bytes=0-(\d+)$/.exec(range),offset=m?Number(m[1])+1:-1;if(!Number.isSafeInteger(offset)||offset<0||offset>=size)throw Error('offset');return offset;
   }
   throw Error('redirect');
  }
  async function readAsset(upload,id){
   if(upload.status!=='asset_created'||!validUploadId(upload.asset_id))return {state:upload.status,asset:null};
   const asset=await mux('/video/v1/assets/'+upload.asset_id);
   if(asset?.id!==upload.asset_id||asset.passthrough!==marker(id)||asset.test===true)throw Error('identity');
   if(asset.status==='ready'){const signed=readyAsset(asset,id);if(!signed)throw Error('private-policy');return {state:'ready',asset,signed};}
   return {state:asset.status==='errored'?'errored':'processing',asset:null};
  }
  async function verifySaved(m){
   const signed=playbackId(m);if(!signed)return null;
   const ref=await mux('/video/v1/playback-ids/'+signed);
   if(ref?.id!==signed||ref.policy!=='signed'||ref.object?.type!=='asset'||!validUploadId(ref.object.id))return null;
   const asset=await mux('/video/v1/assets/'+ref.object.id);
   if(asset?.id!==ref.object.id||readyAsset(asset,m.id)!==signed||Math.abs(Number(m.duration_seconds)-asset.duration)>1)return null;
   return {asset,signed};
  }
  async function validateManifest(raw){
   let url=raw;for(let i=0;i<4;i++){const u=new URL(url);if(u.protocol!=='https:'||u.username||u.password||u.port||u.hash||!(u.hostname==='stream.mux.com'||u.hostname.endsWith('.mux.com')))throw Error('redirect');
    const r=await get(u.href,{redirect:'manual',headers:{accept:'application/vnd.apple.mpegurl, application/x-mpegURL, text/plain'}});
    if([301,302,303,307,308].includes(r.status)){const loc=r.headers.get('location');await r.body?.cancel();if(!loc)throw Error('redirect');url=new URL(loc,u).href;continue;}return r;}
   throw Error('redirect');
  }
  try{
   const first=await verify();if(first.status!==200)return reject(first.status,stage);uid=first.uid;
   if(a==='list'){
    stage='catalogue-list';const q=new URLSearchParams({select:fields,owner_id:'eq.'+uid,status:'in.(pending,draft)',source_type:'eq.mux',tags:'cs.{'+MARK+'}',order:'created_at.desc',limit:'100'});
    const r=await sb('/rest/v1/sb_movies?'+q);if(!r.ok)throw Error('list');const rows=await r.json();if(!Array.isArray(rows)||rows.some(m=>!ownRow(m,m.id,uid)))throw Error('row');
    const last=await recheck();if(last!==200)return reject(last,'authorization');return reply(200,{ok:true,items:rows.map(summary)});
   }
   if(manage){
    stage='private-editor';const row=await readRow(b.id,uid,true);
    if(!row||row.status!=='draft'||!playbackId(row)||!revision(row.updated_at))return reject(404,'not-owned-draft');
    const details=m=>({...summary(m),revision:m.updated_at,director:m.director??'',cast:m.cast_text??'',ageRating:m.age_rating??'',cover:typeof m.thumbnail_url==='string'&&m.thumbnail_url.startsWith('data:image/jpeg;base64,')&&cover(m.thumbnail_url)?m.thumbnail_url:null});
    const last=await recheck();if(last!==200)return reject(last,'authorization');
    if(a==='read-private')return reply(200,{ok:true,item:details(row)});
    if(row.updated_at!==b.revision)return reject(409,'draft-changed');
    if((a==='restore-private')!==removed(row))return reject(409,'draft-changed');
    const patch=a==='edit-private'?{...metadata(b),director:b.director,cast_text:b.cast,age_rating:b.ageRating,...(b.cover==='keep'?{}:{thumbnail_url:b.cover})}:{tags:a==='remove-private'?[...row.tags,REMOVED]:row.tags.filter(t=>t!==REMOVED)};
    patch.updated_at=new Date(Math.max(clock(),Date.parse(row.updated_at)+1)).toISOString();
    const q=new URLSearchParams({id:'eq.'+b.id,owner_id:'eq.'+uid,status:'eq.draft',source_type:'eq.mux',tags:'cs.{'+MARK+'}',updated_at:'eq.'+row.updated_at,select:fields+','+editorFields});
    const changed=await sb('/rest/v1/sb_movies?'+q,{method:'PATCH',headers:{...headers,'content-type':'application/json',prefer:'return=representation'},body:JSON.stringify(patch)});
    if(!changed.ok)throw Error('write');const rows=await changed.json();
    if(!Array.isArray(rows)||rows.length!==1||!ownRow(rows[0],b.id,uid)||playbackId(rows[0])!==playbackId(row))return reject(409,'draft-changed');
    const final=await recheck();return final===200?reply(200,{ok:true,item:details(rows[0])}):reject(final,'authorization');
   }
   stage='production-scope';await production();
   if(a==='check'){const last=await recheck();return last===200?reply(200,{ok:true,ready:true}):reject(last,'authorization');}
   const id=fileAction?reservationId(uid,b.fingerprint,b.size):b.id;
   stage='reservation';let m=await readRow(id,uid);
   if(a==='create'){
    if(m)return reply(409,{ok:false,stage:'already-reserved',id,state:m.status==='draft'?'saved':'pending'});
    const check=await recheck();if(check!==200)return reject(check,'authorization');
    const row={id,owner_id:uid,...metadata(b),tags:[MARK],source_type:'mux',status:'pending',video_url:null,mux_playback_url:null,duration_seconds:0};
    // The primary-key insert is the durable, one-reservation fence. Never retry a Mux POST after an uncertain response.
    const made=await sb('/rest/v1/sb_movies?select='+fields,{method:'POST',headers:{...headers,'content-type':'application/json',prefer:'return=representation'},body:JSON.stringify(row)});
    if(made.status===409)return reply(409,{ok:false,stage:'already-reserved',id});
    if(!made.ok)throw Error('reserve-row');const inserted=await made.json();m=Array.isArray(inserted)&&inserted.length===1?inserted[0]:null;
    if(!ownRow(m,id,uid)||!pending(m))throw Error('reserve-row');
    const again=await recheck();if(again!==200)return reject(again,'authorization');
    stage='provider-create';const upload=await mux('/video/v1/uploads',{method:'POST',body:JSON.stringify({timeout:14400,cors_origin:ORIGIN,test:false,new_asset_settings:{
     playback_policies:['signed'],video_quality:'basic',max_resolution_tier:'1080p',passthrough:marker(id),meta:{title:m.title,external_id:id}
    }})});
    if(!validUploadId(upload?.id)||!scopeSettings(upload,id)||upload.status!=='waiting'||!validUploadURL(upload.url,upload.id))throw Error('upload-receipt');
    const last=await recheck();if(last!==200)return reject(last,'authorization');return reply(200,{ok:true,id,uploadId:upload.id,uploadUrl:upload.url,state:'waiting'});
   }
   if(!m||removed(m))return reject(404,'not-owned-upload');
   if(a==='info'||a==='play'){
    stage='saved-identity';const v=await verifySaved(m);if(!v)return reject(404,'not-ready');const result={ok:true,id,title:m.title,duration:v.asset.duration,rehearsal:false,privateUpload:true};
    let stream,expires;
    if(a==='play'){stage='signed-manifest';expires=Math.floor(clock()/1000)+120;stream='https://stream.mux.com/'+v.signed+'.m3u8?token='+signVideo(v.signed,keyId,privateKey,expires);
     const u=await validateManifest('https://stream.mux.com/'+v.signed+'.m3u8');await u.body?.cancel();if(![401,403,404].includes(u.status))return reject(503,'unsigned-denial');
     const s=await validateManifest(stream);if(!s.ok){await s.body?.cancel();return reject(503,stage);}const reader=s.body?.getReader();if(!reader)return reject(503,stage);const c=await reader.read();await reader.cancel();if(!c.value||!new TextDecoder().decode(c.value.slice(0,100)).trimStart().startsWith('#EXTM3U'))return reject(503,stage);
    }
    const last=await recheck();if(last!==200)return reject(last,'authorization');const current=await readRow(id,uid);if(!current||removed(current)||playbackId(current)!==v.signed||current.title!==m.title)return reject(404,'not-ready');
    if(a==='play'&&expires*1000-clock()<20000)return reject(503,'expired');return reply(200,a==='info'?result:{...result,stream,expires});
   }
   if(m.status==='draft'){const v=await verifySaved(m);if(!v)return reject(404,'not-ready');const last=await recheck();return last===200?reply(200,{ok:true,id,state:'saved',item:summary(m)}):reject(last,'authorization');}
   if(!pending(m))return reject(409,'reservation-changed');
   stage='upload-receipt';const upload=await findUpload(id,b.uploadId);
   if(!upload)return reject(409,'receipt-unresolved');
   if(a==='resume'){
    if(upload.status!=='waiting')return reply(409,{ok:false,stage:'not-waiting',id,state:upload.status});
    const last=await recheck();if(last!==200)return reject(last,'authorization');
    const url=validUploadURL(upload.url,upload.id);if(!url)return reject(503,'upload-target');stage='resume-offset';const offset=await resumeOffset(upload,id,b.size);const still=await recheck();if(still!==200)return reject(still,'authorization');return reply(200,{ok:true,id,uploadId:upload.id,uploadUrl:url,state:'waiting',offset});
   }
   stage='processing';const v=await readAsset(upload,id);
   if(a==='status'){const last=await recheck();if(last!==200)return reject(last,'authorization');if(upload.status==='waiting'){try{const u=new URL(upload.url);console.info('sb-v11-owner-upload waiting target',JSON.stringify({host:u.hostname,valid:!!validUploadURL(upload.url,upload.id),idInPath:u.pathname.split('/').includes(upload.id)}));}catch{console.info('sb-v11-owner-upload waiting target: invalid URL');}}return reply(200,{ok:true,id,uploadId:upload.id,state:v.state,duration:v.asset?.duration??0,item:summary(m)});}
   if(a!=='save'||v.state!=='ready'||!v.signed)return reject(409,'not-ready');
   const last=await recheck();if(last!==200)return reject(last,'authorization');
   const bare='https://stream.mux.com/'+v.signed+'.m3u8';
   stage='save-private-library';const q=new URLSearchParams({id:'eq.'+id,owner_id:'eq.'+uid,status:'eq.pending',source_type:'eq.mux',tags:'cs.{'+MARK+'}',video_url:'is.null',mux_playback_url:'is.null',select:fields});
   const r=await sb('/rest/v1/sb_movies?'+q,{method:'PATCH',headers:{...headers,'content-type':'application/json',prefer:'return=representation'},body:JSON.stringify({...metadata(b),status:'draft',video_url:bare,mux_playback_url:bare,duration_seconds:v.asset.duration})});
   if(!r.ok)throw Error('save');const rows=await r.json();if(!Array.isArray(rows)||rows.length!==1||!ownRow(rows[0],id,uid)||playbackId(rows[0])!==v.signed)return reject(409,'reservation-changed');
   return reply(200,{ok:true,id,state:'saved',item:summary(rows[0])});
  }catch{return reject(503,stage);}
 };
}
