function replaceOnce(source,anchor,value) {
 if(source.split(anchor).length!==2)throw Error('Visual fixture source no longer matches the pinned save controls');
 return source.replace(anchor,()=>value);
}
const bridge=`
const joinedTitle='blue-hour';
let readyJoined;
const joinedKinds={sb_likes:'like',sb_favourites:'favourite',sb_watchlist:'watchlist'};
async function readJoined(){
 if(!readyJoined)readyJoined=fetch('/save-check/watch-state',{cache:'no-store',credentials:'same-origin'})
 .then(r=>r.ok?r.json():null).catch(()=>null);
 return readyJoined;
}
async function joinedMutation(table,on){
 const current=await readJoined();
 if(!current||!sameViewer('film-fan-a'))return {error:{message:'Sign in to the fictional Library to save this title.'}};
 try{
  const r=await fetch('/api/account/action',{
   method:'POST',credentials:'same-origin',cache:'no-store',headers:{'content-type':'application/json'},
   body:JSON.stringify({movieId:current.movieId,kind:joinedKinds[table],on})
  });
  if(r.ok){current.states[joinedKinds[table]]=on;return {data:null};}
  if(r.status===401||r.status===403){
   readyJoined=Promise.resolve(null);
   for(const b of root.querySelectorAll('[data-movie="blue-hour"]'))b.setAttribute('aria-pressed','false');
   for(const n of root.querySelectorAll('[data-like-total="blue-hour"]'))n.textContent='Sample sign-in ended';
   return {error:{message:'Your fictional sign-in ended. Nothing was saved.'}};
  }
 }catch{}
 return {error:{message:'The sample save was not confirmed.'}};
}
`;
export function connectWatchHtml(source){
 return replaceOnce(source,"connect-src 'none'","connect-src 'self'").replace(
  'Fictional test · No live account','Account fixture · The Blue Hour');
}
export function connectWatchScript(source){
 const selectAnchor='return {data:actorRows(value,table).map(movie_id=>({movie_id}))}';
 const insertAnchor="const ids=actorRows(row.user_id,table);";
 const deleteAnchor='if(!put(actorKey(value,table),actorRows(value,table).filter(x=>x!==id)))';
 const likeAnchor="function likeTotal(id){return viewers.filter(v=>actorRows(v,kinds.likes.table).includes(id)).length}";
 const textAnchor="function countText(id){const n=likeTotal(id);return n+' '+(n===1?'like':'likes')+' · test total'}";
 source=replaceOnce(source,'function req(table){',bridge+'\nfunction req(table){');
 source=replaceOnce(source,selectAnchor,"const ids=actorRows(value,table).filter(id=>id!==joinedTitle);const saved=value==='film-fan-a'?await readJoined():null;if(saved?.states?.[joinedKinds[table]]===true)ids.push(joinedTitle);return {data:ids.map(movie_id=>({movie_id}))}");
 source=replaceOnce(source,insertAnchor,"if(row.movie_id===joinedTitle)return joinedMutation(table,true);"+insertAnchor);
 source=replaceOnce(source,deleteAnchor,"if(id===joinedTitle)return joinedMutation(table,false);"+deleteAnchor);
 source=replaceOnce(source,likeAnchor,"function likeTotal(id){if(id===joinedTitle)return core.isSaved('likes',id)?1:0;return viewers.filter(v=>actorRows(v,kinds.likes.table).includes(id)).length}");
 return replaceOnce(source,textAnchor,"function countText(id){const n=likeTotal(id);return n+' '+(n===1?'like':'likes')+(id===joinedTitle?' · your sample account':' · test total')}");
}
