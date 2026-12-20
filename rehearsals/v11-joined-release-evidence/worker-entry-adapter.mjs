// Private rehearsal only. Composition and authorization to open routes stay
// server-side; this adapter does not add APIs to connect providers or issue tokens.
export function makeV11Worker({services}) {
 if(typeof services?.handleLibrary!=='function')throw new TypeError('Missing V11 service');
 const safe=(status)=>new Response('{"error":"Private Library unavailable."}',{status,headers:{
  'content-type':'application/json; charset=utf-8','cache-control':'no-store, private, max-age=0',
  'vary':'Authorization','x-content-type-options':'nosniff','x-robots-tag':'noindex, nofollow'}});
 return Object.freeze({async fetch(request){
  try{
   const url=new URL(request.url);
   if(url.protocol!=='https:')return safe(400);
   const route=url.pathname;
   if(!/^\/v11\/api\/(library|continue|account\/[a-z-]+|poster\/[a-fA-F0-9-]{36})$/.test(route))return safe(404);
   if(request.method!=='GET')return safe(405);
   const auth=request.headers.get('authorization')??'';
   if(!/^Bearer [\w.-]{20,4200}$/.test(auth))return safe(401);
   let reply, ended=false;
   await services.handleLibrary({url:route.slice(4)+url.search,method:'GET',headers:{authorization:auth}},{
    writeHead(status, headers){if(reply||ended)throw Error();reply={status,headers};},
    end(body){if(!reply||ended)throw Error();reply.body=body;ended=true;}
   });
   if(!ended||!reply||!Number.isInteger(reply.status)||reply.status<200||reply.status>599)return safe(503);
   const headers=new Headers(reply.headers);
   if(headers.has('set-cookie')||headers.has('location'))return safe(503);
   headers.set('cache-control','no-store, private, max-age=0');
   headers.set('vary','Authorization');
   headers.set('x-content-type-options','nosniff');
   headers.set('x-robots-tag','noindex, nofollow');
   return new Response(reply.body,{status:reply.status,headers});
  }catch{return safe(503);}
 }});
}
