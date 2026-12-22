export function createPrivatePlaylistClient({project,key,readSession,active,fetcher=fetch}){
 const id=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
 const exact=(obj,fields)=>!!obj&&typeof obj==='object'&&Object.keys(obj).sort().join(',')===fields;
 async function call(name,data,parse){
  const session=readSession();if(!session||!active())return null;
  const r=await fetcher(project+'/rest/v1/rpc/sb_v11_private_playlist_'+name,{method:'POST',
   headers:{apikey:key,authorization:'Bearer '+session.token,'content-type':'application/json'},
   body:JSON.stringify(data),cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(10000)});
  if(!active()||readSession()?.token!==session.token)return null;
  if(!r.ok)throw Error('placement not confirmed');
  const v=await r.json();if(!active()||readSession()?.token!==session.token)return null;
  if(!parse(v))throw Error('invalid placement response');
  return v;
 }
 return {
  options(movieId=null){
   if(movieId!==null&&!id.test(movieId))throw Error('movie');
   return call('options',{movie_id:movieId},v=>exact(v,'playlists')&&Array.isArray(v.playlists)&&v.playlists.length<=100&&new Set(v.playlists.map(p=>p.id)).size===v.playlists.length&&v.playlists.every(p=>exact(p,'added,id,name')&&id.test(p.id)&&typeof p.name==='string'&&p.name.length<=120&&typeof p.added==='boolean'));
  },
  set(movieId,playlistId,added=true){
   if(!id.test(movieId)||!id.test(playlistId)||typeof added!=='boolean')throw Error('placement');
   return call('set',{movie_id:movieId,playlist_id:playlistId,added},v=>exact(v,'added,movieId,playlistId')&&v.added===added&&v.movieId===movieId&&v.playlistId===playlistId);
  },
  items(playlistId){
   if(!id.test(playlistId))throw Error('playlist');
   return call('items',{playlist_id:playlistId},v=>exact(v,'items')&&Array.isArray(v.items)&&v.items.length<=100&&new Set(v.items.map(m=>m.id)).size===v.items.length&&v.items.every(m=>exact(m,'id,title')&&id.test(m.id)&&typeof m.title==='string'&&m.title.length<=120));
  }
 };
}
export function playlistField({movieId=null,client,make}){
 const label=make('label','Add to a private playlist (optional)'), input=make('select'), status=make('span','','muted small');
 status.setAttribute('role','status');label.append(input,status);input.disabled=true;
 const option=(name,value)=>{const o=make('option',name);o.value=value;return o;};
 let allowed=new Map(),revision=0;
 const fill=async()=>{
  const mine=++revision;
  input.disabled=true;const preferred=input.value;
  try{
   const r=await client.options(movieId);
   if(!r||mine!==revision)return;
   allowed=new Map(r.playlists.map(p=>[p.id,p.name]));
   input.replaceChildren(option('No playlist',''),...r.playlists.map(p=>option(p.name+(p.added?' (already added)':''),p.id)));
   input.value=allowed.has(preferred)?preferred:'';
   input.disabled=!allowed.size;status.textContent=allowed.size?'Private to your account.':'No private playlists available.';
  }catch{if(mine===revision){allowed=new Map();input.replaceChildren(option('No playlist',''));status.textContent='Playlists unavailable. You can still save the video.';}}
 };
 return {label,fill,selected:()=>input.disabled||!allowed.has(input.value)?null:{id:input.value,name:allowed.get(input.value)}};
}
export async function addAfterVideoSave({saved,selected,client}){
 // Call only after the existing independent save acknowledges this exact record.
 if(!selected||!saved?.ok||!saved.item?.id)return {placement:'skipped'};
 try{
  const r=await client.set(saved.item.id,selected.id,true);
  if(!r)return {placement:'unconfirmed'};
  return {placement:'added',name:selected.name,playlistId:selected.id};
 }catch{return {placement:'unconfirmed'};}
}
