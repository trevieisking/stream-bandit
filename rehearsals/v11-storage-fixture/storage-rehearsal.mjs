// Loopback fixture; no provider credentials or production settings accepted.
import {createHash} from 'node:crypto';
const fixture=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAIAAACQkWg2AAAAFklEQVR42mPg0a0gCTGMahjVMHw1AACu4rEBpm5XrwAAAABJRU5ErkJggg==','base64');
const digest='0829331e7195e34834d02aac9c20516ab9812995b57a66e12817c34c4f1086d8';
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
if(hash(fixture)!==digest)throw Error('Fixture changed');
const bucket='v11-fixture-brand-private',project='v11-storage-local-only';
const ownerPattern=/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
export function makeStorageRehearsal({account,storage,expectedOwner}){
 if(!ownerPattern.test(expectedOwner??'')||!account?.current||!storage?.describe||!storage?.from)throw Error('Incomplete rehearsal');
 const key='owners/'+expectedOwner+'/header-logo-fixture.png';
 let epoch=0,active=false,mutating=false;
 const withdraw=()=>{active=false;epoch++;};
 async function connect(){
  if(active||mutating)return {status:'busy'};
  if(hash(fixture)!==digest)return {status:'closed'};
  const attempt=++epoch;
  try{
   const caps=await storage.describe();
   if(attempt!==epoch||caps?.project!==project||caps?.bucket!==bucket||caps?.public!==false)return {status:'closed'};
   active=true;return {status:'ready',run:attempt};
  }catch{return {status:'closed'};}
 }
 function allowed(ctx){return ctx?.id===expectedOwner&&ctx?.role==='owner'&&ctx?.active===true&&typeof ctx.session==='string'&&ctx.session.length>0;}
 async function perform({run,session,action}={}){
  if(!active||run!==epoch)return {status:'closed'};
  if(!['upload-sample','read-sample','remove-sample'].includes(action))return {status:'invalid'};
  const changed=()=>!active||run!==epoch;
  const write=action!=='read-sample';
  if(write&&mutating)return {status:'busy'};
  if(write)mutating=true;
  let invoked=false;
  try{
   const ctx=await account.current(session);
   if(changed())return {status:'closed'};
   if(!allowed(ctx))return {status:'denied'};
   const scoped=storage.from(bucket,session);
   invoked=true;
   if(action==='read-sample'){
    const f=await scoped.download(key);
    const again=await account.current(session);
    if(changed()||!allowed(again)||again.session!==ctx.session)return {status:'closed'};
    if(f.error||!Buffer.isBuffer(f.data?.bytes)||f.data.contentType!=='image/png'||f.data.bytes.length!==fixture.length||hash(f.data.bytes)!==digest)return {status:'unavailable'};
    return {status:'read',contentType:'image/png',bytes:Buffer.from(f.data.bytes)};
   }
   const result=action==='upload-sample'
    ?await scoped.upload(key,Buffer.from(fixture),{contentType:'image/png',upsert:false,cacheControl:'0'})
    :await scoped.remove([key]);
   const again=await account.current(session);
   if(changed()||!allowed(again)||again.session!==ctx.session||result.error)return {status:'check-result'};
   if(action==='upload-sample'&&result.data?.path!==key)return {status:'check-result'};
   if(action==='remove-sample'&&(!Array.isArray(result.data)||result.data.length!==1||result.data[0]?.name!==key))return {status:'check-result'};
   return {status:action==='upload-sample'?'saved':'removed'};
  }catch{return {status:write&&invoked?'check-result':'unavailable'};}
  finally{if(write)mutating=false;}
 }
 return {connect,disconnect:withdraw,perform};
}
