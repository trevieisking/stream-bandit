export function createPlacementClient({project,key,readSession,active,fetcher=fetch}){
 const ids=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
 const kinds=['playlists','collections','channels','my-channel'];
 const exact=(o,keys)=>!!o&&typeof o==='object'&&Object.keys(o).sort().join(',')===keys;
 const valid=(kind,id)=>kinds.includes(kind)&&typeof id==='string'&&ids.test(id);
 const unique=(rows,keyFn)=>new Set(rows.map(keyFn)).size===rows.length;
 async function call(name,data,parse){
  const session=readSession();if(!session||!active())return null;
  const r=await fetcher(project+'/rest/v1/rpc/sb_v11_private_group_'+name,{method:'POST',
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
   if(movieId!==null&&!ids.test(movieId))throw Error('movie');
   return call('options',{movie_id:movieId},v=>exact(v,'groups')&&Array.isArray(v.groups)&&v.groups.length<=151&&v.groups.every(g=>exact(g,'added,id,kind,name')&&valid(g.kind,g.id)&&typeof g.name==='string'&&g.name.length<=120&&typeof g.added==='boolean')&&unique(v.groups,g=>g.kind+':'+g.id));
  },
  set(movieId,changes){
   if(!ids.test(movieId)||!Array.isArray(changes)||!changes.length||changes.length>151||!changes.every(g=>exact(g,'added,id,kind')&&valid(g.kind,g.id)&&typeof g.added==='boolean')||!unique(changes,g=>g.kind+':'+g.id))throw Error('placement');
   return call('set',{movie_id:movieId,changes},v=>exact(v,'applied,movieId')&&v.applied===changes.length&&v.movieId===movieId);
  },
  items(kind,id=null){
   if(!(kind==='my-channel'&&id===null)&&!valid(kind,id))throw Error('destination');
   return call('items',{group_kind:kind,group_id:id},v=>exact(v,'items')&&Array.isArray(v.items)&&v.items.length<=100&&v.items.every(m=>exact(m,'id,title')&&typeof m.id==='string'&&ids.test(m.id)&&typeof m.title==='string'&&m.title.length<=120)&&unique(v.items,m=>m.id));
  }
 };
}
export function placementField({movieId=null,client,make}){
 const label=make('details','','sidefield'),status=make('p','Loading your destinations…','muted small'), fields=make('div');
 label.append(make('summary','Organise video (optional)'),make('p','Only you can see these placements. Nothing is published.','muted small'),status,fields);
 status.setAttribute('role','status');
 const names={playlists:'Playlists',collections:'Collections',channels:'Channels','my-channel':'My Channel'};
 let controls=[],revision=0;
 const fill=async()=>{
  const mine=++revision;const preferred=new Map(controls.map(({g,box})=>[g.kind+':'+g.id,box.checked]));
  controls=[];fields.replaceChildren();status.textContent='Loading your destinations…';
  try{
   const r=await client.options(movieId);if(mine!==revision)return;
   if(!r)throw Error('placement unavailable');
   for(const [kind,name] of Object.entries(names)){
    const group=r.groups.filter(g=>g.kind===kind);if(!group.length)continue;
    const section=make('fieldset'),legend=make('legend',name);section.append(legend);
    for(const g of group){
     const box=make('input');box.type='checkbox';box.checked=preferred.get(g.kind+':'+g.id)??g.added;
     const option=make('label');option.append(box,make('span',g.name));section.append(option);controls.push({g,box});
    }
    fields.append(section);
   }
   status.textContent=controls.length?'Tick where this video belongs.':'No destinations available.';
  }catch{if(mine===revision)status.textContent='Destinations unavailable. You can still save your video.';}
 };
 return {label,fill,reset(){revision++;controls=[];fields.replaceChildren();label.open=false;},selected:()=>controls.filter(({g,box})=>g.added!==box.checked).map(({g,box})=>({kind:g.kind,id:g.id,added:box.checked}))};
}
export async function savePlacementAfterVideo({saved,changes,client}){
 if(!changes.length||!saved?.ok||!saved.item?.id)return 'skipped';
 try{return await client.set(saved.item.id,changes)?'saved':'unconfirmed';}catch{return 'unconfirmed';}
}
export function showPrivateGroup({client,kind,id,active,make,link,page,target}){
 return client.items(kind,id).then(data=>{
  if(!active()||!data?.items.length)return;
  const list=make('ol');
  for(const item of data.items){const li=make('li');li.append(make('span',item.title+' '),link('Play',page('player',{id:item.id,source:'owner-upload',play:'1'}),'button'));list.append(li);}
  target.append(make('h3','Private uploads'),make('p','Visible only to you. These videos play separately from Play All.','muted small'),list);target.hidden=false;
 }).catch(()=>{});
}
