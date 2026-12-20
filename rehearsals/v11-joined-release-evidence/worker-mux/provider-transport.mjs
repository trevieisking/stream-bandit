// Server-only Mux transport for the V11 isolated test. No real credentials in fixtures.
import {makeUploadTarget,validPinnedMuxUploadOrigin} from './upload-target.mjs';
const API='https://api.mux.com';
const muxId=/^[A-Za-z0-9]{5,128}$/;
const uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
function err(){return Error('Isolated Mux operation failed');}
async function readResponse(r){
 if(!r.ok||!r.body||!/^application\/json(?:;|$)/i.test(r.headers.get('content-type')??''))throw err();
 const size=r.headers.get('content-length');
 if(size&&(!/^\d+$/.test(size)||Number(size)>65536))throw err();
 const reader=r.body.getReader();let n=0;const chunks=[];
 try{
  for(;;){const {done,value}=await reader.read();if(done)break;
   if((n+=value.length)>65536){await reader.cancel();throw err();}chunks.push(value);
  }
  const bytes=new Uint8Array(n);let offset=0;
  for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}
  const envelope=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
  if(!envelope?.data||typeof envelope.data!=='object'||Array.isArray(envelope.data))throw err();
  return envelope.data;
 }finally{reader.releaseLock();}
}
export function makeIsolatedMuxTransport({
 enabled=false,isolatedUseReviewed=false,expectedEnvironmentId,expectedOrganizationId,blockedEnvironmentIds=[],
 expectedPermissions=[],origin,fixtureSlot,uploadBucket,approvedMuxUploadOrigin=null,approvedClipDigest,tokenId,tokenSecret,
 signing,fetcher=fetch,now=Date.now
}){
 const verifiedOrigin=(()=>{try{const u=new URL(origin);return u.protocol==='https:'&&u.origin===origin;}catch{return false;}})();
 const verifiedDestination=approvedMuxUploadOrigin===null?fetcher!==fetch:validPinnedMuxUploadOrigin(approvedMuxUploadOrigin);
 const valid=enabled===true&&isolatedUseReviewed===true&&verifiedOrigin&&verifiedDestination&&uuid.test(fixtureSlot??'')&&
  muxId.test(expectedEnvironmentId??'')&&muxId.test(expectedOrganizationId??'')&&Array.isArray(blockedEnvironmentIds)&&blockedEnvironmentIds.length>0&&
  !blockedEnvironmentIds.includes(expectedEnvironmentId)&&Array.isArray(expectedPermissions)&&expectedPermissions.includes('video:read')&&
  expectedPermissions.every(p=>typeof p==='string'&&/^video:[a-z]+$/.test(p))&&
  /^[a-zA-Z0-9_-]{10,256}$/.test(tokenId??'')&&/^[a-zA-Z0-9_+\/=-]{12,512}$/.test(tokenSecret??'')&&
  /^video-storage-[a-z0-9-]+-uploads$/.test(uploadBucket??'')&&/^[a-f0-9]{64}$/.test(approvedClipDigest??'')&&
  signing?.environmentId===expectedEnvironmentId&&typeof signing?.signPlaybackId==='function';
 const auth=valid?'Basic '+btoa(tokenId+':'+tokenSecret):null;
 const urls=new Map();
 async function api(path,method='GET',body){
  if(!valid)throw err();
  try{
   const r=await fetcher(API+path,{method,redirect:'error',cache:'no-store',signal:AbortSignal.timeout(8000),
     headers:{authorization:auth,accept:'application/json',...(body?{'content-type':'application/json'}:{})},
     ...(body?{body:JSON.stringify(body)}:{})});
   return await readResponse(r);
  }catch{throw err();}
 }
 async function verifiedTestMode(){
  if(!valid)return false;
  try{
   const d=await api('/system/v1/whoami');
   return d.environment_type==='development'&&d.environment_id===expectedEnvironmentId&&d.organization_id===expectedOrganizationId&&
    Array.isArray(d.permissions)&&JSON.stringify([...d.permissions].sort())===JSON.stringify([...expectedPermissions].sort());
  }catch{return false;}
 }
 const target=makeUploadTarget({bucket:uploadBucket,approvedMuxUploadOrigin});
 async function create(options){
  const expected={timeout:60,cors_origin:origin,test:true,new_asset_settings:{
   test:true,playback_policies:['signed'],video_quality:'basic',passthrough:fixtureSlot}};
  // The actual provider request is the fixed server object, not the supplied object.
  if(JSON.stringify(options)!==JSON.stringify(expected)||!await verifiedTestMode())throw err();
  const created=await api('/video/v1/uploads','POST',expected);
  // No bytes leave the server unless Mux confirms the free, signed-only receipt.
  const received=created.new_asset_settings;
  if(created.status!=='waiting'||created.cors_origin!==origin||created.timeout!==60||
     (created.test!==true&&received?.test!==true)||created.test===false||received?.test===false||
     !Array.isArray(received?.playback_policies)||received.playback_policies.length!==1||
     received.playback_policies[0]!=='signed'||received.passthrough!==fixtureSlot||
     !muxId.test(created.id??'')||!target(created.url,created.id))throw err();
  urls.clear();
  urls.set(created.url,{id:created.id,until:now()+45000});
  return created;
 }
 async function transfer({url,body,contentType,redirect}={}){
  const permit=urls.get(url);
  if(!permit||now()>=permit.until||!target(url,permit.id)||contentType!=='video/mp4'||redirect!=='error'||
     !(body instanceof Uint8Array)||body.length<1||body.length>512*1024)return false;
  // Copy the bytes so callers cannot modify them while the digest is pending.
  const clip=new Uint8Array(body);
  const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',clip));
  const digest=Array.from(hash,b=>b.toString(16).padStart(2,'0')).join('');
  // Recheck after Web Crypto yields, then consume synchronously before PUT.
  if(digest!==approvedClipDigest||urls.get(url)!==permit||now()>=permit.until)return false;
  urls.delete(url);
  if(!await verifiedTestMode())return false;
  try{
   const r=await fetcher(url,{method:'PUT',body:clip,headers:{'content-type':'video/mp4'},
    redirect:'error',cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(12000)});
   return [200,201,204].includes(r.status);
  }catch{return false;}
 }
 const read=async (type,id)=>{
  if(!muxId.test(id??'')||!await verifiedTestMode())throw err();
  return api('/video/v1/'+type+'/'+id);
 };
 return {verifiedTestMode,create,transfer,
  readUpload:id=>read('uploads',id),readAsset:id=>read('assets',id),
  async readSigningKey(id){
   if(!muxId.test(id??'')||!await verifiedTestMode())throw err();
   const meta=await api('/system/v1/signing-keys/'+id);
   if(meta.id!==id)throw err();
   return {id};
  },
  async sign(id,options){
   if(!muxId.test(id??'')||options?.type!=='video'||options?.expiration!=='60s'||!await verifiedTestMode())throw err();
   try{return await signing.signPlaybackId(id,{type:'video',expiration:'60s'});}catch{throw err();}
  }
 };
}
