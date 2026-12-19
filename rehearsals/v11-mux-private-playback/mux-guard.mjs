// Dedicated V11 rehearsal only. The caller must supply the authenticated
// server owner check and a trusted SDK instance from a disposable Mux environment.
const providerID=/^[A-Za-z0-9]{8,128}$/;
const unavailable=(status)=>({status,body:{error:'Private test playback is unavailable.'},headers:{'cache-control':'no-store, private','referrer-policy':'no-referrer'}});
export function makeMuxRehearsal({verifyActiveOwner,mux,assetId,expectedPlaybackId,origin,enabled=false,now=Date.now}){
 const validOrigin=(()=>{try{const u=new URL(origin);return u.protocol==='https:'&&u.origin===origin;}catch{return false;}})();
 const configured=enabled===true&&validOrigin&&providerID.test(assetId??'')&&providerID.test(expectedPlaybackId??'')&&
    typeof verifyActiveOwner==='function'&&typeof mux?.video?.assets?.retrieve==='function'&&typeof mux?.jwt?.signPlaybackId==='function';
 return async function issue({method,requestOrigin,bearer,path,body}){
  if(!configured)return unavailable(503);
  if(path!=='/api/test-playback'||method!=='POST'||requestOrigin!==origin||
     typeof body!=='string'||body.trim()!=='{}')return unavailable(400);
  if(typeof bearer!=='string'||!/^Bearer [\w.-]{20,4200}$/.test(bearer))return unavailable(401);
  try{
   const accessToken=bearer.slice(7);
   if(await verifyActiveOwner(accessToken)!==true)return unavailable(403);
   const referenced=await mux.video.assets.retrieve(assetId);
   if(referenced?.id!==assetId||referenced.test!==true||referenced.status!=='ready'||
      !Number.isFinite(referenced.duration)||referenced.duration<=0||referenced.duration>10||
      !Array.isArray(referenced.playback_ids)||referenced.playback_ids.length!==1||
      referenced.playback_ids[0]?.id!==expectedPlaybackId||referenced.playback_ids[0]?.policy!=='signed')
    return unavailable(409);
   // Recheck current access after the provider round trip, immediately before issuing a short lease.
   if(await verifyActiveOwner(accessToken)!==true)return unavailable(403);
   const started=now();
   const token=await mux.jwt.signPlaybackId(expectedPlaybackId,{type:'video',expiration:'60s'});
   if(typeof token!=='string'||!token||token.length>6500)return unavailable(502);
   const url=new URL('https://stream.mux.com/'+expectedPlaybackId+'.m3u8');
   url.searchParams.set('token',token);
   return {status:200,body:{url:url.href,expiresAt:started+60000},
    headers:{'cache-control':'no-store, private','referrer-policy':'no-referrer'}};
  }catch{return unavailable(502);}
 };
}
