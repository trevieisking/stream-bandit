const mount='/v11/account';
const originPattern=/^https:\/\/[a-z0-9]+\.supabase\.co$/;
const keyPattern=/^sb_publishable_[\w-]+$/;
export function mountAccountAssets({html,js,css}){
 if(!html.includes('href="/style.css"')||!html.includes('src="/app.js"')||
    !js.includes("fetch('/config'")||!js.includes("fetch('/api/library?page="))throw Error('Unexpected account build');
 return {
  html:html.replace('href="/style.css"','href="'+mount+'/style.css"').replace('src="/app.js"','src="'+mount+'/app.js"'),
  js:js.replaceAll("'/api/","'/v11/api/").replace("fetch('/config'","fetch('"+mount+"/config'"),css
 };
}
// The getHostVisitor callback must be backed by the trusted Site dispatch
// boundary. This module does not trust any incoming self-asserted identity.
export function makeAccountRoute({assets,provider,key,getHostVisitor,expectedOwner,api}){
 if(!originPattern.test(provider)||!keyPattern.test(key)||typeof getHostVisitor!=='function'||!expectedOwner)throw Error('Missing private account setup');
 const files=new Map([[mount,['text/html; charset=utf-8',assets.html]],[mount+'/',['text/html; charset=utf-8',assets.html]],
 [mount+'/app.js',['text/javascript; charset=utf-8',assets.js]],[mount+'/style.css',['text/css; charset=utf-8',assets.css]],
 [mount+'/config',['application/json; charset=utf-8',JSON.stringify({provider,key})]]]);
 const common={'cache-control':'private, no-store','x-content-type-options':'nosniff','x-robots-tag':'noindex, nofollow','referrer-policy':'no-referrer',
 'content-security-policy':"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' blob:; connect-src 'self' "+provider+"; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"};
 const deny=(status)=>new Response(null,{status,headers:common});
 return {async fetch(request){
  try{
   const u=new URL(request.url),isApi=u.pathname.startsWith('/v11/api/');
   if(!files.has(u.pathname)&&!isApi)return deny(404);
   if(!['GET','HEAD'].includes(request.method))return deny(405);
   if(await getHostVisitor(request)!==expectedOwner)return deny(404);
   if(isApi)return api.fetch(request);
   if(u.search)return deny(404);
   const [type,body]=files.get(u.pathname);
   return new Response(request.method==='HEAD'?null:body,{headers:{...common,'content-type':type}});
  }catch{return deny(503);}
 }};
}
