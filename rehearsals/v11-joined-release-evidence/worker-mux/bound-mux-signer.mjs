// Draft server-only adapter. Use the official SDK to format and sign Mux JWTs.
import Mux from '@mux/ts';

const id=/^[a-zA-Z0-9]{5,128}$/;
const idOk=value=>typeof value==='string'&&id.test(value);
const unavailable=()=>new Error('V11 playback signer unavailable.');

export function makeBoundMuxSigner({
 enabled=false,environmentId,keyId,privateKey,
 verifyDevelopmentScope,readSigningKey,verifyCurrentTestPlayback
}={}){
 const valid=enabled===true&&idOk(environmentId)&&idOk(keyId)&&
   typeof privateKey==='string'&&privateKey.length>=500&&privateKey.length<=12000&&
   typeof verifyDevelopmentScope==='function'&&typeof readSigningKey==='function'&&
   typeof verifyCurrentTestPlayback==='function';
 // The standalone SDK is used only for signing. It cannot make API calls.
 const local=valid?new Mux({tokenId:null,tokenSecret:null,authorizationToken:null,
    jwtSigningKey:null,jwtPrivateKey:null,fetch:async()=>{throw unavailable();}}):null;
 let parsed;
 const sdkOptions={type:'video',expiration:'60s',keyId,keySecret:privateKey};
 function checkLocalKey(){
  // This token is never returned and does not name a real playback asset.
  return parsed??=local.jwt.signPlaybackId('V11IsolatedSignerFormatCheck',sdkOptions)
    .then(()=>true,()=>false);
 }
 async function verifyBinding(){
  if(!local)return false;
  try{
   if(!await checkLocalKey()||await verifyDevelopmentScope(environmentId)!==true)return false;
   const meta=await readSigningKey(keyId);
   return meta?.id===keyId&&await verifyDevelopmentScope(environmentId)===true;
  }catch{return false;}
 }
 return Object.freeze({
  environmentId,
  verifyBinding,
  async signPlaybackId(playbackId,config){
   if(!idOk(playbackId)||config?.type!=='video'||config?.expiration!=='60s'||
      !await verifyBinding())throw unavailable();
   try {
    if(await verifyCurrentTestPlayback(playbackId)!==true)throw unavailable();
    const token=await local.jwt.signPlaybackId(playbackId,sdkOptions);
    if(await verifyCurrentTestPlayback(playbackId)!==true)throw unavailable();
    return token;
   }catch{throw unavailable();}
  }
 });
}

// Wire this wrapper in before the one-slot gate. No remote upload is allowed
// unless both the exact transport and the scoped signer are ready.
export function makeSignerCheckedTransport({transport,signer}={}){
 const verifiedTestMode=async()=>{
  try{
   return await transport?.verifiedTestMode()===true&&await signer?.verifyBinding()===true;
  }catch{return false;}
 };
 const requireReady=async()=>{
  if(!await verifiedTestMode())throw unavailable();
 };
 return Object.freeze({
  verifiedTestMode,
  async create(options){await requireReady();return transport.create(options);},
  async transfer(options){await requireReady();return transport.transfer(options);},
  async readUpload(id){await requireReady();return transport.readUpload(id);},
  async readAsset(id){await requireReady();return transport.readAsset(id);},
  async sign(id,options){await requireReady();return signer.signPlaybackId(id,options);}
 });
}
