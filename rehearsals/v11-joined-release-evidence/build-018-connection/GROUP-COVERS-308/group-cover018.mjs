import {parseGroupRequest,GroupError,groupFailure,jsonResponse,isUuid} from './group-membership018.mjs';
import {actorFor} from './private-accessibility018.mjs';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',projectUrl='https://xzxqfrvqdgkzwujbkdbk.supabase.co',publishableKey='sb_publishable_1wHhSq2xo0XBwsKXO_64HQ_xyVY9xRN',cutoff=Date.UTC(2027,0,24);
export const groupCoverPath='/v11/api/private-group-cover';
export const kinds=['playlist','channel','collection','private-playlist','private-channel','private-collection'];
export function validCoverWebp(s){
 if(typeof s!=='string'||s.length>174764||!/^[A-Za-z0-9+/]+={0,2}$/.test(s))return false;
 try{
  const raw=atob(s);if(raw.length<20||raw.length>131072||btoa(raw)!==s)return false;
  const b=Uint8Array.from(raw,c=>c.charCodeAt(0)),v=new DataView(b.buffer),ascii=(p,n)=>raw.slice(p,p+n),u24=p=>b[p]+b[p+1]*256+b[p+2]*65536;
  if(ascii(0,4)!=='RIFF'||ascii(8,4)!=='WEBP'||v.getUint32(4,true)+8!==b.length)return false;
  let p=12,extended=null,image=null,alpha=false;
  while(p+8<=b.length){
   const type=ascii(p,4),n=v.getUint32(p+4,true),o=p+8,end=o+n;if(end>b.length||end+(n%2)>b.length||n%2&&b[end]!==0)return false;
   if(type==='VP8X'){
    if(p!==12||extended||n!==10||(b[o]&~16)!==0||b[o+1]||b[o+2]||b[o+3])return false;
    extended=[u24(o+4)+1,u24(o+7)+1,!!(b[o]&16)];
   }else if(type==='ALPH'){
    if(!extended||!extended[2]||alpha||image||n<2)return false;alpha=true;
   }else if(type==='VP8 '){
    if(image||n<10||(b[o]&1)!==0||b[o+3]!==0x9d||b[o+4]!==1||b[o+5]!==0x2a)return false;
    image=[v.getUint16(o+6,true)&0x3fff,v.getUint16(o+8,true)&0x3fff];
   }else if(type==='VP8L'){
    if(image||alpha||n<5||b[o]!==0x2f)return false;
    const bits=v.getUint32(o+1,true);if(bits>>>29)return false;image=[(bits&0x3fff)+1,((bits>>>14)&0x3fff)+1];
   }else return false; // metadata, animation, arbitrary content or unknown chunk refused
   p=end+(n%2);
  }
  if(p!==b.length||!image||image[0]<1||image[1]<1||image[0]>1280||image[1]>1280||image[0]*image[1]>921600)return false;
  if(extended&&(extended[0]!==image[0]||extended[1]!==image[1]))return false;
  return true;
 }catch{return false;}
}
const revision=n=>Number.isSafeInteger(n)&&n>=0&&n<9007199254740990;
const valid=(d,q)=>d?.ok===true&&Object.keys(d).sort().join(',')==='changed,id,kind,ok,revision,webp'&&d.id===q.id&&d.kind===q.kind&&revision(d.revision)&&typeof d.changed==='boolean'&&(d.webp===null||d.revision>0&&validCoverWebp(d.webp));
export function makeGroupCoverHandler({fetcher=fetch,isVisitor=r=>!!r.headers.get('oai-authenticated-user-id'),verifyActor=actorFor,now=Date.now}={}){
 return async req=>{try{
  const {auth,value:q}=await parseGroupRequest(req,{origin,path:groupCoverPath,isVisitor,maxBytes:176000});
  if(now()>=cutoff)throw new GroupError(403);
  const keys=Object.keys(q).sort().join(','),read=q.action==='read'&&keys==='action,id,kind',save=q.action==='save'&&keys==='action,id,kind,revision,webp'&&revision(q.revision)&&validCoverWebp(q.webp),remove=q.action==='remove'&&keys==='action,confirm,id,kind,revision'&&q.confirm===true&&revision(q.revision);
  if(!kinds.includes(q.kind)||!isUuid(q.id)||!read&&!save&&!remove)throw new GroupError(400);
  const opts={projectUrl,publishableKey,fetcher},actor=await verifyActor(auth,opts);if(!isUuid(actor))throw new GroupError(403);
  async function call(action,rev=null,webp=null){
   const r=await fetcher(projectUrl+'/rest/v1/rpc/sb_v11_own_group_cover',{method:'POST',headers:{authorization:auth,apikey:publishableKey,accept:'application/json','content-type':'application/json'},body:JSON.stringify({p_action:action,p_kind:q.kind,p_group:q.id,p_revision:rev,p_webp:webp}),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(10000)});
   if(!r.ok)throw new GroupError([400,401,403,409,429].includes(r.status)?r.status:503);
   const d=await r.json();if(!valid(d,q)||action==='read'&&d.changed)throw new GroupError(503);return d;
  }
  const before=await call('read');
  if(await verifyActor(auth,opts)!==actor||now()>=cutoff)throw new GroupError(403);
  if(read)return jsonResponse(200,before);
  if(before.revision!==q.revision)throw new GroupError(409);
  const desired=save?q.webp:null;
  const saved=await call(q.action,q.revision,desired);
  const changed=before.webp!==desired;
  if(saved.webp!==desired||saved.changed!==changed||saved.revision!==q.revision+(changed?1:0))throw new GroupError(503);
  const after=await call('read');
  if(after.revision!==saved.revision||after.webp!==desired)throw new GroupError(409);
  if(await verifyActor(auth,opts)!==actor||now()>=cutoff)throw new GroupError(403);
  return jsonResponse(200,{...after,changed});
 }catch(e){return groupFailure(e);}};
}
