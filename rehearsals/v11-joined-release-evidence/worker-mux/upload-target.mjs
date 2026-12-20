// A configured Mux origin must be confirmed for this isolated environment.
// Never infer a trusted destination from the incoming browser or accept a wildcard.
const reserved=new Set(['api.mux.com','stream.mux.com','image.mux.com','dashboard.mux.com','www.mux.com','docs.mux.com']);
const exactMuxOrigin=/^https:\/\/(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+mux\.com$/;
const legacy='https://storage.googleapis.com';
export function validPinnedMuxUploadOrigin(value){
 return typeof value==='string'&&exactMuxOrigin.test(value)&&!reserved.has(value.slice(8));
}
export function makeUploadTarget({bucket,approvedMuxUploadOrigin=null}={}){
 const hasLegacy=/^video-storage-[a-z0-9-]+-uploads$/.test(bucket??'');
 let pinned=legacy;
 if(approvedMuxUploadOrigin!==null){
  if(!validPinnedMuxUploadOrigin(approvedMuxUploadOrigin))return ()=>null;
  pinned=approvedMuxUploadOrigin;
 }
 function signedPair(params,a,b){
  return params.getAll(a).length===1&&params.getAll(b).length===1&&Boolean(params.get(a))&&
    /^\d{1,15}$/.test(params.get(b));
 }
 return (url,id)=>{
  if(!hasLegacy||typeof id!=='string'||!(/^[a-zA-Z0-9]{8,128}$/.test(id))||
     typeof url!=='string'||!url.startsWith('https://')||url.length>12000)return null;
  try{
   const u=new URL(url);
   if(u.href!==url||u.origin!==pinned||u.username||u.password||u.hash||u.pathname!=='/'+bucket+'/'+id)return null;
   const q=u.searchParams;
   if(!signedPair(q,'Signature','Expires')&&!signedPair(q,'X-Goog-Signature','X-Goog-Expires'))return null;
   return u.href;
  }catch{return null;}
 };
}
