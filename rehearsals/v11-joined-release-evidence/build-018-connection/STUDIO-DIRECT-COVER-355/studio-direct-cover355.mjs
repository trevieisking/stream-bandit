import {isUuid,GroupError,jsonResponse} from './group-membership018.mjs';
// Same bounded canonical JPEG contract as the deployed owner-upload v6 handler.
export function validPrivateCoverJpeg(v){
 if(v===null)return true;
 if(typeof v!=='string'||v.length>98000||!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(v))return false;
 try{const raw=v.slice(23),b=atob(raw),byte=i=>b.charCodeAt(i),u16=i=>byte(i)*256+byte(i+1);if(btoa(b)!==raw||b.length<12||byte(0)!==255||byte(1)!==216||byte(b.length-2)!==255||byte(b.length-1)!==217)return false;
 for(let i=2;i+3<b.length;){if(byte(i)!==255)return false;const m=byte(i+1),n=u16(i+2);if(n<2||i+n+2>b.length)return false;if(m===192||m===194){if(n<8)return false;const h=u16(i+5),w=u16(i+7);return h>0&&h<=640&&w>0&&w<=640;}if(m===218)return false;i+=n+2;}return false;}catch{return false;}
}
export function directCoverPlacement(d,q){
 const p=d?.page;if(d?.ok!==true||p?.id!==q.pageId||p.revision!==q.revision||p.mode!=='video'||!Array.isArray(p.blocks)||p.blocks.length>30||!Array.isArray(p.media)||p.media.length>30)throw new GroupError(409);
 const bs=p.blocks.filter(b=>b?.id===q.blockId),ms=p.media.filter(m=>m?.blockId===q.blockId);
 if(bs.length!==1||ms.length!==1||bs[0].type!=='draft-video'||ms[0].type!=='draft-video'||!isUuid(bs[0].sourceId)||ms[0].id!==bs[0].sourceId||typeof ms[0].title!=='string'||!ms[0].title.trim()||ms[0].title.length>120||!Array.isArray(ms[0].items)||ms[0].items.length!==1||ms[0].items[0]?.id!==ms[0].id||ms[0].items[0].title!==ms[0].title||ms[0].items[0].privateUpload!==true)throw new GroupError(404);
 return {id:ms[0].id,title:ms[0].title};
}
export async function readPlacedVideoCover(q,call){
 if(Object.keys(q).sort().join(',')!=='action,blockId,pageId,revision'||!isUuid(q.blockId)||!isUuid(q.pageId)||!Number.isSafeInteger(q.revision)||q.revision<1)throw new GroupError(400);
 const page=()=>call('sb-v11-studio-account',{action:'page-view',pageId:q.pageId}),before=directCoverPlacement(await page(),q);
 const read=async()=>{const d=await call('sb-v11-owner-upload',{action:'read-private',id:before.id}),m=d?.item;if(d?.ok!==true||m?.id!==before.id||m.title!==before.title||m.state!=='saved'||typeof m.revision!=='string'||!Number.isFinite(Date.parse(m.revision))||!validPrivateCoverJpeg(m.cover))throw new GroupError(409);return {revision:m.revision,cover:m.cover};};
 const first=await read(),fresh=directCoverPlacement(await page(),q);if(JSON.stringify(before)!==JSON.stringify(fresh))throw new GroupError(409);const last=await read();if(JSON.stringify(first)!==JSON.stringify(last))throw new GroupError(409);
 return jsonResponse(200,{ok:true,blockId:q.blockId,pageId:q.pageId,revision:q.revision,id:before.id,cover:last.cover});
}
