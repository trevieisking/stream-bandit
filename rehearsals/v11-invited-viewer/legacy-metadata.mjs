import {createHash} from 'node:crypto';
const expected={
 library:'c174af0dca204a99203bce4f029bad0bfb060c25',
 resume:'0ca4c6441e64afb4f464451c0f0f3faf95ee4d91'
};
export function renderProtectedLegacyShell(raw,view){
 if(!Object.hasOwn(expected,view)||!Buffer.isBuffer(raw))throw Error('Unexpected legacy shell');
 const actual=createHash('sha1').update('blob '+raw.length+'\0').update(raw).digest('hex');
 if(actual!==expected[view])throw Error('Expected pinned V7 source bytes.');
 const source=raw.toString('utf8').replace(/<script\b[\s\S]*?<\/script\s*>/gi,'')
  .replace(/<link\b[^>]*>/gi,m=>/rel=["']stylesheet["']/.test(m)?'':m)
  .replace(/<\/?(?:iframe|object|embed)\b[^>]*>/gi,'');
 if(!source.includes('id="grid"')||!source.includes('id="status"'))throw Error('Missing expected legacy controls');
 return source.replace(/<\/body>/i,
  '<p id="protectedMeta" data-view="'+view+'">Protected catalogue rehearsal. Playback and account changes are paused here.</p><script type="module" src="/protected-legacy-client.mjs"></script></body>');
}
const uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const clean=(value,n)=>typeof value==='string'?value.trim().slice(0,n):'';
const output=(status,body={})=>({status,body});
const project=(row)=>{
 if(!uuid.test(row?.id??'')||!clean(row.title,120))throw Error('Invalid metadata row');
 return {id:row.id,title:clean(row.title,120),year:Number.isInteger(row.year)&&row.year>=1900&&row.year<=2100?row.year:null,
  genres:Array.isArray(row.genres)?row.genres.slice(0,8).map(x=>clean(x,40)).filter(Boolean):[],
  description:clean(row.description,300)};
};
export function makeProtectedLegacyMetadata({rehearsalOnly=false,fixturePlaybackId=null,identify,readPublic,readPrivate,readResume}={}){
 const valid=rehearsalOnly===true&&[identify,readPublic,readPrivate,readResume].every(x=>typeof x==='function');
 return async ({path,method,session}={})=>{
  if(!valid)return output(503);
  if(method!=='GET')return output(405);
  const detail=typeof path==='string'?path.match(/^\/protected\/details\/([a-z0-9-]{36})$/i)?.[1]:null;
  const resume=path==='/protected/resume',library=path==='/protected/catalogue';
  if(!resume&&!library&&!uuid.test(detail??''))return output(404);
  try{
   const user=session?await identify(session):null;
   if(session&&(!user?.active||!uuid.test(user.id??'')||!uuid.test(user.binding??'')))return output(401);
   if(resume&&!user)return output(401);
   const raw=await (resume?readResume(user.id):user?readPrivate(user.id,detail):readPublic(detail));
   if(!Array.isArray(raw)||raw.length>250)return output(502);
   if(user&&raw.some(r=>r?.viewer!==user.id))return output(502);
   if(!user&&raw.some(r=>r?.publicApproved!==true))return output(502);
   if(detail&&(raw.length>1||raw.some(r=>r?.id!==detail)))return output(502);
   const items=raw.filter(r=>!resume||r.finished===false&&Number.isFinite(r.seconds)&&r.seconds>0&&r.seconds<86400)
    .map(r=>{
     const o=project(r);
     if(resume)o.seconds=r.seconds;
     if(user&&r.id===fixturePlaybackId)o.canPlay=true;
     return o;
   });
   if(user){
    const current=await identify(session);
    if(current?.active!==true||current.id!==user.id||current.binding!==user.binding)return output(403);
   }
   if(detail&&!items.length)return output(404);
   return output(200,{items});
  }catch{return output(502);}
 };
}
