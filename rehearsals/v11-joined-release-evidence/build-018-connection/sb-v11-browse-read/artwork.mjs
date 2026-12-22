// Only existing public Stream Bandit Storage image objects are eligible.
// No signed URLs, arbitrary external origins, redirects, private buckets or video URLs.
const ORIGIN='https://xzxqfrvqdgkzwujbkdbk.supabase.co';
const PREFIX=ORIGIN+'/storage/v1/object/public/stream-bandit-images/';
export function publicArtwork(value){
 if(typeof value!=='string'||value.length>2048||!value.startsWith(PREFIX)||/[?#\\\u0000-\u0020\u007f]/.test(value))return '';
 try{
  const tail=value.slice(PREFIX.length);
  if(!tail||!tail.split('/').every(segment=>{
   if(!segment)return false;
   const decoded=decodeURIComponent(segment);
   return decoded!=='.'&&decoded!=='..'&&!/[\\/\u0000-\u001f\u007f?#%]/.test(decoded);
  })||!(/\.(jpg|jpeg|png|webp|avif)$/i.test(decodeURIComponent(tail))))return '';
  const u=new URL(value);
  if(u.origin!==ORIGIN||u.username||u.password||u.search||u.hash||u.href!==value||!u.pathname.startsWith('/storage/v1/object/public/stream-bandit-images/'))return '';
  return value;
 }catch{return '';}
}
