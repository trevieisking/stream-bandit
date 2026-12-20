const idPattern=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const idOk=s=>typeof s==='string'&&idPattern.test(s);
const text=(s,n)=>typeof s==='string'?s.trim().slice(0,n):'';
const save=Object.freeze({watchlist:'sb_watchlist',likes:'sb_likes',favourites:'sb_favourites'});
const groups=Object.freeze({
 playlists:['sb_playlists','owner_id','sb_playlist_movies','playlist_id'],
 collections:['sb_collections','created_by','sb_collection_movies','collection_id']
});
export const validSection=s=>Object.hasOwn(save,s)||Object.hasOwn(groups,s);
const inside=ids=>'in.('+ids.join(',')+')';
const list=async(get,table,params,max)=>{
 const r=await get('/rest/v1/'+table,{...params,limit:max});
 if(!r.ok||!Array.isArray(r.data)||r.data.length>max)throw Error('Accounts unavailable');
 return r.data;
};
async function titles(get,owner,ids) {
 if(!ids.length)return new Map();
 const expected=new Set(ids);
 const rows=await list(get,'sb_movies',{select:'id,title,owner_id,status',owner_id:'eq.'+owner,status:'eq.published',id:inside(ids)},ids.length);
 if(rows.some(m=>!expected.has(m?.id)||m.owner_id!==owner||m.status!=='published'))throw Error('Catalogue scope changed');
 return new Map(rows.map(m=>[m.id,text(m.title,180)||'Untitled']));
}
const ENTRY_PAGE_SIZE=50;
async function readListItems(get,owner,junction,fk,id,page){
 const links=await list(get,junction,{select:fk+',movie_id,sort_order',[fk]:'eq.'+id,
  order:'sort_order.asc.nullslast,movie_id.asc',offset:page*ENTRY_PAGE_SIZE},ENTRY_PAGE_SIZE+1);
 if(links.some(l=>l?.[fk]!==id||!idOk(l.movie_id)))throw Error('List contents scope changed');
 const ids=[...new Set(links.slice(0,ENTRY_PAGE_SIZE).map(l=>l.movie_id))], byId=await titles(get,owner,ids);
 return {titles:ids.filter(id=>byId.has(id)).map(id=>byId.get(id)),hasNext:links.length>ENTRY_PAGE_SIZE&&page<99};
}
export async function readAccount(get,owner,section,page=0,selectedList=null){
 if(!idOk(owner)||!validSection(section)||!Number.isInteger(page)||page<0||page>99)throw Error('Invalid account view');
 if(selectedList!==null){
  if(!Object.hasOwn(groups,section)||!idOk(selectedList))throw Error('Invalid list view');
  const [table,ownership,junction,fk]=groups[section];
  const verify=async()=> {
   const rows=await list(get,table,{select:'id,'+ownership,id:'eq.'+selectedList,[ownership]:'eq.'+owner},2);
   if(rows.length!==1||rows[0]?.id!==selectedList||rows[0]?.[ownership]!==owner)throw Error('List unavailable');
  };
  await verify();
  const items=await readListItems(get,owner,junction,fk,selectedList,page);
  await verify();
  return {page,...items};
 }
 if(Object.hasOwn(save,section)){
  const rows=await list(get,save[section],{select:'user_id,movie_id',user_id:'eq.'+owner,order:'created_at.desc.nullslast,movie_id.asc',offset:page*24},25);
  if(rows.some(r=>r?.user_id!==owner||!idOk(r.movie_id)))throw Error('Saved scope changed');
  const ids=[...new Set(rows.slice(0,24).map(r=>r.movie_id))], byId=await titles(get,owner,ids);
  return {items:ids.filter(id=>byId.has(id)).map(id=>({title:byId.get(id)})),hasNext:rows.length===25&&page<99};
 }
 const [table,ownership,junction,fk]=groups[section];
 const rows=await list(get,table,{select:'id,name,'+ownership,[ownership]:'eq.'+owner,order:'updated_at.desc.nullslast,id.asc',offset:page*8},9);
 if(rows.some(r=>r?.[ownership]!==owner||!idOk(r.id)))throw Error('List scope changed');
 const items=await Promise.all(rows.slice(0,8).map(async row=>{
  const {titles,hasNext}=await readListItems(get,owner,junction,fk,row.id,0);
  return {title:text(row.name,160)||'Untitled list',titles,truncated:hasNext,...(hasNext?{listId:row.id}:{})};
 }));
 return {items,hasNext:rows.length===9&&page<99};
}
