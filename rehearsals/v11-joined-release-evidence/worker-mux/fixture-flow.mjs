import {makeTestUpload} from './upload-test-gate.mjs';
const id=/^[a-zA-Z0-9]{8,128}$/;
const headers={'cache-control':'no-store, private','referrer-policy':'no-referrer','vary':'Authorization'};
const out=(status,body={})=>({status,body,headers});
function requestOk(r,origin,path){return r.path===path&&r.method==='POST'&&r.requestOrigin===origin&&r.body==='{}';}
export function makeFixtureFlow(options){
 const {enabled=false,origin,provider,verifyOwner,expectedOwner,fixtureSlot,slots,fixture,approvedDigest,now=Date.now,makePlaybackGuard}=options;
 // Capture a private copy of the trusted generated file. Never take a file from the HTTP request.
 const bytes=fixture instanceof Uint8Array&&fixture.length>0&&fixture.length<=512*1024?new Uint8Array(fixture):null;
 const configured=enabled===true&&bytes&&bytes.length>0&&bytes.length<=512*1024&&
  /^[a-f0-9]{64}$/.test(approvedDigest??'')&&
  typeof slots?.readIssued==='function'&&typeof provider?.transfer==='function'&&typeof provider?.readUpload==='function'&&
  typeof provider?.readAsset==='function'&&typeof provider?.sign==='function'&&typeof makePlaybackGuard==='function';
 const verifiedBytes=configured?crypto.subtle.digest('SHA-256',bytes)
  .then(x=>Array.from(new Uint8Array(x),byte=>byte.toString(16).padStart(2,'0')).join('')===approvedDigest,()=>false):Promise.resolve(false);
 const begin=makeTestUpload(options);
 const auth=async (access)=>{
  const x=await verifyOwner(access);
  return x?.id===expectedOwner&&x.role==='owner'&&x.active===true;
 };
 return async r=>{
  if(!await verifiedBytes)return out(503);
  const submit=requestOk(r,origin,'/api/fixture-transfer'),play=requestOk(r,origin,'/api/fixture-playback');
  if(!submit&&!play)return out(400);
  const access=typeof r.bearer==='string'?r.bearer.match(/^Bearer ([\w.-]{20,4200})$/)?.[1]:null;
  if(!access)return out(401);
  try{
   if(!await auth(access))return out(403);
   if(await provider.verifiedTestMode()!==true)return out(503);
   if(submit){
    const allocation=await begin({...r,path:'/api/test-upload'});
    if(allocation.status!==201)return out(allocation.status);
    if(!await auth(access)||allocation.body.expiresAt-now()<10000)return out(403);
    // Do not expose the upload URL to the application, browser or receipt.
    if(await provider.transfer({url:allocation.body.url,body:new Uint8Array(bytes),contentType:'video/mp4',redirect:'error'})!==true)return out(502);
    return out(202,{state:'processing'});
   }
   const receipt=await slots.readIssued({id:fixtureSlot,ownerId:expectedOwner});
   if(!id.test(receipt?.uploadId??''))return out(409);
   const upload=await provider.readUpload(receipt.uploadId);
   if(upload?.id!==receipt.uploadId||upload.new_asset_settings?.passthrough!==fixtureSlot||
     upload.test===false||upload.new_asset_settings?.test===false||
     !(upload.test===true||upload.new_asset_settings?.test===true)||
     upload.new_asset_settings?.playback_policies?.length!==1||upload.new_asset_settings.playback_policies[0]!=='signed'||
     upload.new_asset_settings?.advanced_playback_policies?.length)return out(409);
   if(upload.status==='waiting')return out(202,{state:'processing'});
   if(upload.status!=='asset_created'||!id.test(upload.asset_id??''))return out(409);
   const asset=await provider.readAsset(upload.asset_id);
   if(asset?.id!==upload.asset_id||asset.passthrough!==fixtureSlot||asset.test!==true||
      (asset.upload_id!=null&&asset.upload_id!==receipt.uploadId))return out(409);
   if(asset.status==='preparing')return out(202,{state:'processing'});
   if(asset.status!=='ready'||!Number.isFinite(asset.duration)||asset.duration<=0||asset.duration>10||
     asset.playback_ids?.length!==1||asset.playback_ids[0]?.policy!=='signed'||!id.test(asset.playback_ids[0]?.id??''))return out(409);
   const protect=makePlaybackGuard({enabled:true,origin,assetId:asset.id,expectedPlaybackId:asset.playback_ids[0].id,now,
    verifyActiveOwner:auth,mux:{video:{assets:{retrieve:async candidate=>candidate===asset.id?asset:null}},jwt:{signPlaybackId:(...args)=>provider.sign(...args)}}});
   const result=await protect({...r,path:'/api/test-playback'});
   if(result.status!==200)return out(result.status);
   return await auth(access)?out(200,result.body):out(403);
  }catch{return out(502);}
 };
}
