const uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const headers={'cache-control':'private, no-store','vary':'Authorization','referrer-policy':'no-referrer'};
const out=(status,body={})=>({status,body,headers});
const ownObject=(v)=>v&&typeof v==='object'&&!Array.isArray(v);
const kinds=new Set(['library','likes','favourites','watchlist','continue']);
// Separate member surface. Never call the owner-only upstream Library or use
// "published" as an entitlement. Server reads are restricted to one reviewed
// generated title. This factory remains fixture-only; it creates no grants.
export function makeInvitedViewerRead({fixtureMode=false,release,approvedTitleId,ownerId,
    verifySession,readGrant,readSample,readShelf,now=Date.now}={}){
 const ready=fixtureMode===true&&uuid.test(approvedTitleId??'')&&uuid.test(ownerId??'')&&
  typeof release==='string'&&/^fixture-v11-[\w-]{1,60}$/.test(release)&&
  [verifySession,readGrant,readSample,readShelf].every(x=>typeof x==='function');
 return async req=>{
  if(!ready)return out(503);
  if(req.method!=='GET'||typeof req.path!=='string')return out(405);
  if(!req.path.startsWith('/viewer/')||!kinds.has(req.path.slice(8)))return out(404);
  const kind=req.path.slice(8),token=req.bearer?.match(/^Bearer ([\w.-]{20,4200})$/)?.[1];
  if(!token)return out(401);
  async function check(){
   const viewer=await verifySession(token);
   if(!uuid.test(viewer?.id??'')||!uuid.test(viewer?.binding??'')||viewer.id===ownerId||viewer.active!==true||viewer.role!=='viewer')return null;
   const g=await readGrant({actor:viewer.id,release,title:approvedTitleId});
   if(g?.actor!==viewer.id||g.release!==release||g.title!==approvedTitleId||g.state!=='allowed'||
      !uuid.test(g.revision??'')||!Number.isFinite(g.expiresAt)||g.expiresAt<=now())return null;
   return {id:viewer.id,binding:viewer.binding,revision:g.revision};
  }
  try{
   const actor=await check();if(!actor)return out(403);
   const title=await readSample({id:approvedTitleId,actor:actor.id,release});
   if(!ownObject(title)||title.id!==approvedTitleId||title.state!=='approved-fixture'||typeof title.label!=='string'||
      !title.label.trim()||title.label.length>120)return out(403);
   const items=[];
   if(kind==='library')items.push({title:title.label});
   else{
    const r=await readShelf({kind,actor:actor.id,title:approvedTitleId,release});
    if(!Array.isArray(r)||r.length>1||r.some(row=>row?.actor!==actor.id||row.title!==approvedTitleId))return out(502);
    if(r.length&&kind!=='continue')items.push({title:title.label});
    if(r.length&&kind==='continue'){
     const seconds=r[0].seconds;
     if(r[0].finished===false&&Number.isFinite(seconds)&&seconds>0&&seconds<10)items.push({title:title.label,seconds});
    }
   }
   const after=await check();
   if(!after||after.revision!==actor.revision||after.binding!==actor.binding||after.id!==actor.id)return out(403);
   return out(200,{items});
  }catch{return out(502);}
 };
}
