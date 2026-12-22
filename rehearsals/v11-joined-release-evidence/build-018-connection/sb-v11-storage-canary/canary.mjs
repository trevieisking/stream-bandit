// Intentionally public generated 1x1 PNG, not a real film or private image.
// No service-role key, caller scope only, no overwrite or arbitrary path.
const ORIGIN='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',PROJECT='https://xzxqfrvqdgkzwujbkdbk.supabase.co';
export const OBJECT='v11-rehearsal/3d9eadf2-2e40-49f1-9b3b-499647a84bac.png';
const BUCKET='stream-bandit-images',P='/storage/v1/object/',uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i,bearer=/^Bearer [\w-]+\.[\w-]+\.[\w-]+$/;
const png=Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNQ9tr4HwAD0AIeO9KJ9AAAAABJRU5ErkJggg=='),c=>c.charCodeAt(0));
const cors={'access-control-allow-origin':ORIGIN,'access-control-allow-methods':'POST, OPTIONS','access-control-allow-headers':'authorization, apikey, content-type','access-control-max-age':'300'};
const base={'cache-control':'private, no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer','vary':'Origin'};
const reply=(status,body,allow=true)=>Response.json(body,{status,headers:{...base,...(allow?cors:{})}});
export function makeCanary({projectUrl,anonKey,fetcher=fetch}){
 return async request=>{
  if(request.headers.get('origin')!==ORIGIN)return reply(403,{ok:false},false);
  if(request.method==='OPTIONS')return new Response(null,{status:204,headers:{...base,...cors}});
  if(request.method!=='POST'||new URL(request.url).search)return reply(405,{ok:false});
  const auth=request.headers.get('authorization')??'';
  if(auth.length>8192||!bearer.test(auth))return reply(401,{ok:false});
  if(!anonKey||projectUrl!==PROJECT)return reply(503,{ok:false,stage:'configuration'});
  const headers={apikey:anonKey,authorization:auth,'cache-control':'no-store'};
  const call=(path,options={})=>fetcher(projectUrl+path,{headers,signal:AbortSignal.timeout(6000),redirect:'error',...options});
  async function verify(){
   const a=await call('/auth/v1/user');if(a.status===401||a.status===403)return 401;if(!a.ok)return 503;
   const u=await a.json();if(!uuid.test(u?.id??'')||u.is_anonymous!==false)return 401;
   const o=await call('/rest/v1/rpc/sb_is_owner',{method:'POST',headers:{...headers,'content-type':'application/json'},body:'{}'});
   if(!o.ok)return 503;if(await o.json()!==true)return 403;
   const p=await call('/rest/v1/sb_profiles?'+new URLSearchParams({select:'id,account_status',id:'eq.'+u.id,limit:'2'}));
   if(!p.ok)return 503;const r=await p.json();return Array.isArray(r)&&r.length===1&&r[0].id===u.id&&r[0].account_status==='active'?200:403;
  }
  const list=async()=>{
   const res=await call(P+'list/'+BUCKET,{method:'POST',headers:{...headers,'content-type':'application/json'},body:JSON.stringify({prefix:'v11-rehearsal',search:OBJECT.split('/').at(-1),limit:10,offset:0})});
   if(!res.ok)throw Error('list');const rows=await res.json();if(!Array.isArray(rows))throw Error('list');return rows.some(r=>r.name===OBJECT.split('/').at(-1));
  };
  let uploaded=false,verified=false,removed=false,stage='authorization',final=503;
  try{
   const start=await verify();if(start!==200)return reply(start,{ok:false});
   stage='preflight';if(await list())return reply(409,{ok:false,stage:'existing-fixture'});
   stage='upload';
   const u=await call(P+BUCKET+'/'+OBJECT,{method:'POST',headers:{...headers,'content-type':'image/png','x-upsert':'false'},body:png});
   if(!u.ok)return reply(u.status===409?409:503,{ok:false,stage:'upload-receipt'});uploaded=true;
   stage='read';
   const r=await call(P+'authenticated/'+BUCKET+'/'+OBJECT,{method:'GET'});
   if(r.ok&&r.headers.get('content-type')?.startsWith('image/png')){
    const bytes=new Uint8Array(await r.arrayBuffer());verified=bytes.length===png.length&&bytes.every((v,i)=>v===png[i]);
   }
  }catch{/* Never retry an unknown receipt or delete an object not confirmed created. */}
  finally{if(uploaded){try{
   const d=await call(P+BUCKET,{method:'DELETE',headers:{...headers,'content-type':'application/json'},body:JSON.stringify({prefixes:[OBJECT]})});
   removed=d.ok&&!(await list());
  }catch{removed=false;}}}
  if(!uploaded)return reply(503,{ok:false,stage:stage==='upload'?'upload-receipt':stage});
  if(!removed)return reply(503,{ok:false,stage:'cleanup'});
  if(!verified)return reply(503,{ok:false,stage:'read'});
  try{final=await verify();}catch{final=503;}
  if(final!==200)return reply(final,{ok:false,stage:'authorization'});
  return reply(200,{ok:true,uploaded:true,read:true,removed:true});
 };
}
