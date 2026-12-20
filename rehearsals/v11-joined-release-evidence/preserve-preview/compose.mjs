// Generic composition for an offline rehearsal. Keep the original preview on
// exact known paths, and expose no information from V11 on a closed build.
export function composePreview({assets, v11}) {
 const media = new Map([['/','text/html; charset=utf-8'],['/studio.css','text/css; charset=utf-8'],['/studio.mjs','text/javascript; charset=utf-8']]);
 const headers={'cache-control':'private, no-store','x-content-type-options':'nosniff','x-robots-tag':'noindex, nofollow'};
 const text=(request,message,status=404)=>new Response(request.method==='HEAD'?null:message,
  {status,headers:{...headers,'content-type':'text/plain; charset=utf-8'}});
 return {async fetch(request){
  const u=new URL(request.url);
  if(media.has(u.pathname)){
   if(!['GET','HEAD'].includes(request.method))return text(request,'Method not allowed.',405);
   return new Response(request.method==='HEAD'?null:assets[u.pathname],{headers:{...headers,'content-type':media.get(u.pathname)}});
  }
  if(u.pathname==='/v11'||u.pathname==='/v11/'){
   if(!['GET','HEAD'].includes(request.method))return text(request,'Method not allowed.',405);
   return text(request,'Stream Bandit V11 is locked for verification.',503);
  }
  if(u.pathname.startsWith('/v11/api/')&&v11)return v11.fetch(request);
  return text(request,'Not found.');
 }};
}
