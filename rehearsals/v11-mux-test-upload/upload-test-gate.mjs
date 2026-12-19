// Separate, disabled-by-default test upload gate. No user-supplied provider or options.
const uid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const muxId=/^[A-Za-z0-9]{8,128}$/;
const headers={'cache-control':'no-store, private','referrer-policy':'no-referrer','vary':'Authorization'};
const no=(status)=>({status,body:{error:'The private upload test is unavailable.'},headers});
const okPolicy=p=>Array.isArray(p)&&p.length===1&&p[0]==='signed';
export function makeTestUpload({enabled=false,origin,verifyOwner,provider,slots,expectedOwner,fixtureSlot,uploadBucket,now=Date.now}){
 const valid=(()=>{try{
  const u=new URL(origin);
  return u.protocol==='https:'&&u.origin===origin&&uid.test(expectedOwner)&&uid.test(fixtureSlot)&&
   /^video-storage-[a-z0-9-]+-uploads$/.test(uploadBucket)&&
   typeof verifyOwner==='function'&&typeof provider?.verifiedTestMode==='function'&&
   typeof provider?.create==='function'&&typeof slots?.claim==='function'&&typeof slots?.complete==='function'&&typeof slots?.hold==='function';
 }catch{return false;}})();
 function checkUpload(result){
  if(!muxId.test(result?.id??'')||result.status!=='waiting'||result.timeout!==60||result.cors_origin!==origin||
     !okPolicy(result.new_asset_settings?.playback_policies)||
     result.new_asset_settings?.advanced_playback_policies?.length||result.new_asset_settings?.passthrough!==fixtureSlot||
     !(result.test===true||result.new_asset_settings?.test===true)||result.test===false||result.new_asset_settings?.test===false)return null;
  try{
   const u=new URL(result.url);
   const auth=u.searchParams.has('Signature')&&u.searchParams.has('Expires')||
     u.searchParams.has('X-Goog-Signature')&&u.searchParams.has('X-Goog-Expires');
   return u.origin==='https://storage.googleapis.com'&&!u.username&&!u.password&&!u.hash&&
      u.pathname==='/'+uploadBucket+'/'+result.id&&auth?u.href:null;
  }catch{return null;}
 }
 return async ({method,path,requestOrigin,bearer,body})=>{
  if(enabled!==true||!valid)return no(503);
  if(method!=='POST'||path!=='/api/test-upload'||requestOrigin!==origin||body!=='{}')return no(400);
  if(typeof bearer!=='string'||!/^Bearer [\w.-]{20,4200}$/.test(bearer))return no(401);
  const token=bearer.slice(7);
  const auth=async()=>{const a=await verifyOwner(token);return a?.id===expectedOwner&&a.role==='owner'&&a.active===true;};
  let claim;
  try{
   if(!await auth())return no(403);
   // Must use a trusted, scoped provider configuration asserted server-side.
   if(await provider.verifiedTestMode()!==true)return no(503);
   claim=await slots.claim({id:fixtureSlot,ownerId:expectedOwner});
   if(!claim)return no(409);
   if(!await auth()){await slots.hold(claim,'access-ended');return no(403);}
   const started=now();
   const result=await provider.create({timeout:60,cors_origin:origin,test:true,new_asset_settings:{
    test:true,playback_policies:['signed'],video_quality:'basic',passthrough:fixtureSlot
   }});
   const url=checkUpload(result);
   if(!url){await slots.hold(claim,'unverified-provider-response');return no(502);}
   // Store the provider handle for reconciliation; never store the signed URL.
   if(await slots.complete(claim,{uploadId:result.id,started})!==true)return no(502);
   if(!await auth())return no(403);
   if(now()-started>10000)return no(409);
   return {status:201,body:{url,expiresAt:started+60000},headers};
  }catch{
   if(claim)try{await slots.hold(claim,'unknown-result');}catch{}
   return no(502);
  }
 };
}
