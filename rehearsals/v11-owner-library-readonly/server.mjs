import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';

const uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const PAGE=50;
const files={'/':'index.html','/library':'index.html','/app.js':'app.js','/style.css':'style.css'};
const types={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8'};
const clean=(value,limit)=>typeof value==='string'?value.trim().slice(0,limit):'';
export function makeLibrary({provider,key,transport=fetch}){
 const base=new URL(provider);
 if(!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(base.origin)||base.href!==base.origin+'/'||!/^sb_publishable_[\w-]+$/.test(key))throw Error('Expected a Supabase public project and publishable key.');
 function send(res,code,body,type='application/json; charset=utf-8'){
   res.writeHead(code,{'content-type':type,'cache-control':'no-store, private, max-age=0','vary':'Authorization',
     'content-security-policy':"default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self' "+base.origin+"; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
     'x-content-type-options':'nosniff','x-robots-tag':'noindex, nofollow','referrer-policy':'no-referrer'});
   res.end(type.startsWith('application/json')?JSON.stringify(body):body);
 }
 const stop=(res,status)=>send(res,status,{error:'Private Library unavailable.'});
 async function upstream(token,path,params={},method='GET'){
   const url=new URL(path,base);
   for(const [k,v] of Object.entries(params))url.searchParams.set(k,v);
   const response=await transport(url,{method,redirect:'error',cache:'no-store',signal:AbortSignal.timeout(6000),
     headers:{apikey:key,authorization:'Bearer '+token,'accept':'application/json',...(method==='POST'?{'content-type':'application/json'}:{})},
     ...(method==='POST'?{body:'{}'}:{})});
   if(!response.ok)return {ok:false};
   return {ok:true,data:await response.json()};
 }
 return async (req,res)=>{
  try{
   if(req.method!=='GET')return stop(res,405);
   const url=new URL(req.url,'http://localhost');
   if(Object.hasOwn(files,url.pathname)){
    const name=files[url.pathname];
    return send(res,200,await readFile(new URL(name,import.meta.url)),types[name.split('.').at(-1)]);
   }
   if(url.pathname==='/config'&&!url.search)return send(res,200,{provider:base.origin,key});
   if(url.pathname!=='/api/library'||[...url.searchParams].some(([k])=>k!=='page')||url.searchParams.getAll('page').length>1)return stop(res,404);
   const token=(req.headers.authorization??'').match(/^Bearer ([\w.-]{20,4200})$/)?.[1];
   if(!token)return stop(res,401);
   const pageText=url.searchParams.get('page')??'0';
   if(!/^(0|[1-9][0-9]?)$/.test(pageText))return stop(res,400);
   const page=Number(pageText);
   const user=await upstream(token,'/auth/v1/user');
   if(!user.ok||!uuid.test(user.data?.id??''))return stop(res,401);
   const id=user.data.id;
   const profile=await upstream(token,'/rest/v1/sb_profiles',{id:'eq.'+id,select:'id,account_status',limit:2});
   if(!profile.ok||profile.data?.length!==1||profile.data[0].id!==id||profile.data[0].account_status!=='active')return stop(res,403);
   const owner=await upstream(token,'/rest/v1/rpc/sb_is_owner',{},'POST');
   if(!owner.ok||owner.data!==true)return stop(res,403);
   const records=await upstream(token,'/rest/v1/sb_movies',{
     select:'title,year,genres,owner_id,status',owner_id:'eq.'+id,status:'eq.published',
     order:'created_at.desc.nullslast,id.desc',offset:PAGE*page,limit:PAGE+1
   });
   if(!records.ok||!Array.isArray(records.data)||records.data.some(r=>r?.owner_id!==id||r.status!=='published'))return stop(res,502);
   // Project allowlisted text fields; there are no URLs, raw rows or provider identifiers in the response.
   const items=records.data.slice(0,PAGE).map(x=>({
    title:clean(x.title,180)||'Untitled',year:clean(x.year,10),
    genres:Array.isArray(x.genres)?x.genres.slice(0,8).map(g=>clean(g,32)).filter(Boolean):[]
   }));
   return send(res,200,{items,page,hasNext:records.data.length>PAGE&&page<99});
  }catch{return stop(res,502);}
 };
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const port=Number(process.env.PORT||4174);
 createServer(makeLibrary({provider:process.env.SB_URL,key:process.env.SB_PUBLISHABLE_KEY})).listen(port,'127.0.0.1',()=>console.log('Private V11 Library on http://localhost:'+port));
}
