// One owner-only, free, signed Development pilot; no catalog writes or public fallback.
import {createPrivateKey,sign} from 'node:crypto';
import {Buffer} from 'node:buffer';
const ORIGIN='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';
const PROJECT='https://xzxqfrvqdgkzwujbkdbk.supabase.co';
const ENV='q24tn7',ORG='j976ql';
const TAG='sb-v11-wild-zone-3-private-20261221',PILOT_TITLE='Pokemon Legends Z to A, Wild Zone 3 Catching all Pokemon';
const UUID=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i, ID=/^[A-Za-z0-9_-]{5,128}$/;
const cors={'access-control-allow-origin':ORIGIN,'access-control-allow-methods':'POST, OPTIONS','access-control-allow-headers':'authorization, apikey, content-type','access-control-max-age':'300'};
const common={'cache-control':'private, no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer','vary':'Origin'};
const response=(status,body,allowed=true)=>Response.json(body,{status,headers:{...common,...(allowed?cors:{})}});
const b64=v=>Buffer.from(v).toString('base64url');
export function signVideo(playbackId,keyId,privateKey,expires){
 if(!ID.test(playbackId)||!ID.test(keyId)||typeof privateKey!=='string'||privateKey.length>12000)throw Error('signer');
 const pem=privateKey.includes('-----BEGIN ')?privateKey:Buffer.from(privateKey,'base64').toString('utf8');
 const key=createPrivateKey(pem);
 if(key.asymmetricKeyType!=='rsa'||(key.asymmetricKeyDetails?.modulusLength??0)<2048)throw Error('signer');
 const input=b64(JSON.stringify({alg:'RS256',typ:'JWT',kid:keyId}))+'.'+b64(JSON.stringify({sub:playbackId,aud:'v',exp:expires}));
 return input+'.'+sign('RSA-SHA256',Buffer.from(input),key).toString('base64url');
}
export function makePlayback({projectUrl,anonKey,enabled=false,setupMode=false,tokenId,tokenSecret,keyId,privateKey,assetId,playbackId,title,fetcher=fetch,clock=Date.now}={}){
 return async req=>{
  if(req.headers.get('origin')!==ORIGIN)return response(403,{ok:false},false);
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers:{...common,...cors}});
  if(req.method!=='POST')return response(405,{ok:false});
  const auth=req.headers.get('authorization')??'';
  if(auth.length>8192||!/^Bearer [\w-]+\.[\w-]+\.[\w-]+$/.test(auth))return response(401,{ok:false});
  if(projectUrl!==PROJECT||!anonKey)return response(503,{ok:false,stage:'configuration'});
  let body;
  try{if(new URL(req.url).search||!/^application\/json(?:;|$)/.test(req.headers.get('content-type')??''))return response(400,{ok:false});const raw=await req.text();if(raw.length>200)return response(400,{ok:false});body=JSON.parse(raw);}catch{return response(400,{ok:false});}
  if(!body||Object.keys(body).sort().join(',')!=='action,id'||body.id!=='pilot'||!['info','play','setup','create-upload'].includes(body.action))return response(400,{ok:false});
  const headers={apikey:anonKey,authorization:auth,accept:'application/json','cache-control':'no-store'};
  const request=(u,opt)=>fetcher(u,{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(6000),...opt});
  async function verify(){
   const a=await request(PROJECT+'/auth/v1/user',{headers});if(a.status===401||a.status===403)return {status:401};if(!a.ok)throw Error('auth');
   const u=await a.json();if(!UUID.test(u?.id??'')||u.is_anonymous!==false)return {status:401};
   const own=await request(PROJECT+'/rest/v1/rpc/sb_is_owner',{method:'POST',headers:{...headers,'content-type':'application/json'},body:'{}'});if(!own.ok)throw Error('owner');if(await own.json()!==true)return {status:403};
   const p=await request(PROJECT+'/rest/v1/sb_profiles?'+new URLSearchParams({select:'id,account_status',id:'eq.'+u.id,limit:'2'}),{headers});if(!p.ok)throw Error('profile');const rows=await p.json();
   return Array.isArray(rows)&&rows.length===1&&rows[0].id===u.id&&rows[0].account_status==='active'?{status:200,uid:u.id}:{status:403};
  }
  let stage='authorization';
  try{
   const first=await verify();if(first.status!==200)return response(first.status,{ok:false});
   stage='credential-setup';
   if(!enabled||!ID.test(tokenId??'')||typeof tokenSecret!=='string'||tokenSecret.length<10||!ID.test(keyId??'')||!privateKey||(!setupMode&&(!ID.test(assetId??'')||!ID.test(playbackId??'')||typeof title!=='string'||!title.trim()||title.length>240)))return response(503,{ok:false,stage});
   const mux=async(path,body)=>{const r=await request('https://api.mux.com'+path,{method:body?'POST':'GET',headers:{authorization:'Basic '+Buffer.from(tokenId+':'+tokenSecret).toString('base64'),accept:'application/json',...(body?{'content-type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});if(!r.ok)throw Error('provider');const data=(await r.json())?.data;if(!data||typeof data!=='object')throw Error('provider');return data;};
   const ownerReply=async(status,value)=>{const last=await verify();return last.status!==200||last.uid!==first.uid?response(last.status===200?403:last.status,{ok:false}):response(status,value);};
   stage='development-scope';
   const identity=await mux('/system/v1/whoami');if(identity.environment_type!=='development'||identity.environment_id!==ENV||identity.organization_id!==ORG||!Array.isArray(identity.permissions)||!identity.permissions.includes('video:read')||identity.permissions.some(x=>!['video:read','video:write'].includes(x)))return response(503,{ok:false,stage});
   let targetAsset=assetId,targetPlayback=playbackId,targetTitle=title;
   const setup=['setup','create-upload'].includes(body.action);
   if(setup&&!setupMode)return response(403,{ok:false});
   if(setupMode){
    // This environment is dedicated to one test. Fail closed if any other upload or a duplicate exists.
    stage='test-upload';
    const uploads=await mux('/video/v1/uploads?limit=20&page=1');
    if(!Array.isArray(uploads)||uploads.length>1)return response(503,{ok:false,stage:'upload-inventory'});
    const validUpload=u=>ID.test(u?.id??'')&&(u.test===true||u.new_asset_settings?.test===true)&&u.test!==false&&u.new_asset_settings?.test!==false&&u.new_asset_settings?.passthrough===TAG&&Array.isArray(u.new_asset_settings?.playback_policies)&&u.new_asset_settings.playback_policies.join(',')==='signed'&&u.cors_origin===ORIGIN;
    let upload=uploads[0];
    if(upload){if(!ID.test(upload.id??''))return response(503,{ok:false,stage});upload=await mux('/video/v1/uploads/'+upload.id);}
    if(upload&&!validUpload(upload))return response(503,{ok:false,stage});
    if(body.action==='create-upload'){
     if(!identity.permissions.includes('video:write'))return response(403,{ok:false});
     if(!upload){
      const last=await verify();if(last.status!==200||last.uid!==first.uid)return response(403,{ok:false});
      // No caller-controlled metadata, URL, policy or quality. Explicit test flag at both accepted levels.
      upload=await mux('/video/v1/uploads',{cors_origin:ORIGIN,timeout:600,test:true,new_asset_settings:{test:true,playback_policies:['signed'],video_quality:'basic',passthrough:TAG,meta:{title:PILOT_TITLE,external_id:TAG}}});
     }
     if(!validUpload(upload)||upload.status!=='waiting'||typeof upload.url!=='string')return response(503,{ok:false,stage:'upload-already-created'});
     const u=new URL(upload.url);if(u.protocol!=='https:'||u.username||u.password||u.port||u.hash||!(u.hostname==='storage.googleapis.com'||u.hostname.endsWith('.mux.com')))return response(503,{ok:false,stage});
     return await ownerReply(200,{ok:true,status:'waiting',uploadUrl:upload.url});
    }
    if(!upload||upload.status==='waiting'){
     if(body.action==='setup')return await ownerReply(200,{ok:true,status:upload?'waiting':'needs-upload',title:PILOT_TITLE});
     return response(503,{ok:false,stage:'needs-upload'});
    }
    if(upload.status!=='asset_created'||!ID.test(upload.asset_id??''))return response(503,{ok:false,stage:'upload-not-ready'});
    targetAsset=upload.asset_id;targetTitle=PILOT_TITLE;
    if(assetId&&assetId!==targetAsset)return response(503,{ok:false,stage:'asset-pin'});
   }
   stage='signed-test-asset';
   const asset=await mux('/video/v1/assets/'+targetAsset);
   if(asset.status==='preparing'&&setupMode)return body.action==='setup'?await ownerReply(200,{ok:true,status:'processing',title:PILOT_TITLE}):response(503,{ok:false,stage:'processing'});
   if(setupMode){
    if(asset.passthrough!==TAG||!ID.test(asset.playback_ids?.[0]?.id??''))return response(503,{ok:false,stage});
    targetPlayback=asset.playback_ids[0].id;
    if(playbackId&&playbackId!==targetPlayback)return response(503,{ok:false,stage:'playback-pin'});
   }
   if(asset.id!==targetAsset||asset.status!=='ready'||asset.test!==true||!Number.isFinite(asset.duration)||asset.duration<=0||asset.duration>10.1||!Array.isArray(asset.playback_ids)||asset.playback_ids.length!==1||asset.playback_ids[0].policy!=='signed'||asset.playback_ids[0].id!==targetPlayback)return response(503,{ok:false,stage});
   if(body.action==='setup')return await ownerReply(200,{ok:true,status:'ready',title:targetTitle,duration:asset.duration});
   stage='signing-key';
   // The one existing credential is Video-only. System signing-key management is not required:
   // sign with the dedicated private key, and have Mux itself authenticate the manifest on Play.
   const expires=Math.floor(clock()/1000)+60;const jwt=signVideo(targetPlayback,keyId,privateKey,expires);
   const stream='https://stream.mux.com/'+targetPlayback+'.m3u8?token='+jwt;
   if(body.action==='play'){
    stage='signed-manifest';
    async function manifest(url){
     for(let i=0;i<4;i++){
      const u=new URL(url);
      if(u.protocol!=='https:'||u.username||u.password||u.port||u.hash||!(u.hostname==='stream.mux.com'||u.hostname.endsWith('.mux.com')))throw Error('provider redirect');
      const r=await request(u.href,{redirect:'manual',headers:{accept:'application/vnd.apple.mpegurl, application/x-mpegURL, text/plain'}});
      if([301,302,303,307,308].includes(r.status)){const location=r.headers.get('location');await r.body?.cancel();if(!location)throw Error('provider redirect');url=new URL(location,u).href;continue;}
      return r;
     }
     throw Error('provider redirect');
    }
    const unsigned=await manifest('https://stream.mux.com/'+targetPlayback+'.m3u8');
    await unsigned.body?.cancel();
    if(![401,403,404].includes(unsigned.status))return response(503,{ok:false,stage:'unsigned-denial'});
    const signed=await manifest(stream);
    if(!signed.ok){await signed.body?.cancel();return response(503,{ok:false,stage});}
    const reader=signed.body?.getReader();
    if(!reader)return response(503,{ok:false,stage});
    const chunk=await reader.read();await reader.cancel();
    if(!chunk.value||!new TextDecoder().decode(chunk.value.slice(0,100)).trimStart().startsWith('#EXTM3U'))return response(503,{ok:false,stage});
   }
   stage='authorization';
   const last=await verify();if(last.status!==200||last.uid!==first.uid)return response(last.status===200?403:last.status,{ok:false});
   if(body.action==='play'&&expires*1000-clock()<10000)return response(503,{ok:false,stage:'playback-expired'});
   const result={ok:true,id:'pilot',title:targetTitle.trim(),duration:asset.duration};
   return response(200,body.action==='info'?result:{...result,expires,stream});
  }catch{return response(503,{ok:false,stage});}
 };
}
