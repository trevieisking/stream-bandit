import {readAccount,validSection} from './read-account.mjs';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';

const uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const PAGE=50, IMAGE_LIMIT=5*1024*1024;
const imageTypes=new Set(['image/png','image/jpeg','image/webp']);
const posterPath=/^\/storage\/v1\/object\/public\/stream-bandit-images\/(?:[A-Za-z0-9_.~-]+\/)*[A-Za-z0-9_.~-]+\.(?:png|jpe?g|webp)$/i;
function knownPoster(value,origin){
 if(typeof value!=='string'||value.length>700)return null;
 try{
  const u=new URL(value);
  return u.origin===origin&&!u.username&&!u.password&&!u.search&&!u.hash&&posterPath.test(u.pathname)?u:null;
 }catch{return null;}
}
async function readImage(r){
 const type=r.headers.get('content-type')?.split(';')[0].trim(), header=r.headers.get('content-length');
 if(!r.ok||!imageTypes.has(type)||!r.body||(header&&(!/^\d+$/.test(header)||Number(header)>IMAGE_LIMIT)))return null;
 const reader=r.body.getReader(), chunks=[];let length=0;
 try{
  while(true){
   const {done,value}=await reader.read();if(done)break;
   length+=value.length;if(length>IMAGE_LIMIT){await reader.cancel();return null;}
   chunks.push(Buffer.from(value));
  }
 }finally{reader.releaseLock();}
 const bytes=Buffer.concat(chunks,length);
 const valid=type==='image/png'?bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])):
  type==='image/jpeg'?bytes[0]===0xff&&bytes[1]===0xd8&&bytes[2]===0xff:
  bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP';
 return valid?{bytes,type}:null;
}
const files={'/':'index.html','/library':'index.html','/app.js':'app.js','/style.css':'style.css'};
const types={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8'};
const clean=(value,limit)=>typeof value==='string'?value.trim().slice(0,limit):'';
export function makeLibrary({provider,key,transport=fetch}){
 const base=new URL(provider);
 if(!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(base.origin)||base.href!==base.origin+'/'||!/^sb_publishable_[\w-]+$/.test(key))throw Error('Expected a Supabase public project and publishable key.');
 function send(res,code,body,type='application/json; charset=utf-8'){
   res.writeHead(code,{'content-type':type,'cache-control':'no-store, private, max-age=0','vary':'Authorization',
     'content-security-policy':"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' blob:; connect-src 'self' "+base.origin+"; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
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
   const section=url.pathname.startsWith('/api/account/')?url.pathname.slice(13):null;
   const selectedList=url.searchParams.get('list');
   const listSections=section==='playlists'||section==='collections';
   const joined=validSection(section)&&[...url.searchParams.keys()].every(k=>k==='page'||k==='list')&&
    url.searchParams.getAll('page').length<=1&&url.searchParams.getAll('list').length<=1&&
    (selectedList===null||(listSections&&uuid.test(selectedList)));
   const continuing=url.pathname==='/api/continue'&&!url.search;
   const posterId=url.pathname.startsWith('/api/poster/')?url.pathname.slice('/api/poster/'.length):null;
   if(posterId!==null?(!uuid.test(posterId)||!!url.search):
    (!continuing&&!joined&&(url.pathname!=='/api/library'||[...url.searchParams].some(([k])=>k!=='page')||url.searchParams.getAll('page').length>1)))return stop(res,404);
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
   if(joined){
    return send(res,200,await readAccount((path,params)=>upstream(token,path,params),id,section,page,selectedList));
   }
   if(continuing){
    // Reuse account-scoped V7 watch progress. No writes and no owner override.
    const progress=await upstream(token,'/rest/v1/sb_watch_progress',{
     select:'user_id,movie_id,progress_seconds',user_id:'eq.'+id,finished:'eq.false',
     progress_seconds:'gt.0',order:'last_watched_at.desc.nullslast,movie_id.asc',limit:50
    });
    if(!progress.ok||!Array.isArray(progress.data)||progress.data.length>50||progress.data.some(r=>r?.user_id!==id||!uuid.test(r.movie_id??'')))return stop(res,502);
    const positions=new Map();
    for(const r of progress.data){
     const n=typeof r.progress_seconds==='number'?r.progress_seconds:typeof r.progress_seconds==='string'&&/^\d+(?:\.\d+)?$/.test(r.progress_seconds)?Number(r.progress_seconds):NaN;
     if(Number.isFinite(n)&&n>0&&n<86400&&!positions.has(r.movie_id))positions.set(r.movie_id,n);
    }
    if(!positions.size)return send(res,200,{items:[]});
    const visible=await upstream(token,'/rest/v1/sb_movies',{select:'id,title,owner_id,status',
     id:'in.('+[...positions.keys()].join(',')+')',owner_id:'eq.'+id,status:'eq.published',limit:50});
    if(!visible.ok||!Array.isArray(visible.data)||visible.data.length>50||visible.data.some(x=>!positions.has(x?.id)||x.owner_id!==id||x.status!=='published'))return stop(res,502);
    const titles=new Map(visible.data.map(x=>[x.id,clean(x.title,180)||'Untitled']));
    return send(res,200,{items:[...positions].filter(([movie])=>titles.has(movie)).slice(0,10).map(([movie,seconds])=>({title:titles.get(movie),seconds}))});
   }
   if(posterId!==null){
    const result=await upstream(token,'/rest/v1/sb_movies',{
     select:'id,owner_id,status,thumbnail_url',id:'eq.'+posterId,owner_id:'eq.'+id,status:'eq.published',limit:2
    });
    const row=result.data?.[0];
    if(!result.ok||result.data?.length!==1||row?.id!==posterId||row.owner_id!==id||row.status!=='published')return stop(res,404);
    const candidate=knownPoster(row.thumbnail_url,base.origin);
    if(!candidate)return stop(res,404);
    // This is the approved public Storage bucket, not an arbitrary server-side URL.
    // Do not send the owner bearer to image requests or follow redirects.
    const r=await transport(candidate,{method:'GET',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(6000),headers:{accept:'image/png,image/jpeg,image/webp'}});
    const image=await readImage(r);if(!image)return stop(res,404);
    return send(res,200,image.bytes,image.type);
   }
   const records=await upstream(token,'/rest/v1/sb_movies',{
     select:'id,title,year,genres,owner_id,status,thumbnail_url',owner_id:'eq.'+id,status:'eq.published',
     order:'created_at.desc.nullslast,id.desc',offset:PAGE*page,limit:PAGE+1
   });
   if(!records.ok||!Array.isArray(records.data)||records.data.some(r=>r?.owner_id!==id||r.status!=='published'))return stop(res,502);
   // Project allowlisted text fields; there are no URLs, raw rows or provider identifiers in the response.
   const items=records.data.slice(0,PAGE).map(x=>({
    title:clean(x.title,180)||'Untitled',year:clean(x.year,10),
    poster:uuid.test(x.id??'')&&knownPoster(x.thumbnail_url,base.origin)?x.id:null,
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
