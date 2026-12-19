/* Stream Bandit V11 Watch slice. Fictional local adapter. No network calls. */
'use strict';
(async()=>{
const q=s=>document.querySelector(s), root=q('#content'), view=document.body.dataset.view;
const file=id=>'stream-bandit-'+id+'-v11.0.001-build-018-test.html';
const href=(id,values={})=>file(id)+(Object.keys(values).length?'?'+new URLSearchParams(values):'');
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const key='stream-bandit-v11-fixture-016';
function get(k,otherwise){try{return JSON.parse(localStorage.getItem(key+':'+k))??otherwise}catch{return otherwise}}
function put(k,v){try{localStorage.setItem(key+':'+k,JSON.stringify(v));return true}catch{return false}}
const viewers=['film-fan-a','film-fan-b','film-fan-c','media-owner'];
const actor=()=>{const id=get('viewer',viewers[0]);return viewers.includes(id)?id:null};
const pageActor=actor();
let invalidated=false;
const actorKey=(id,name)=>'viewer:'+id+':'+name;
const actorRows=(id,name)=>get(actorKey(id,name),[]);
const sameViewer=id=>!invalidated&&id!==null&&id===actor();
const movieList=[
 {id:'blue-hour',title:'The Blue Hour',f:'Drama',rating:'12',year:2026,mins:94,art:'linear-gradient(135deg,#233b71,#326daa 66%,#71d3d8)',desc:'A night-shift photographer follows the last light across a coastal town.'},
 {id:'after-the-rain',title:'After the Rain',f:'Documentary',rating:'PG',year:2025,mins:52,art:'linear-gradient(120deg,#174a56,#497d83 58%,#e3ac65)',desc:'An unhurried journey through the coast after a summer storm.'},
 {id:'parallel-lines',title:'Parallel Lines',f:'Science fiction',rating:'12',year:2026,mins:102,art:'linear-gradient(120deg,#332767,#7649a2 63%,#d39dd0)',desc:'Two strangers receive the same message twelve hours apart.'},
 {id:'paper-moons',title:'Paper Moons',f:'Animation',rating:'U',year:2024,mins:76,art:'linear-gradient(130deg,#8c3159,#bf5b66 55%,#edb766)',desc:'A tiny paper moon learns how to find its way home.'},
 {id:'last-tram',title:'The Last Tram',f:'Drama',rating:'PG',year:2024,mins:84,art:'linear-gradient(130deg,#45382f,#865f55 53%,#ecac79)',desc:'The final tram of the evening takes an unexpected route.'}
];
const movies=new Map(movieList.map(m=>[m.id,m]));
const kinds={watchlist:{icon:'◇',label:'Watchlist',table:'sb_watchlist'},favourites:{icon:'☆',label:'Favourite',table:'sb_favourites'},likes:{icon:'♡',label:'Like',table:'sb_likes'}};
const allowedTables=new Set(Object.values(kinds).map(k=>k.table));
function state(){return actor()!==null}
function req(table){
 if(!allowedTables.has(table))throw Error('This fixture only connects to the local save adapter.');
 return {
  select(field){return {eq(key,value){return {async limit(){if(field!=='movie_id'||key!=='user_id'||!sameViewer(value))return {data:[]};return {data:actorRows(value,table).map(movie_id=>({movie_id}))}}}}}},
  async insert(row){if(!sameViewer(row.user_id)||!movies.has(row.movie_id))return {error:{message:'Save unavailable'}};const ids=actorRows(row.user_id,table);if(!put(actorKey(row.user_id,table),[...new Set([...ids,row.movie_id])]))return {error:{message:'Browser storage unavailable'}};return {data:null}},
  delete(){return {eq(key,value){return {async eq(k,id){if(key!=='user_id'||!sameViewer(value)||k!=='movie_id')return {error:{message:'Save unavailable'}};if(!put(actorKey(value,table),actorRows(value,table).filter(x=>x!==id)))return {error:{message:'Browser storage unavailable'}};return {data:null}}}}}}
 };
}
window.supabase={createClient(url){
 if(url!=='fixture:stream-bandit-v11')throw Error('External connections are disabled for this test.');
 return {from:req,auth:{async getUser(){return {data:{user:actor()?{id:actor()}:null}}}}};
}};
const core=window.StreamBanditCoreSavesV675;
const pageNav=[['watch','◉','Watch'],['continue','↻','Continue Watching'],['library','▦','Library'],['genres','◆','Genres'],['search','⌕','Search'],['playlists','☷','Playlists'],['channels','▤','Channels'],['my-channel','◈','My Channel'],['collections','▧','Collections'],['queue','▶','Player 2'],['saved','◇','Saved'],['studio','✦','Creator Studio'],['settings','⚙','Settings'],['about','ⓘ','About'],...(pageActor==='media-owner'?[['owner','✦','Owner Tools'],['media-library','↑','Upload video'],['review-queue','✓','Review Queue']]:[])];
const currentNav=view==='saved'&&new URLSearchParams(location.search).get('tab')==='continue'?'continue':view==='details'&&new URLSearchParams(location.search).get('from')==='genres'?'genres':view==='details'||view==='player'?'library':view.startsWith('site-')?'studio':view;
const rail=q('#rail'),menu=q('#menu'),scrim=q('#scrim'),phone=matchMedia('(max-width:720px)');
rail.innerHTML='<a class="brand" href="'+file('watch')+'"><svg class="mark" aria-hidden="true" viewBox="0 0 42 42"><path fill="currentColor" d="M15 21 8 8l3-2 5 7 1-8h3l-1 13h4L22 5h3l1 8 5-7 3 2-7 13 2 4-8 11-8-11 2-4Z"/></svg><span class="railLabel">Stream Bandit</span></a><nav class="nav">'+pageNav.map(([id,ico,label])=>'<a href="'+(id==='continue'?href('saved',{tab:'continue'}):file(id))+'" aria-label="'+label+'" '+(id===currentNav?'aria-current="page"':'')+'><span class="ico" aria-hidden="true">'+ico+'</span><span class="railLabel">'+label+'</span></a>').join('')+'</nav>';
const defaultBrand='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 42 42"><rect width="42" height="42" rx="9" fill="#234ab1"/><path fill="#fff" d="M15 21 8 8l3-2 5 7 1-8h3l-1 13h4L22 5h3l1 8 5-7 3 2-7 13 2 4-8 11-8-11 2-4Z"/></svg>');
document.head.append(Object.assign(document.createElement('link'),{rel:'icon',href:defaultBrand}));
let phoneOpen=false, compact=get('rail','expanded')==='compact';
function railState(){document.body.dataset.rail=compact?'compact':'expanded';rail.setAttribute('aria-hidden',String(phone.matches&&!phoneOpen));rail.inert=phone.matches&&!phoneOpen;scrim.hidden=!(phone.matches&&phoneOpen);menu.setAttribute('aria-expanded',String(phone.matches?phoneOpen:!compact))}
function closeRail(){phoneOpen=false;railState();menu.focus();}
menu.onclick=()=>{if(phone.matches){phoneOpen=!phoneOpen;railState();if(phoneOpen)rail.querySelector('nav a').focus()}else{compact=!compact;put('rail',compact?'compact':'expanded');railState()}};
scrim.onclick=closeRail;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&phone.matches&&phoneOpen){e.preventDefault();closeRail()}});
phone.addEventListener('change',()=>{phoneOpen=false;railState()});
const palettes={harbour:['#234ab1','#5439a8','#f3f6fe'],orchard:['#22603e','#3a6659','#f1f8ef'],rose:['#9e295b','#7b356a','#fff3fa']};
function theme(){const vals=palettes[get('palette','harbour')]??palettes.harbour;for(const [i,k] of ['--accent','--accent2','--paper'].entries())document.documentElement.style.setProperty(k,vals[i]);}
theme();railState();
const comfortKey='readability';
const defaultComfort=Object.freeze({font:100,contrast:0,motion:false,sound:200});
let previewComfort=false;
function normalComfort(row){
 const r=row&&typeof row==='object'?row:{};
 return {font:[100,102,104,106,108,110,112,114,116,118,120,122,124,126,128].includes(r.font)?r.font:100,
 contrast:[0,1,2].includes(r.contrast)?r.contrast:0,motion:r.motion===true,
 sound:[100,150,200,250,300,350,400].includes(r.sound)?r.sound:200};
}
function comfort(){return normalComfort(get(comfortKey,defaultComfort))}
function applyComfort(s){
 const html=document.documentElement;
 html.style.setProperty('--comfort-font',s.font+'%');
 html.dataset.comfortContrast=String(s.contrast);
 html.dataset.reduceMotion=String(s.motion);
}
function comfortText(){return 'Preferred boost reminder: '+comfort().sound+'%. Playback settings are unchanged.'}
function projectSavedComfort(){applyComfort(comfort());const note=q('[data-comfort-reminder]');if(note)note.textContent=comfortText();}
projectSavedComfort();
window.addEventListener('storage',e=>{if(e.key===key+':'+comfortKey&&!previewComfort)projectSavedComfort()});
window.addEventListener('pageshow',()=>{if(!previewComfort)projectSavedComfort()});

function artwork(m){return '<div class="poster" aria-hidden="true" style="--art:'+m.art+'"><span>'+esc(m.f)+'</span></div>'}
function likeTotal(id){return viewers.filter(v=>actorRows(v,kinds.likes.table).includes(id)).length}
function countText(id){const n=likeTotal(id);return n+' '+(n===1?'like':'likes')+' · test total'}
function saves(m){return '<div class="saves" aria-label="Save '+esc(m.title)+'">'+Object.entries(kinds).map(([k,d])=>'<button class="save" type="button" data-which="'+k+'" data-movie="'+m.id+'" aria-pressed="'+core.isSaved(k,m.id)+'"><span aria-hidden="true">'+d.icon+'</span> '+d.label+'</button>').join('')+'</div><p class="muted small" data-like-total="'+m.id+'">'+countText(m.id)+'</p><p class="reply" role="status" data-status></p>'}
function timeLabel(value){const n=Math.floor(value);return (n>=3600?Math.floor(n/3600)+':'+String(Math.floor(n/60)%60).padStart(2,'0'):Math.floor(n/60))+':'+String(n%60).padStart(2,'0');}
function card(m,context,resume){return '<article class="card" data-title-card="'+m.id+'">'+artwork(m)+'<div class="cardbody"><h3><a href="'+href('details',{id:m.id,...context})+'">'+esc(m.title)+'</a></h3><p class="muted small">'+m.year+' · '+m.mins+' min · '+m.rating+'</p><div class="actions"><a class="button" href="'+href('details',{id:m.id,...context})+'">Details</a><a class="button primary" href="'+href('player',{id:m.id})+'">'+(resume?'Resume from '+timeLabel(resume.time):'Play')+'</a></div>'+saves(m)+'</div></article>'}
function cards(list,context={},resume=false){return list.length?'<div class="cards">'+list.map(m=>card(m,context,resume?progress()[m.id]:null)).join('')+'</div>':'<p class="mutebox">'+(resume?(state()?'Start watching a title and it’ll appear here.':'Sign in to see where you left off.'):'No titles to show here yet.')+'</p>'}
function intro(tag,title,body){return '<section class="intro"><div><p class="eyebrow">'+tag+'</p><h2>'+title+'</h2><p class="muted">'+body+'</p></div></section>'}
function progress(){return sameViewer(pageActor)?get(actorKey(pageActor,'progress'),{}):{}}
function lastList(){return Object.keys(progress()).filter(id=>movies.has(id)).sort((a,b)=>progress()[b].when-progress()[a].when).map(id=>movies.get(id))}
function unfinished(){const p=progress();return lastList().filter(m=>p[m.id]?.ended===false&&Number.isFinite(p[m.id].time)&&p[m.id].time>0);}
function home(){const newest=movieList[0],keep=unfinished();
 root.innerHTML='<section class="hero"><div><p class="eyebrow">Featured tonight · Fictional catalogue</p><h2>'+newest.title+'</h2><p>'+newest.desc+'</p><div class="actions"><a class="button primary" href="'+href('player',{id:newest.id})+'">Play sample</a><a class="button secondary" href="'+href('details',{id:newest.id})+'">View details</a></div></div></section>'+
 (state()?'<section aria-labelledby="continue-heading"><div class="sectionhead"><h2 id="continue-heading">Continue watching</h2><a class="button" href="'+href('saved',{tab:'continue'})+'">See all</a></div>'+cards(keep,{},true)+'</section>':'')+
 '<section class="sectionhead"><div><h2>Discover the Library</h2><p class="muted">A small fictional selection to try the new Watch controls.</p></div><a class="button" href="'+file('library')+'">Browse all titles</a></section>'+cards(movieList.slice(0,4));}
function catalogue(){root.innerHTML=intro('Watch / Browse','Library','Find a title, open Details or save it for later.')+
 '<div class="filters"><label class="filtersearch">Search titles<input id="query" type="search" placeholder="Title, genre or description"></label><label>Genre<select id="genre" aria-label="Genre"><option>All genres</option>'+[...new Set(movieList.map(m=>m.f))].sort().map(x=>'<option>'+esc(x)+'</option>').join('')+'</select></label><label>Sort<select id="sort" aria-label="Sort"><option value="new">Newest first</option><option value="az">Title A–Z</option></select></label><button id="reset" type="button" class="action">Clear filters</button></div><p class="muted small" id="shown" role="status"></p><div class="actions"><a id="playAll" class="button primary" href="'+file('queue')+'">Play All shown titles</a></div><div id="results"></div>';
 const p=new URLSearchParams(location.search);q('#query').value=p.get('q')||'';if([...q('#genre').options].some(o=>o.value===p.get('genre')))q('#genre').value=p.get('genre');if(p.get('sort')==='az')q('#sort').value='az';
 const render=()=>{const t=q('#query').value.toLowerCase().trim(),g=q('#genre').value,s=q('#sort').value;
 const rows=movieList.filter(m=>(g==='All genres'||m.f===g)&&(m.title+' '+m.f+' '+m.desc).toLowerCase().includes(t))
 .sort((a,b)=>s==='az'?a.title.localeCompare(b.title):b.year-a.year);
 q('#shown').textContent=rows.length+' '+(rows.length===1?'title':'titles')+' shown';q('#results').innerHTML=cards(rows);q('#playAll').hidden=!rows.length;q('#playAll').href=href('queue',{list:rows.map(m=>m.id).join(',')});
 const url=new URL(location.href);for(const [k,v] of [['q',q('#query').value],['genre',g==='All genres'?'':g],['sort',s==='az'?'az':'']])v?url.searchParams.set(k,v):url.searchParams.delete(k);
 history.replaceState(null,'',url);};
 q('#query').oninput=render;q('#genre').onchange=render;q('#sort').onchange=render;q('#reset').onclick=()=>{q('#query').value='';q('#genre').value='All genres';q('#sort').value='new';render();q('#query').focus()};render();}
function backLibrary(){
 const params=new URLSearchParams(location.search);
 if(view==='details'&&params.get('from')==='search')return '<p><a href="'+href('search',searchParams(params))+'">← Back to Search</a></p>';
 return view==='details'&&params.get('from')==='genres'?'<p><a href="'+href('genres',genreQuery(params))+'">← Back to Genres</a></p>':'<p><a href="'+file('library')+'">← Back to Library</a></p>';
}
function details(m){root.innerHTML=backLibrary()+intro('Watch / Details',esc(m.title),'Fictional title · '+m.year+' · '+m.rating+' · '+m.mins+' minutes')+
 '<section class="panel detail" data-title-card="'+m.id+'">'+artwork(m)+'<div class="sidefield"><p>'+esc(m.desc)+'</p><div class="actions"><a class="button primary" href="'+href('player',{id:m.id})+'">▶ Play sample</a><button class="action" type="button" id="share">Copy title link</button></div><p hidden id="shareFallback"><label>Public sample title address <input readonly id="shareSelect"></label></p>'+saves(m)+'</div></section>';
 q('#share').onclick=async()=>{const url=new URL(href('details',{id:m.id}),location.href).href, status=q('[data-status]');try{await navigator.clipboard.writeText(url);status.textContent='Title link copied.'}catch{q('#shareFallback').hidden=false;q('#shareSelect').value=url;q('#shareSelect').select();status.textContent='Copy the selected title link.'}}}
function player(m){root.innerHTML='<p><a href="'+href('details',{id:m.id})+'">← Title details</a></p>'+intro('Watch / Player',esc(m.title),'Generated test video. No Mux account or real media is connected.')+
 '<section class="panel sidefield"><p class="muted small" data-comfort-reminder>'+comfortText()+'</p><video controls playsinline preload="metadata" class="watchvideo" aria-label="Fictional sample video"></video><div class="actions"><button class="action" id="restart" type="button">Start from beginning</button></div></section>';
 const video=q('video');video.src=window.StreamBanditV11TestClip;
 video.addEventListener('loadedmetadata',()=>{const p=progress()[m.id];if(p&&!p.ended&&p.time<video.duration-.25)video.currentTime=p.time;});
 const save=()=>{if(!sameViewer(pageActor))return;const p=progress();p[m.id]={time:video.currentTime,ended:video.ended,when:Date.now()};put(actorKey(pageActor,'progress'),p);};
 video.addEventListener('playing',save);video.addEventListener('pause',save);video.addEventListener('ended',save);window.addEventListener('pagehide',()=>{if(video.currentTime>0)save()},{once:true});
 q('#restart').onclick=()=>{video.currentTime=0;save();};}
const playlistKey='playlists';
const paletteCovers={harbour:'Harbour blue',orchard:'Orchard green',rose:'Rose purple'};
function allPlaylists(){return get(playlistKey,[
 {id:'weekend-screening',owner:'film-fan-a',name:'Weekend screening',description:'Two fictional titles for the weekend.',cover:'harbour',public:true,items:['after-the-rain','blue-hour'],rev:0}
]);}
function visiblePlaylist(id){return state()?allPlaylists().find(p=>p.id===id&&(p.owner===actor()||p.public)):null}
function canManagePlaylists(){return sameViewer(pageActor)&&pageActor==='film-fan-a'} // synthetic access rule, not a real plan
function playlists(){
 const params=new URLSearchParams(location.search), chosen=params.get('id');
 const visible=state()?allPlaylists().filter(p=>p.owner===actor()||p.public):[];
 const active=chosen?visiblePlaylist(chosen):visible[0];
 const link=(p,label)=>'<a class="button" href="'+href('playlists',{id:p.id})+'" '+(active?.id===p.id?'aria-current="page"':'')+'>'+esc(label)+'</a>';
 const field=(id,label,content)=>'<label for="'+id+'">'+label+'</label>'+content;
 const own=active&&canManagePlaylists()&&active.owner===actor();
 const create=canManagePlaylists()&&visible.filter(p=>p.owner===actor()).length<4;
 const editor=(p)=>'<form id="playlistEditor" class="sidefield">'+
 field('listName','Playlist name','<input id="listName" maxlength="64" required value="'+esc(p?.name??'')+'">')+
 field('listDescription','Description','<textarea id="listDescription" maxlength="240">'+esc(p?.description??'')+'</textarea>')+
 field('listCover','Artwork','<select id="listCover">'+Object.entries(paletteCovers).map(([k,v])=>'<option value="'+k+'" '+(k===(p?.cover??'harbour')?'selected':'')+'>'+v+'</option>').join('')+'</select>')+
 field('listVisibility','Visibility','<select id="listVisibility"><option value="private">Private · only you</option><option value="public" '+(p?.public?'selected':'')+'>Public · fictional viewers</option></select>')+
 '<button type="submit" class="action primary">'+(p?'Save playlist changes':'Create playlist')+'</button></form>';
 const options=m=>'<option value="'+m.id+'">'+esc(m.title)+'</option>';
 const formItems=own?'<section class="panel sidefield"><h3>Manage titles</h3>'+
 '<form id="attachTitle" class="sidefield">'+field('attachChoice','Title to add','<select id="attachChoice">'+movieList.filter(m=>!active.items.includes(m.id)).map(options).join('')+'</select>')+'<button class="action" '+(active.items.length>=movieList.length?'disabled':'')+'>Add title</button></form>'+
 '<form id="removeTitle" class="sidefield">'+field('removeChoice','Title to remove','<select id="removeChoice">'+active.items.map(id=>movies.get(id)).filter(Boolean).map(options).join('')+'</select>')+'<button class="action" '+(!active.items.length?'disabled':'')+'>Remove title</button></form>'+
 '<details><summary>Delete playlist</summary><p>Deletes this fictional list and its links, not the titles in Library.</p><button type="button" id="confirmListDelete" class="action">Confirm delete playlist</button></details></section>':'';
 const titleList=active?.items.map(id=>movies.get(id)).filter(Boolean)??[];
 root.innerHTML=intro('Group Play','Playlists','Browse fictional public playlists and manage your own.')+
 (!state()?'<p class="mutebox">Use a fictional viewer in Appearance to open Playlists.</p>':
 '<div class="queue-grid"><div class="sidefield"><section class="panel sidefield"><h3>Browse playlists</h3><label for="listSearch">Search playlists</label><input id="listSearch" type="search"><ul id="browseLists" class="queue-list"></ul></section>'+
 (active?'<section class="panel sidefield" data-playlist="'+active.id+'"><p class="small muted">'+(active.public?'Public test playlist':'Private test playlist')+' · '+esc(paletteCovers[active.cover])+'</p><h3>'+esc(active.name)+'</h3><p>'+esc(active.description)+'</p>'+
 (titleList.length?'<ol id="playlistTitles">'+titleList.map(m=>'<li><a href="'+href('details',{id:m.id})+'">'+esc(m.title)+'</a></li>').join('')+'</ol><div><a class="button primary" href="'+href('queue',{playlist:active.id})+'">Play All</a></div>':'<p>No playable titles in this playlist yet.</p>')+'</section>':
 '<p class="mutebox">'+(chosen==='new'?'Choose a name and visibility to create your list.':chosen?'Playlist unavailable.':'No playlists to show.')+'</p>')+
 formItems+'</div><div class="sidefield">'+(own?'<section class="panel sidefield"><h3>Edit playlist</h3>'+editor(active)+'</section>':'')+
 (create?'<section class="panel sidefield"><h3>New playlist</h3>'+(own?'<a class="button" href="'+href('playlists',{id:'new'})+'">New playlist</a>':editor(null))+'</section>':!canManagePlaylists()?'<p class="mutebox">This fictional viewer can browse public playlists but cannot change them.</p>':'<p class="mutebox">The fictional four-playlist limit has been reached.</p>')+'</div></div>')+
 '<p id="playlistStatus" role="status" tabindex="-1"></p>';
 if(!state())return;
 function report(message){q('#playlistStatus').textContent=message;q('#playlistStatus').focus();}
 function showMatches(){
  const needle=q('#listSearch').value.trim().toLowerCase();
  q('#browseLists').innerHTML=visible.filter(p=>(p.name+' '+p.description).toLowerCase().includes(needle)).map(p=>'<li>'+link(p,p.name)+'</li>').join('')||'<li>No matching playlists.</li>';
 }
 q('#listSearch').oninput=showMatches;showMatches();
 function change(edit,done){
  if(!canManagePlaylists()){report('Playlist changes are unavailable to this viewer.');return;}
  const all=allPlaylists(), latest=active?all.find(p=>p.id===active.id&&p.owner===actor()):null;
  if(active&&(!latest||latest.rev!==active.rev)){report('This playlist changed. Reopen it before editing.');return;}
  const result=edit(all,latest);
  if(typeof result==='string'){report(result);return;}
  if(!put(playlistKey,result.rows)){report('Playlist changes were not saved.');return;}
  history.replaceState(null,'',href('playlists',result.id?{id:result.id}:{}));playlists();report(done);
 }
 if(q('#playlistEditor'))q('#playlistEditor').onsubmit=e=>{
  e.preventDefault();const name=q('#listName').value.trim().slice(0,64),description=q('#listDescription').value.trim().slice(0,240),cover=q('#listCover').value;
  if(!name||!Object.hasOwn(paletteCovers,cover)){report('Enter a name and choose sample artwork.');return;}
  const pub=q('#listVisibility').value==='public';
  change((rows,old)=>{
   if(!old&&rows.filter(p=>p.owner===actor()).length>=4)return 'The fictional playlist limit has been reached.';
   const next={id:old?.id??('list-'+crypto.randomUUID()),owner:actor(),name,description,cover,public:pub,items:old?.items??[],rev:(old?.rev??0)+1};
   return {id:next.id,rows:old?rows.map(p=>p.id===old.id?next:p):[...rows,next]};
  },own?'Playlist updated.':'Playlist created.');
 };
 function itemChange(id,adding){
  change((rows,old)=>{
   if(!old||!movies.has(id)||old.items.includes(id)===adding)return 'This title cannot be changed in the playlist.';
   const next={...old,items:adding?[...old.items,id]:old.items.filter(m=>m!==id),rev:old.rev+1};
   return {id:next.id,rows:rows.map(p=>p.id===old.id?next:p)};
  },adding?'Title added.':'Title removed.');
 }
 if(own){
  q('#attachTitle').onsubmit=e=>{e.preventDefault();itemChange(q('#attachChoice').value,true)};
  q('#removeTitle').onsubmit=e=>{e.preventDefault();itemChange(q('#removeChoice').value,false)};
  q('#confirmListDelete').onclick=()=>change((rows,old)=>old?{rows:rows.filter(p=>p.id!==old.id)}:'Playlist unavailable.','Playlist deleted.');
 }
}
const channelKey='channels';
const channelOwners={'blue-hour':'film-fan-a','paper-moons':'film-fan-a','last-tram':'film-fan-a','after-the-rain':'film-fan-b'};
const personalChannels={'film-fan-a':{name:'Viewer A channel',about:'Viewer A’s fictional catalogue.'},'film-fan-b':{name:'Viewer B channel',about:'Viewer B’s fictional catalogue.'},'film-fan-c':{name:'Viewer C channel',about:'No videos in this fictional catalogue yet.'}};
function allChannels(){return get(channelKey,[
 {id:'official-shorts',owner:'staff-fixture',name:'Stream Bandit Spotlight',description:'Official fictional selection.',banner:'harbour',avatar:'rose',official:true,items:['parallel-lines'],rev:0}
]);}
function visibleChannels(){
 const viewer=actor();
 if(!viewer)return [];
 return [myProfileChannel(viewer),
  ...allChannels().filter(c=>c.official||c.owner===viewer)].filter(Boolean);
}
const visibleChannel=id=>visibleChannels().find(c=>c.id===id);
const channelWrite=()=>sameViewer(pageActor)&&pageActor==='film-fan-a'; // synthetic entitlement only
function channels(){
 const chosen=new URLSearchParams(location.search).get('id'), visible=visibleChannels();
 const active=chosen?visibleChannel(chosen):visible[0], editable=active&&!active.profile&&!active.official&&active.owner===actor()&&channelWrite();
 const create=channelWrite()&&allChannels().filter(c=>c.owner===actor()).length<3;
 const eligible=active?movieList.filter(m=>channelOwners[m.id]===actor()&&!active.items.includes(m.id)):[];
 const field=(id,label,html)=>'<label for="'+id+'">'+label+'</label>'+html;
 const opt=m=>'<option value="'+m.id+'">'+esc(m.title)+'</option>';
 const art=(id,k)=>'<select id="'+id+'">'+Object.entries(paletteCovers).map(([value,label])=>'<option value="'+value+'" '+(k===value?'selected':'')+'>'+label+'</option>').join('')+'</select>';
 const editor=c=>'<form id="channelEditor" class="sidefield">'+
 field('channelName','Channel name','<input id="channelName" maxlength="64" required value="'+esc(c?.name??'')+'">')+
 field('channelDescription','Description','<textarea id="channelDescription" maxlength="240">'+esc(c?.description??'')+'</textarea>')+
 field('channelBanner','Banner artwork',art('channelBanner',c?.banner??'harbour'))+
 field('channelAvatar','Avatar artwork',art('channelAvatar',c?.avatar??'rose'))+
 '<button class="action primary">'+(c?'Save channel changes':'Create channel')+'</button></form>';
 const items=active?.items.map(id=>movies.get(id)).filter(Boolean)??[];
 root.innerHTML=intro('Group Play','Channels','Browse your channel, owned extra channels and the official fictional selection.')+
 (!state()?'<p class="mutebox">Use a fictional viewer in Appearance to open Channels.</p>':
 '<div class="queue-grid"><div class="sidefield"><section class="panel sidefield"><h3>Browse channels</h3><label for="channelSearch">Search channels</label><input id="channelSearch" type="search"><ul id="channelList" class="queue-list"></ul></section>'+
 (active?'<section class="panel sidefield"><div class="channel-banner" data-cover="'+esc(active.banner)+'" aria-hidden="true"><span data-cover="'+esc(active.avatar)+'">'+esc(active.name.slice(0,1))+'</span></div><p class="small muted">'+(active.profile?'My profile channel':active.official?'Official · read only':'Owned extra channel')+'</p><h3>'+esc(active.name)+'</h3><p>'+esc(active.description)+'</p><p class="small muted">Banner: '+esc(paletteCovers[active.banner])+' · Avatar: '+esc(paletteCovers[active.avatar])+'</p>'+
 (items.length?'<ol id="channelTitles">'+items.map(m=>'<li><a href="'+href('details',{id:m.id})+'">'+esc(m.title)+'</a></li>').join('')+'</ol><div><a class="button primary" href="'+href('queue',{channel:active.id})+'">Play All</a></div>':'<p>No playable titles in this channel yet.</p>')+'</section>':
 '<p class="mutebox">'+(chosen==='new'?'Create a fictional extra channel.':'Channel unavailable.')+'</p>')+
 (editable?'<section class="panel sidefield"><h3>Manage channel titles</h3>'+
 '<form id="attachChannelTitle" class="sidefield">'+field('channelAttach','Title to assign','<select id="channelAttach">'+eligible.map(opt).join('')+'</select>')+'<button class="action" '+(!eligible.length?'disabled':'')+'>Assign title</button><p class="small muted">An owned title can be in one extra channel. Assigning it moves it from the previous one.</p></form>'+
 '<form id="detachChannelTitle" class="sidefield">'+field('channelDetach','Title to remove','<select id="channelDetach">'+items.map(opt).join('')+'</select>')+'<button class="action" '+(!items.length?'disabled':'')+'>Remove title from channel</button></form>'+
 '<details><summary>Delete channel</summary><p>Remove all assigned titles before deleting the channel.</p><button type="button" id="confirmChannelDelete" class="action">Confirm delete channel</button></details></section>':'')+'</div><div class="sidefield">'+
 (editable?'<section class="panel sidefield"><h3>Edit channel</h3>'+editor(active)+'</section>':'')+
 (create?'<section class="panel sidefield"><h3>New extra channel</h3>'+(editable?'<a class="button" href="'+href('channels',{id:'new'})+'">New extra channel</a>':editor(null))+'</section>':!channelWrite()?'<p class="mutebox">This fictional viewer cannot manage extra channels.</p>':'<p class="mutebox">The fictional three-extra-channel limit has been reached.</p>')+'</div></div>')+
 '<p id="channelStatus" role="status" tabindex="-1"></p>';
 if(!state())return;
 const report=message=>{q('#channelStatus').textContent=message;q('#channelStatus').focus()};
 const matches=()=>{
  const needle=q('#channelSearch').value.trim().toLowerCase();
  q('#channelList').innerHTML=visible.filter(c=>(c.name+' '+c.description).toLowerCase().includes(needle)).map(c=>'<li><a class="button" '+(c.id===active?.id?'aria-current="page" ':'')+'href="'+href('channels',{id:c.id})+'">'+esc(c.name)+'</a></li>').join('')||'<li>No matching channels.</li>';
 };
 q('#channelSearch').oninput=matches;matches();
 function change(fn,message){
  if(!channelWrite()){report('Channel changes are unavailable to this viewer.');return;}
  const rows=allChannels(), prior=editable?rows.find(c=>c.id===active.id&&!c.official&&c.owner===actor()):null;
  if(editable&&(!prior||prior.rev!==active.rev)){report('This channel changed. Reopen it before editing.');return;}
  const result=fn(rows,prior);
  if(typeof result==='string'){report(result);return;}
  if(!put(channelKey,result.rows)){report('Channel changes were not saved.');return;}
  history.replaceState(null,'',href('channels',result.id?{id:result.id}:{}));channels();report(message);
 }
 if(q('#channelEditor'))q('#channelEditor').onsubmit=e=>{
  e.preventDefault();
  const name=q('#channelName').value.trim().slice(0,64),description=q('#channelDescription').value.trim().slice(0,240),banner=q('#channelBanner').value,avatar=q('#channelAvatar').value;
  if(!name||!Object.hasOwn(paletteCovers,banner)||!Object.hasOwn(paletteCovers,avatar)){report('Enter a name and choose sample artwork.');return;}
  change((rows,prior)=>{
   if(!prior&&rows.filter(c=>c.owner===actor()).length>=3)return 'The fictional extra-channel limit has been reached.';
   const c={id:prior?.id??('channel-'+crypto.randomUUID()),owner:actor(),name,description,banner,avatar,items:prior?.items??[],official:false,rev:(prior?.rev??0)+1};
   return {id:c.id,rows:prior?rows.map(x=>x.id===c.id?c:x):[...rows,c]};
  },editable?'Channel updated.':'Channel created.');
 };
 if(!editable)return;
 function assign(id,add){
  change((rows,c)=>{
   if(!c||channelOwners[id]!==actor()||c.items.includes(id)===add)return 'Choose an eligible owned title.';
   return {id:c.id,rows:rows.map(x=>{
    if(x.id===c.id)return {...x,rev:x.rev+1,items:add?[...x.items,id]:x.items.filter(m=>m!==id)};
    if(add&&!x.official&&x.owner===actor()&&x.items.includes(id))return {...x,rev:x.rev+1,items:x.items.filter(m=>m!==id)};
    return x;
   })};
  },add?'Title assigned.':'Title removed from this channel.');
 }
 q('#attachChannelTitle').onsubmit=e=>{e.preventDefault();assign(q('#channelAttach').value,true)};
 q('#detachChannelTitle').onsubmit=e=>{e.preventDefault();assign(q('#channelDetach').value,false)};
 q('#confirmChannelDelete').onclick=()=>change((rows,c)=>!c?'Channel unavailable.':c.items.length?'Remove assigned titles before deleting this channel.':{rows:rows.filter(x=>x.id!==c.id)},'Channel deleted.');
}
const myChannelKey='profile-channel';
const mySubmissions={
 'film-fan-a':[{title:'Fictional studio trailer',status:'In review'}],
 'film-fan-b':[{title:'Fictional shoreline clip',status:'Draft'}]
};
function ownMedia(viewer){return movieList.filter(m=>channelOwners[m.id]===viewer)}
function myProfileChannel(viewer){
 if(!viewer||viewer!==actor())return null;
 const base=personalChannels[viewer], settings=get(actorKey(viewer,myChannelKey),{});
 if(!base)return null;
 return {id:'profile-'+viewer,owner:viewer,profile:true,name:settings.name||base.name,description:settings.description??base.about,
 banner:settings.banner??'orchard',avatar:settings.avatar??'harbour',items:ownMedia(viewer).map(m=>m.id),rev:settings.rev??0};
}
function personalVideos(viewer,query){
 const term=String(query??'').slice(0,120).trim().toLowerCase();
 return ownMedia(viewer).filter(m=>(m.title+' '+m.desc+' '+m.f).toLowerCase().includes(term));
}
function myChannel(){
 const p=myProfileChannel(actor());
 if(!p){root.innerHTML=intro('Group Play','My Channel','Choose a fictional viewer in Appearance to open your channel.');return;}
 const viewer=p.owner, canEdit=sameViewer(pageActor)&&viewer!=='film-fan-b';
 const field=(id,label,html)=>'<label for="'+id+'">'+label+'</label>'+html;
 const art=(id,k)=>'<select id="'+id+'">'+Object.entries(paletteCovers).map(([value,label])=>'<option value="'+value+'" '+(k===value?'selected':'')+'>'+label+'</option>').join('')+'</select>';
 const mine=mySubmissions[viewer]??[];
 const stats='<div class="actions"><a class="button" href="'+file('channels')+'">Browse channels</a><a class="button" href="'+file('playlists')+'">Browse playlists</a><a class="button" href="'+file('collections')+'">Browse collections</a></div>';
 root.innerHTML=intro('Group Play','My Channel','Your creator channel, videos and submission status in one place.')+
 '<div class="queue-grid"><section class="panel sidefield"><div class="channel-banner" data-cover="'+esc(p.banner)+'" aria-hidden="true"><span data-cover="'+esc(p.avatar)+'">'+esc(p.name.slice(0,1))+'</span></div><h3>'+esc(p.name)+'</h3><p>'+esc(p.description)+'</p>'+stats+
 '<h3>Your videos</h3><label for="myVideoSearch">Search your videos</label><input id="myVideoSearch" type="search" maxlength="120"><p id="myVideoCount" class="small muted"></p>'+
 '<ol id="myVideoList"></ol><div><a class="button primary" id="myPlayAll">Play All shown videos</a></div>'+
 '<h3>Your sample submissions</h3>'+(mine.length?'<ul class="safe-list">'+mine.map(m=>'<li>'+esc(m.title)+' · '+esc(m.status)+'</li>').join('')+'</ul>':'<p>No sample submissions.</p>')+'</section>'+
 '<section class="panel sidefield"><h3>Channel profile</h3>'+
 (canEdit?'<form id="myChannelEditor" class="sidefield">'+field('myChannelName','Channel name','<input id="myChannelName" required maxlength="64" value="'+esc(p.name)+'">')+
 field('myChannelAbout','About your channel','<textarea id="myChannelAbout" maxlength="240">'+esc(p.description)+'</textarea>')+
 field('myBanner','Banner artwork',art('myBanner',p.banner))+field('myAvatar','Avatar artwork',art('myAvatar',p.avatar))+
 '<button class="action primary">Save profile channel</button></form><details><summary>Clear custom name and About</summary><p>Only available when this channel owns no videos. Your artwork and sign-in stay as they are.</p><button class="action" type="button" id="clearMyChannel">Confirm clear channel name and About</button></details>':
 '<p>This fictional viewer can view their channel but cannot edit its profile.</p>')+
 '<p id="myChannelStatus" role="status" tabindex="-1"></p></section></div>';
 const search=q('#myVideoSearch');search.value=new URLSearchParams(location.search).get('q')?.slice(0,120)??'';
 function repaint(){
  const list=personalVideos(viewer,search.value);
  q('#myVideoCount').textContent=list.length?list.length+' '+(list.length===1?'video shown':'videos shown'):'No matching videos in your channel.';
  q('#myVideoList').innerHTML=list.map(m=>'<li><a href="'+href('details',{id:m.id})+'">'+esc(m.title)+'</a></li>').join('');
  const play=q('#myPlayAll');play.hidden=!list.length;
  play.href=href('queue',{mychannel:p.id,q:search.value});
  history.replaceState(null,'',href('my-channel',search.value?{q:search.value}:{}));
 }
 search.oninput=repaint;repaint();
 if(!canEdit)return;
 function report(message){q('#myChannelStatus').textContent=message;q('#myChannelStatus').focus();}
 function update(patch,message){
  if(!sameViewer(viewer)||viewer==='film-fan-b'){report('Profile changes are unavailable to this viewer.');return;}
  const latest=myProfileChannel(viewer);
  if(!latest||latest.rev!==p.rev){report('This channel changed in another tab. Reload before saving.');return;}
  const key=actorKey(viewer,myChannelKey),old=get(key,{});
  if(!put(key,{...old,...patch,rev:p.rev+1})){report('Profile channel was not saved.');return;}
  myChannel();report(message);
 }
 q('#myChannelEditor').onsubmit=e=>{
  e.preventDefault();
  const name=q('#myChannelName').value.trim().slice(0,64),description=q('#myChannelAbout').value.trim().slice(0,240),banner=q('#myBanner').value,avatar=q('#myAvatar').value;
  if(!name||!Object.hasOwn(paletteCovers,banner)||!Object.hasOwn(paletteCovers,avatar)){report('Enter a name and choose available artwork.');return;}
  update({name,description,banner,avatar},'Profile channel saved.');
 };
 q('#clearMyChannel').onclick=()=>{
  if(ownMedia(viewer).length){report('This channel still owns videos. The name and About were not cleared.');return;}
  update({name:null,description:null},'Custom name and About cleared.');
 };
}
const collectionKey='collections';
const mainCollectionTitles=new Set(['parallel-lines']);
function allCollections(){return get(collectionKey,[
 {id:'staff-selection',owner:'staff-fixture',name:'Staff selection',description:'A read-only fictional Stream Bandit collection.',cover:'harbour',items:['parallel-lines'],rev:0},
 {id:'shoreline-collection',owner:'film-fan-b',name:'Shoreline collection',description:'An editable test collection with deletion disabled.',cover:'orchard',items:['after-the-rain'],rev:0}
]);}
const visibleCollections=()=>state()?allCollections():[];
const visibleCollection=id=>visibleCollections().find(c=>c.id===id);
function collectionAccess(c){
 const viewer=actor(), valid=sameViewer(pageActor), own=valid&&c?.owner===viewer;
 return {create:valid&&viewer==='film-fan-a',edit:own&&['film-fan-a','film-fan-b'].includes(viewer),link:own&&['film-fan-a','film-fan-b'].includes(viewer),remove:own&&viewer==='film-fan-a'};
}
const canAddToCollection=id=>movies.has(id)&&(channelOwners[id]===actor()||mainCollectionTitles.has(id));
function collections(){
 const id=new URLSearchParams(location.search).get('id'), rows=visibleCollections();
 const active=id?visibleCollection(id):rows[0], access=collectionAccess(active);
 const create=access.create&&rows.filter(c=>c.owner===actor()).length<4;
 const fields=(id,label,node)=>'<label for="'+id+'">'+label+'</label>'+node;
 const opt=(m,note='')=>'<option value="'+m.id+'">'+esc(m.title+(note?' · '+note:''))+'</option>';
 const editor=c=>'<form id="collectionEditor" class="sidefield">'+fields('colName','Collection name','<input id="colName" maxlength="64" required value="'+esc(c?.name??'')+'">')+
 fields('colDescription','Description','<textarea id="colDescription" maxlength="240">'+esc(c?.description??'')+'</textarea>')+
 fields('colCover','Artwork','<select id="colCover"><option value="">First title artwork</option>'+Object.entries(paletteCovers).map(([v,l])=>'<option value="'+v+'" '+(v===c?.cover?'selected':'')+'>'+l+'</option>').join('')+'</select>')+
 '<button class="action primary">'+(c?'Save collection changes':'Create collection')+'</button></form>';
 const items=active?.items.map(id=>movies.get(id)).filter(Boolean)??[];
 const attachable=active?movieList.filter(m=>canAddToCollection(m.id)&&!active.items.includes(m.id)):[];
 const art=active?(active.cover?'<div class="channel-banner" data-cover="'+esc(active.cover)+'" aria-hidden="true"></div>':items[0]?artwork(items[0]):''):'';
 root.innerHTML=intro('Group Play','Collections','Browse curated collections or organise your own set of titles.')+
 (!state()?'<p class="mutebox">Use a fictional viewer in Appearance to open Collections.</p>':
 '<div class="queue-grid"><div class="sidefield"><section class="panel sidefield"><h3>Browse collections</h3><label for="collectionSearch">Search collections</label><input id="collectionSearch" type="search"><ul id="collectionList" class="queue-list"></ul></section>'+
 (active?'<section class="panel sidefield">'+art+'<h3>'+esc(active.name)+'</h3><p>'+esc(active.description)+'</p><p class="small muted">'+(access.edit?'Your collection':'Read and play only')+(access.remove?'':' · Removal locked')+'</p>'+
 (items.length?'<ol id="collectionTitles">'+items.map(m=>'<li><a href="'+href('details',{id:m.id})+'">'+esc(m.title)+'</a></li>').join('')+'</ol><div><a class="button primary" href="'+href('queue',{collection:active.id})+'">Play All</a></div>':'<p>No playable titles in this collection yet.</p>')+'</section>':
 '<p class="mutebox">'+(id==='new'?'Choose a name for the new collection.':'Collection unavailable.')+'</p>')+
 (access.link?'<section class="panel sidefield"><h3>Manage collection titles</h3>'+
 '<form class="sidefield" id="collectionAttach">'+fields('colAttach','Title to add','<select id="colAttach">'+attachable.map(m=>opt(m,mainCollectionTitles.has(m.id)?'Main Library':'My title')).join('')+'</select>')+'<button class="action" '+(!attachable.length?'disabled':'')+'>Add title to collection</button></form>'+
 '<form class="sidefield" id="collectionDetach">'+fields('colDetach','Title to remove','<select id="colDetach">'+items.map(m=>opt(m)).join('')+'</select>')+'<button class="action" '+(!items.length?'disabled':'')+'>Remove title from collection</button></form></section>':'')+'</div>'+
 '<div class="sidefield">'+(access.edit?'<section class="panel sidefield"><h3>Edit collection</h3>'+editor(active)+'</section>':'')+
 (create?'<section class="panel sidefield"><h3>New collection</h3>'+(access.edit?'<a class="button" href="'+href('collections',{id:'new'})+'">New collection</a>':editor(null))+'</section>':'')+
 (access.remove?'<section class="panel"><details><summary>Remove collection</summary><p>This removes the collection and its links, not the Library titles.</p><button type="button" class="action" id="confirmCollectionRemove">Confirm remove collection</button></details></section>':'')+'</div></div>')+
 '<p id="collectionStatus" role="status" tabindex="-1"></p>';
 if(!state())return;
 function report(message){q('#collectionStatus').textContent=message;q('#collectionStatus').focus();}
 function matches(){
  const text=q('#collectionSearch').value.trim().toLowerCase();
  q('#collectionList').innerHTML=rows.filter(c=>(c.name+' '+c.description).toLowerCase().includes(text)).map(c=>'<li><a class="button" '+(c.id===active?.id?'aria-current="page" ':'')+'href="'+href('collections',{id:c.id})+'">'+esc(c.name)+'</a></li>').join('')||'<li>No matching collections.</li>';
 }
 q('#collectionSearch').oninput=matches;matches();
 function change(op,fn,message){
  const rows=allCollections(), target=active?rows.find(c=>c.id===active.id):null;
  if(!collectionAccess(target)[op]){report('This viewer cannot make that collection change.');return;}
  if(op!=='create'&&(!target||target.rev!==active.rev)){report('This collection changed. Reopen it before editing.');return;}
  const result=fn(rows,target);
  if(typeof result==='string'){report(result);return;}
  if(!put(collectionKey,result.rows)){report('Collection changes were not saved.');return;}
  history.replaceState(null,'',href('collections',result.id?{id:result.id}:{}));collections();report(message);
 }
 if(q('#collectionEditor'))q('#collectionEditor').onsubmit=e=>{
  e.preventDefault();const name=q('#colName').value.trim().slice(0,64),description=q('#colDescription').value.trim().slice(0,240),cover=q('#colCover').value,op=access.edit?'edit':'create';
  if(!name||(cover&&!Object.hasOwn(paletteCovers,cover))){report('Enter a name and choose available artwork.');return;}
  change(op,(rows,old)=>{
   if(op==='create'&&rows.filter(c=>c.owner===actor()).length>=4)return 'The fictional collection limit has been reached.';
   const c={id:op==='edit'?old.id:'collection-'+crypto.randomUUID(),owner:actor(),name,description,cover,items:op==='edit'?old.items:[],rev:op==='edit'?old.rev+1:1};
   return {id:c.id,rows:op==='edit'?rows.map(x=>x.id===c.id?c:x):[...rows,c]};
  },op==='edit'?'Collection updated.':'Collection created.');
 };
 function editItems(id,add){
  change('link',(rows,c)=>{
   if(!movies.has(id)||c.items.includes(id)===add||(add&&!canAddToCollection(id)))return 'Choose an eligible title.';
   const next={...c,rev:c.rev+1,items:add?[...c.items,id]:c.items.filter(x=>x!==id)};
   return {id:c.id,rows:rows.map(x=>x.id===c.id?next:x)};
  },add?'Title added to collection.':'Title removed from collection.');
 }
 if(access.link){q('#collectionAttach').onsubmit=e=>{e.preventDefault();editItems(q('#colAttach').value,true)};q('#collectionDetach').onsubmit=e=>{e.preventDefault();editItems(q('#colDetach').value,false)};}
 if(access.remove)q('#confirmCollectionRemove').onclick=()=>change('remove',(rows,c)=>({rows:rows.filter(x=>x.id!==c.id)}),'Collection removed.');
}
function queuePlayer(){
 const params=new URLSearchParams(location.search);
 const playlistId=params.get('playlist'),channelId=params.get('channel'),myId=params.get('mychannel'),colId=params.get('collection');
 if([playlistId,channelId,myId,colId].filter(Boolean).length>1){root.innerHTML=backLibrary()+intro('Group Play','Queue unavailable','Choose one source for this queue.');return;}
 const sourceId=playlistId||channelId||myId||colId, type=colId?'collection':channelId||myId?'channel':'playlist', plural=myId?'my-channel':type+'s';
 const myFilter=params.get('q')??'';
 const visibleSource=myId?(id=>{const c=myProfileChannel(actor());return c?.id===id?{...c,items:personalVideos(c.owner,myFilter).map(m=>m.id)}:null}):colId?visibleCollection:channelId?visibleChannel:visiblePlaylist;
 const selectedSource=sourceId?visibleSource(sourceId):null;
 if(sourceId&&!selectedSource){root.innerHTML='<a class="button" href="'+file(plural)+'">Back to '+(colId?'Collections':myId?'My Channel':channelId?'Channels':'Playlists')+'</a>'+intro('Group Play',colId?'Collection unavailable':channelId||myId?'Channel unavailable':'Playlist unavailable','This '+type+' is no longer available to this viewer.');return;}
 const backQueueSource=selectedSource?'<p><a href="'+href(plural,myId?(myFilter?{q:myFilter}:{}):{id:sourceId})+'">← Back to '+type+'</a></p>':backLibrary();
 const ids=selectedSource?selectedSource.items.filter(id=>movies.has(id)):params.has('list')?[...new Set(params.get('list').split(',').slice(0,40).filter(id=>movies.has(id)))]:movieList.map(m=>m.id);
 if(!ids.length){root.innerHTML=backQueueSource+intro('Watch / Play All','Queue is empty','Choose a list with playable titles to start a new queue.');return;}
 let index=Math.max(0,ids.indexOf(params.get('id'))), mediaId=null;
 let audio=null,source=null,gain=null;
 const volume=()=>Number(q('#queueVolume').value), status=message=>{q('#queueStatus').textContent=message};
 root.innerHTML=backQueueSource+intro('Watch / Play All','Player 2',selectedSource?esc(selectedSource.name):'Play a fictional queue without changing the single-title player.')+
 '<div class="queue-grid"><section class="panel sidefield"><p class="eyebrow" id="queuePosition"></p><h3 id="queueTitle"></h3><p id="queueDesc"></p>'+
 '<div class="queue-stage"><video controls playsinline preload="metadata" aria-label="Queue sample video"></video></div>'+
 '<div class="queue-controls sidefield"><p class="muted small" data-comfort-reminder>'+comfortText()+'</p><div class="actions"><button type="button" class="action" id="queuePrev">Previous</button><button type="button" class="action" id="queuePlay">Play</button><button type="button" class="action" id="queueNext">Next</button>'+
 '<button type="button" class="action" id="queueBack10">Back 10 seconds</button><button type="button" class="action" id="queueForward10">Forward 10 seconds</button><button type="button" class="action" id="queueFullscreen">Fullscreen</button><button type="button" class="action" id="queuePiP">Picture-in-picture</button></div>'+
 '<div class="actions"><label>Volume <input id="queueVolume" type="range" min="0" max="1" step=".05" value="1"></label><label for="queueBoost">Audio boost</label><select id="queueBoost"><option value="1">Normal 100%</option><option value="1.5">150%</option><option value="2">200%</option><option value="3">300%</option><option value="4">400%</option></select></div></div>'+
 '<div class="actions"><a class="button" id="queueDetails">Title details</a></div><p id="queueStatus" role="status"></p></section>'+
 '<aside class="panel"><h3>Up next</h3><ol class="queue-list" id="queueItems"></ol></aside></div>';
 const video=q('video'), stage=q('.queue-stage');
 const list=q('#queueItems');
 ids.forEach((id,i)=>{
  const li=document.createElement('li'), b=document.createElement('button');
  b.type='button';b.className='button';b.textContent=(i+1)+'. '+movies.get(id).title;
  b.onclick=()=>load(i,!video.paused&&i!==index);li.append(b);list.append(li);
 });
 function save(){
  if(!sameViewer(pageActor)||!mediaId||mediaId!==ids[index]||!video.currentTime)return;
  const p=progress();p[mediaId]={time:video.currentTime,ended:video.ended,when:Date.now()};put(actorKey(pageActor,'progress'),p);
 }
 function load(i,play=false){
  if(i<0||i>=ids.length||invalidated)return;
  if(mediaId===ids[i])return;
  save();mediaId=null;
  video.pause(); index=i; const m=movies.get(ids[i]);
  q('#queueTitle').textContent=m.title;q('#queueDesc').textContent=m.desc;
  q('#queuePosition').textContent='Title '+(i+1)+' of '+ids.length;
  q('#queuePrev').disabled=i===0;q('#queueNext').disabled=i===ids.length-1;
  q('#queueDetails').href=href('details',{id:m.id});q('#queuePlay').textContent='Play';
  Array.from(list.children).forEach((li,j)=>li.firstChild.setAttribute('aria-current',String(i===j)));
  const url=new URL(location.href);url.searchParams.set('id',m.id);history.replaceState(null,'',url);
  status(''); const to=m.id;
  video.onloadedmetadata=()=>{
   if(ids[index]!==to||invalidated)return;
   mediaId=to;
   const previous=progress()[to];
   if(previous&&!previous.ended&&previous.time<video.duration-.25)video.currentTime=previous.time;
   if(play)video.play().catch(()=>{if(mediaId===to)status('Press Play to continue.')});
  };
  video.src=window.StreamBanditV11TestClip;
 }
 video.addEventListener('play',()=>{q('#queuePlay').textContent='Pause'});
 video.addEventListener('pause',()=>{q('#queuePlay').textContent='Play';save()});
 video.addEventListener('ended',()=>{
  if(mediaId!==ids[index]||invalidated)return;
  save();if(index<ids.length-1)load(index+1,true);else status('End of queue.');
 });
 video.addEventListener('error',()=>status('This sample could not play. Choose another title or return to Library.'));
 window.addEventListener('pagehide',save,{once:true});
 q('#queuePrev').onclick=()=>load(index-1,!video.paused);
 q('#queueNext').onclick=()=>load(index+1,!video.paused);
 q('#queuePlay').onclick=()=>{if(video.paused)video.play().catch(()=>status('This sample could not start.'));else video.pause()};
 const seek=n=>{if(Number.isFinite(video.duration))video.currentTime=Math.max(0,Math.min(video.duration,video.currentTime+n))};
 q('#queueBack10').onclick=()=>seek(-10);q('#queueForward10').onclick=()=>seek(10);
 q('#queueVolume').oninput=()=>{video.volume=volume()};
 q('#queueFullscreen').onclick=async()=>{try{if(!stage.requestFullscreen)throw Error();await stage.requestFullscreen()}catch{status('Fullscreen is unavailable in this browser.')}};
 q('#queuePiP').onclick=async()=>{try{if(!document.pictureInPictureEnabled||!video.requestPictureInPicture)throw Error();await video.requestPictureInPicture()}catch{status('Picture-in-picture is unavailable in this browser.')}};
 q('#queueBoost').onchange=async()=>{
  try{
   if(!audio){
    const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)throw Error();
    audio=new Audio();source=audio.createMediaElementSource(video);gain=audio.createGain();source.connect(gain);gain.connect(audio.destination);
   }
   await audio.resume();gain.gain.value=Number(q('#queueBoost').value);status('Audio boost set to '+q('#queueBoost').selectedOptions[0].textContent+'.');
  }catch{q('#queueBoost').value='1';status('Audio boost is unavailable in this browser.')}
 };
 if(selectedSource){
  const check=()=>{const latest=visibleSource(sourceId);if(!latest||latest.rev!==selectedSource.rev)refreshViewer()};
  window.addEventListener('storage',e=>{if(e.key===key+':'+(myId||selectedSource.profile?actorKey(pageActor,myChannelKey):colId?collectionKey:channelId?channelKey:playlistKey))check()});
  window.addEventListener('pageshow',check);
 }
 load(index);
}
function shelf(){const tabs=[['watchlist','Watchlist'],['favourites','Favourites'],['likes','Likes'],['continue','Continue watching'],['history','History']];
 const choice=new URLSearchParams(location.search).get('tab');const active=tabs.some(([id])=>id===choice)?choice:'watchlist';
 const data=active==='history'?lastList():active==='continue'?unfinished():movieList.filter(m=>core.isSaved(active,m.id));
 root.innerHTML=intro('Watch / Personal','Saved & history','Your saves and playback progress are separate from Social.')+'<nav class="actions" aria-label="Saved sections">'+tabs.map(([id,label])=>'<a class="button '+(id===active?'primary':'')+'" '+(id===active?'aria-current="page"':'')+' href="'+href('saved',{tab:id})+'">'+label+'</a>').join('')+'</nav><p class="small muted" style="margin:1rem 0">'+(!state()?'Use the fictional viewer in Appearance to test saved lists.':data.length+' titles in this section.')+'</p>'+cards(data,{},active==='continue');}
const genreKey='managed-genres';
const genreSlug=name=>String(name).trim().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
function managedGenres(){return get(genreKey,[
 {slug:'documentary',name:'Documentary',description:'Real stories in the fictional catalogue.',active:true},
 {slug:'short-films',name:'Short films',description:'A managed genre with no titles yet.',active:true},
 {slug:'retired-sample',name:'Retired sample genre',description:'Not in public browse.',active:false}
]);}
function genreFacets(){
 const found=new Map();
 for(const m of movieList){
  const k=genreSlug(m.f),row=found.get(k)??{slug:k,name:m.f,description:'',count:0,managed:false,active:true};
  found.set(k,{...row,count:row.count+1});
 }
 for(const g of managedGenres()){found.set(g.slug,{...g,count:found.get(g.slug)?.count??0,managed:true});}
 return new Map([...found].filter(([,g])=>g.active));
}
function genreQuery(p){
 const result={};
 for(const [key,cap] of [['genre',60],['find',80],['q',100],['facets',16],['sort',16]]){const v=p.get(key);if(v)result[key]=v.slice(0,cap)}
 return result;
}
function genres(){
 const p=genreQuery(new URLSearchParams(location.search)), allow=()=>sameViewer(pageActor)&&pageActor==='film-fan-a';
 let active=p.genre??'all';
 root.innerHTML=intro('Browse','Genres','Find titles by genre. The title results and genre list have separate filters.')+
 '<div class="queue-grid genre-grid"><aside class="panel sidefield" aria-label="Genre picker"><h3>Browse genres</h3><label for="genreSearch">Search genres</label><input id="genreSearch" type="search" maxlength="80">'+
 '<label for="genreSort">Sort genres</label><select id="genreSort"><option value="count">Most titles</option><option value="az">Name A–Z</option><option value="managed">Managed first</option></select><div id="genreChoices" class="genre-choices" role="group" aria-label="Genre filters"></div></aside>'+
 '<section class="panel sidefield" aria-label="Titles by genre"><h3 id="genreTitleHeading"></h3>'+
 '<div class="genre-filters"><label for="genreMovieSearch">Search titles in this genre</label><input id="genreMovieSearch" type="search" maxlength="100">'+
 '<label for="genreMovieSort">Sort titles</label><select id="genreMovieSort"><option value="recent">Newest added</option><option value="title">Title A–Z</option><option value="year">Release year</option></select></div>'+
 '<p id="genreCount" class="muted small" role="status"></p><div id="genreResults"></div></section></div>'+
 (allow()?'<section class="panel sidefield genre-admin"><h3>Manage fictional genres</h3><p class="muted">These changes affect labels in this test browser, never Library titles.</p><form class="sidefield" id="genreNew"><label for="newGenre">Genre name</label><input id="newGenre" maxlength="60" required><label for="genreDescription">Description</label><textarea id="genreDescription" maxlength="200"></textarea><button class="action primary">Create managed genre</button></form>'+
 '<form class="sidefield" id="genreRemove"><label for="deleteGenre">Managed genre to delete</label><select id="deleteGenre"></select><label for="genreConfirm">Type the genre name to confirm deletion</label><input id="genreConfirm" maxlength="60" required><button class="action">Delete genre label</button></form><p id="genreAdminStatus" role="status"></p></section>':'');
 const find=q('#genreSearch'), query=q('#genreMovieSearch'), facetSort=q('#genreSort'), titleSort=q('#genreMovieSort');
 find.value=p.find??'';query.value=p.q??'';
 facetSort.value=['count','az','managed'].includes(p.facets)?p.facets:'count';
 titleSort.value=['recent','title','year'].includes(p.sort)?p.sort:'recent';
 function repaint(){
  const facets=genreFacets();if(active!=='all'&&!facets.has(active))active='all';
  const term=find.value.trim().toLowerCase(), titleTerm=query.value.trim().toLowerCase();
  const byName=(a,b)=>a.name.localeCompare(b.name), sorted=[...facets.values()].filter(g=>g.name.toLowerCase().includes(term));
  sorted.sort((a,b)=>facetSort.value==='az'?byName(a,b):facetSort.value==='managed'?Number(b.managed)-Number(a.managed)||byName(a,b):b.count-a.count||byName(a,b));
  const visible=[{name:'All genres',slug:'all',count:movieList.length,description:''},...sorted];
  q('#genreChoices').innerHTML=visible.map(g=>'<button type="button" class="action" aria-label="'+esc(g.name)+'" aria-pressed="'+(g.slug===active)+'" data-genre="'+esc(g.slug)+'"><strong>'+esc(g.name)+'</strong><span>'+g.count+' '+(g.count===1?'title':'titles')+'</span>'+(g.description?'<small>'+esc(g.description)+'</small>':'')+'</button>').join('')+(sorted.length?'':'<p class="muted">No matching genres.</p>');
  let titles=movieList.filter(m=>(active==='all'||genreSlug(m.f)===active)&&(m.title+' '+m.desc+' '+m.f+' '+m.year).toLowerCase().includes(titleTerm));
  if(titleSort.value==='title')titles.sort((a,b)=>a.title.localeCompare(b.title));
  if(titleSort.value==='year')titles.sort((a,b)=>b.year-a.year||a.title.localeCompare(b.title));
  const here={genre:active,find:find.value,q:query.value,facets:facetSort.value,sort:titleSort.value};
  history.replaceState(null,'',href('genres',here));
  q('#genreTitleHeading').textContent=active==='all'?'All genres':facets.get(active).name+' titles';
  q('#genreCount').textContent=titles.length+' '+(titles.length===1?'title shown':'titles shown');
  q('#genreResults').innerHTML=cards(titles,{from:'genres',...here});
 }
 q('#genreChoices').onclick=e=>{const button=e.target.closest('[data-genre]');if(!button)return;active=button.dataset.genre;repaint();q('#genreChoices').querySelector('[aria-pressed=true]')?.focus()};
 find.oninput=query.oninput=facetSort.onchange=titleSort.onchange=repaint;
 function removalList(){
  if(!allow())return;const select=q('#deleteGenre'), values=managedGenres().filter(g=>g.active);
  select.innerHTML=values.map(g=>'<option value="'+esc(g.slug)+'">'+esc(g.name)+'</option>').join('');
  q('#genreRemove button').disabled=!values.length;
 }
 if(allow()){
  const status=m=>{q('#genreAdminStatus').textContent=m};
  q('#genreNew').onsubmit=e=>{
   e.preventDefault();if(!allow()){status('Genre management is unavailable.');return;}
   const name=q('#newGenre').value.trim().slice(0,60),slug=genreSlug(name), description=q('#genreDescription').value.trim().slice(0,200), old=managedGenres();
   if(!slug||slug==='all'||old.some(g=>g.slug===slug)){status('Choose a unique managed genre name.');return;}
   if(!put(genreKey,[...old,{slug,name,description,active:true}])){status('Genre was not saved.');return;}
   active=slug;find.value='';query.value='';e.target.reset();repaint();removalList();status('Managed genre added.');
  };
  q('#genreRemove').onsubmit=e=>{
   e.preventDefault();if(!allow()){status('Genre management is unavailable.');return;}
   const old=managedGenres(), target=old.find(g=>g.slug===q('#deleteGenre').value&&g.active);
   if(!target||q('#genreConfirm').value.trim()!==target.name){status('Type the exact genre name to confirm.');return;}
   if(!put(genreKey,old.filter(g=>g.slug!==target.slug))){status('Genre was not deleted.');return;}
   if(active===target.slug)active='all';
   q('#genreConfirm').value='';repaint();removalList();status('Managed label deleted. No titles were changed.');
  };
 }
 removalList();repaint();
}
const searchTypes={all:'All',movie:'Titles',genre:'Genres',channel:'Channels',playlist:'Playlists',page:'Pages'};
function searchParams(p){
 const q=(p.get('q')??'').slice(0,120), type=p.get('type'), order=p.get('order');
 return {q,type:Object.hasOwn(searchTypes,type)?type:'all',order:['best','title','type','newest'].includes(order)?order:'best'};
}
function searchInventory(){
 const pages=[
  ['Watch','watch','Home and continue watching.'],['Library','library','Browse and filter the catalogue.'],
  ['Continue Watching','saved','Resume an unfinished title.',{tab:'continue'}],['Saved & history','saved','Likes, favourites, watchlist and playback history.'],['Genres','genres','Browse titles by genre.'],
  ['Settings','settings','Choose appearance and viewer preferences.'],['Accessibility','settings','Text size, contrast and motion settings.',{tab:'accessibility'}],
  ['Player 2','queue','Play All and queue playback.'],['Channels','channels','Browse channels.'],['Playlists','playlists','Browse playlists.'],
  ['Collections','collections','Browse collections.'],['My Channel','my-channel','Your creator channel, videos and submissions.'],
  ['Creator Studio','studio','Open the Builder entry, not its drafts or inbox.'],['About Stream Bandit','about','Platform help, contact and feedback.']
 ];
 return [
  ...movieList.map(m=>({type:'movie',id:m.id,title:m.title,description:m.desc,terms:m.f+' '+m.year,year:m.year,m})),
  ...[...genreFacets().values()].map(g=>({type:'genre',id:g.slug,title:g.name,description:g.description||'Browse titles in this genre.',url:href('genres',{genre:g.slug})})),
  ...visibleChannels().map(c=>({type:'channel',id:c.id,title:c.name,description:c.description,url:href('channels',{id:c.id})})),
  ...visibleSearchPlaylists().map(p=>({type:'playlist',id:p.id,title:p.name,description:p.description,url:href('playlists',{id:p.id})})),
  ...pages.filter(([,view])=>state()||!['channels','playlists','collections','my-channel','studio','about'].includes(view))
   .map(([title,page,description,params])=>({type:'page',title,description,url:href(page,params??{})}))
 ];
}
const visibleSearchPlaylists=()=>state()?allPlaylists().filter(p=>p.owner===actor()||p.public):[];
function globalSearch(){
 const params=searchParams(new URLSearchParams(location.search));
 let type=params.type;
 root.innerHTML=intro('Browse','Global Search','Search titles, genres and Stream Bandit pages from one place.')+
 '<section class="panel sidefield global-controls" aria-label="Search options"><form id="globalSearch" class="sidefield" role="search" aria-label="Search all Stream Bandit">'+
 '<label for="searchEverywhere">What are you looking for?</label><div class="global-search-line"><input type="search" id="searchEverywhere" maxlength="120" placeholder="Try a title, genre or page"><button class="action primary">Search</button></div></form>'+
 '<div class="actions"><label for="globalSort">Sort results</label><select id="globalSort"><option value="best">Best match</option><option value="title">Title A–Z</option><option value="type">Result type</option><option value="newest">Newest titles</option></select></div>'+
 '<div id="searchTypes" class="actions" role="group" aria-label="Result types"></div></section>'+
 '<h3 class="search-heading" id="foundTitle">Results</h3><p id="searchCount" class="muted small" role="status"></p><div id="globalResults" class="cards search-results" aria-labelledby="foundTitle"></div>';
 const input=q('#searchEverywhere'),sort=q('#globalSort'),chips=q('#searchTypes');
 input.value=params.q;sort.value=params.order;
 function repaint(){
  if(invalidated)return;
  const query=input.value.trim().slice(0,120), lower=query.toLowerCase(), words=lower.split(/\s+/).filter(Boolean);
  const inventory=searchInventory(), counts={all:0};
  const matched=inventory.filter(r=>words.every(w=>(r.title+' '+r.description+' '+(r.terms??'')).toLowerCase().includes(w)));
  for(const r of matched){counts.all++;counts[r.type]=(counts[r.type]??0)+1;}
  const shown=type==='all'?matched:matched.filter(r=>r.type===type);
  const score=r=>r.title.toLowerCase()===lower?3:r.title.toLowerCase().startsWith(lower)?2:r.title.toLowerCase().includes(lower)?1:0;
  const name=(a,b)=>a.title.localeCompare(b.title);
  shown.sort((a,b)=>sort.value==='title'?name(a,b):sort.value==='type'?a.type.localeCompare(b.type)||name(a,b):sort.value==='newest'?(b.year??0)-(a.year??0)||name(a,b):score(b)-score(a)||name(a,b));
  const context={from:'search',q:query,type,order:sort.value};
  history.replaceState(null,'',href('search',{q:query,type,order:sort.value}));
  chips.innerHTML=Object.entries(searchTypes).map(([id,label])=>'<button class="action" type="button" data-search-type="'+id+'" aria-pressed="'+(id===type)+'" aria-label="'+label+'">'+label+' <span aria-hidden="true">('+String(counts[id]??0)+')</span></button>').join('');
  q('#foundTitle').textContent=query?'Results for '+query:'Results';
  q('#searchCount').textContent=shown.length+' '+(shown.length===1?'result':'results');
  q('#globalResults').innerHTML=shown.length?shown.map(r=>r.type==='movie'?card(r.m,context):'<article class="panel sidefield"><p class="eyebrow">'+esc(searchTypes[r.type])+'</p><h3><a href="'+esc(r.url)+'">'+esc(r.title)+'</a></h3><p class="muted">'+esc(r.description)+'</p></article>').join(''):'<p class="mutebox">No results match those filters.</p>';
 }
 q('#globalSearch').onsubmit=e=>{e.preventDefault();repaint()};
 input.oninput=sort.onchange=repaint;
 chips.onclick=e=>{const hit=e.target.closest('[data-search-type]');if(!hit)return;type=hit.dataset.searchType;repaint();chips.querySelector('[aria-pressed=true]').focus()};
 window.addEventListener('storage',e=>{if([playlistKey,channelKey,genreKey,actorKey(pageActor,myChannelKey)].some(k=>e.key===key+':'+k))repaint()});
 window.addEventListener('pageshow',repaint);
 repaint();
}
function searchPoster(m){
 const designs={
  'blue-hour':['#101937','#5194d7','<circle cx="83" cy="22" r="12" fill="#eefcff"/><path d="M0 65l34-20 17 11 21-13 48 22v17H0" fill="#102743"/><path d="M47 67h37m-31 5h24" stroke="#8dd8e5" stroke-width="2"/>'],
  'after-the-rain':['#113444','#57a78a','<path d="M0 62l30-20 20 12 31-20 39 31v17H0" fill="#163e43"/><path d="M23 16l-6 13m27-17l-7 15m59-13l-7 13m-13-6l-5 10" stroke="#defaf3" stroke-width="2"/><path d="M7 28q43-30 101-13" fill="none" stroke="#e2ab7e" stroke-width="3"/>'],
  'parallel-lines':['#25164b','#7549a3','<path d="M0 64l120-40M0 74l120-40M10 83l110-37" stroke="#d6baff" stroke-width="3"/><circle cx="88" cy="19" r="9" fill="#fff4ff"/>'],
  'paper-moons':['#5a2250','#d48099','<path d="M70 15c-21 7-24 34-5 44-28 1-39-31-18-43 7-4 15-4 23-1" fill="#ffeac5"/><path d="M87 16v11m-5-5h10M26 50v9m-4-4h8" stroke="#fff1df" stroke-width="2"/>'],
  'last-tram':['#403134','#cf913e','<path d="M9 63h100m-95 8h90" stroke="#f8d899" stroke-width="3"/><rect x="32" y="31" width="54" height="30" rx="8" fill="#5c2735"/><path d="M39 39h16v10H39zm22 0h16v10H61z" fill="#ffe5ab"/><circle cx="44" cy="62" r="5" fill="#1c2030"/><circle cx="74" cy="62" r="5" fill="#1c2030"/>']
 };
 const [dark,light,detail]=designs[m.id]??designs['blue-hour'];
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="120" height="80" viewBox="0 0 120 80"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="'+dark+'"/><stop offset="1" stop-color="'+light+'"/></linearGradient></defs><rect width="120" height="80" rx="5" fill="url(#sky)"/>'+detail+'</svg>';
 return 'data:image/svg+xml,'+encodeURIComponent(svg);
}
function headerSearch(){
 if(view==='search')return;
 const form=document.createElement('form'),input=document.createElement('input'),button=document.createElement('button'),panel=document.createElement('div'),top=q('.top');
 form.className='header-search';form.setAttribute('role','search');form.setAttribute('aria-label','Quick Stream Bandit search');
 input.type='search';input.maxLength=120;input.placeholder='Search Stream Bandit';input.setAttribute('aria-label','Search Stream Bandit');
 input.setAttribute('autocomplete','off');input.setAttribute('aria-controls','quickSearchResults');
 button.className='action';button.textContent='Search';panel.id='quickSearchResults';panel.className='quick-matches';panel.hidden=true;
 form.append(input,button,panel);top.insertBefore(form,q('.top-right'));
 let matches=[];
 function close(){panel.hidden=true;panel.replaceChildren();}
 function paint(){
  const query=input.value.trim().toLowerCase();
  if(query.length<2){matches=[];close();return;}
  const words=query.split(/\s+/);
  const rating=m=>m.title.toLowerCase()===query?3:m.title.toLowerCase().startsWith(query)?2:m.title.toLowerCase().includes(query)?1:0;
  matches=movieList.filter(m=>words.every(w=>(m.title+' '+m.f+' '+m.desc+' '+m.year).toLowerCase().includes(w)))
   .sort((a,b)=>rating(b)-rating(a)||a.title.localeCompare(b.title)).slice(0,4);
  panel.innerHTML='<p class="quick-label" role="status">'+(matches.length?(matches.length===1?'1 matching title':matches.length+' matching titles'):'No matching titles in this preview')+'</p>'+
   (matches.length?'<ul class="quick-title-list" aria-label="Quick title matches">'+matches.map(m=>'<li><a href="'+href('details',{id:m.id,from:'search',q:input.value.trim(),type:'movie',order:'best'})+'"><img src="'+searchPoster(m)+'" alt="" width="120" height="80"><span><strong>'+esc(m.title)+'</strong><small>'+esc(m.f)+' · '+m.year+' · '+m.rating+' · '+m.mins+' min</small></span></a></li>').join('')+'</ul>':'')+
   '<a class="quick-all" href="'+esc(href('search',{q:input.value.trim()}))+'">See all search results</a>';
  panel.hidden=false;
 }
 input.oninput=paint;input.addEventListener('focus',paint);
 form.onsubmit=e=>{e.preventDefault();location.href=href('search',{q:input.value.trim()})};
 form.addEventListener('focusout',e=>{if(e.relatedTarget&&!form.contains(e.relatedTarget))close()});
 document.addEventListener('pointerdown',e=>{if(!form.contains(e.target))close()});
 form.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!panel.hidden){
   e.preventDefault();if(document.activeElement!==input)input.focus();close();return;
  }
  if(!['ArrowDown','ArrowUp'].includes(e.key))return;
  if(e.target===input&&panel.hidden)paint();
  if(panel.hidden)return;
  const links=Array.from(panel.querySelectorAll('a')),i=links.indexOf(document.activeElement);
  if(e.target===input||i>=0){e.preventDefault();links[e.key==='ArrowDown'?(i+1)%links.length:(i<=0?links.length-1:i-1)]?.focus()}
 });
}
const aboutForms={
 request:['Request a title','Stream Bandit title request','Title or show','Year, links or why you’d like it added'],
 contact:['Contact support','Stream Bandit contact','Reason for getting in touch','Your message'],
 playback:['Report a playback problem','Stream Bandit playback problem','Title or page address','What happened? Include device, browser and playback time if useful.'],
 accessibility:['Accessibility feedback','Stream Bandit accessibility feedback','Accessibility area','Tell us what was difficult to use.'],
 creator:['Creator or channel enquiry','Stream Bandit creator enquiry','Channel or creator name','What do you want to create, submit or manage?'],
 policy:['Policy or privacy question','Stream Bandit policy question','Policy area','What is your question?'],
 removal:['Content removal or rights request','Stream Bandit content removal or rights request','Content title or address','Describe the concern and how to reach you.'],
 business:['Business or partnership','Stream Bandit business enquiry','Company or opportunity','Tell us about the idea.'],
 bug:['Report an app issue','Stream Bandit app issue','Page or feature','Tell us what happened and how to reproduce it.']
};
async function showVerifiedPublisher(panel, lane){
 const laneURL='/__v11_rehearsal_publish/'+lane;
 const stillHere=()=>panel.isConnected&&sameViewer(pageActor);
 const statuses={
  published:'Published one catalogue entry.',
  existing:'Reused the existing catalogue entry.',
  approved_only:'Approved only. No Library entry was created.',
  review_required:'Possible duplicate. Nothing was published.',
  already_published:'This review is already linked to the catalogue.'
 };
 if(!stillHere())return;
 const output=document.createElement('p');
 output.setAttribute('role','status');
 const list=document.createElement('div');list.className='sidefield verified-intakes';
 panel.append(output,list);
 output.textContent='Checking the rehearsal server…';
 async function load(){
  const res=await fetch(laneURL,{cache:'no-store',credentials:'same-origin'});
  if(!res.ok){if(stillHere()){list.replaceChildren();output.textContent='Verified publishing is locked or unavailable.';}return;}
  const data=await res.json();
  if(!stillHere())return;
  list.replaceChildren();
  if(lane==='media')q('#localMediaRehearsal').hidden=true;
  for(const row of data.items??[]){
   const item=document.createElement('article');
   item.className='panel sidefield';
   const h=document.createElement('h4');h.textContent=row.title;
   const status=document.createElement('p');status.className='muted small';status.textContent=row.state+' · '+row.release_year;
   const controls=document.createElement('div');controls.className='actions';
   const result=document.createElement('p');result.className='muted';result.setAttribute('role','status');
   item.append(h,status);list.append(item);
   let draftDirty=false, saveForm=null;
   const links=document.createElement('section');
   links.setAttribute('aria-label','Published catalogue links');
   const drawLinks=()=>{
    if(lane!=='media'||!row.was_published)return;
    links.replaceChildren();
    const title=document.createElement('h4');title.textContent='Published catalogue links';links.append(title);
    for(const [kind,options] of Object.entries(mediaTargets)){
     const choice=options.find(([key])=>key===row.fields?.[kind]);if(!choice)continue;
     const group=document.createElement('div');group.className='actions';
     const type=kind[0].toUpperCase()+kind.slice(1);
     const note=document.createElement('span');note.setAttribute('role','status');
     const link=document.createElement('button');link.className='action';link.type='button';link.textContent='Link '+kind;
     const linked=()=>{note.textContent=type+' linked.';link.remove();};
     const name=document.createElement('strong');name.textContent=type+': '+choice[1];
     group.append(name,link,note);links.append(group);
     if(row.linked?.includes(kind)){linked();continue;}
     note.textContent='Not linked yet.';
     link.onclick=async()=>{
      if(!stillHere())return;
      link.disabled=true;note.textContent='Checking destination…';
      try{
       const response=await fetch('/__v11_rehearsal_publish/media-link',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:row.id,kind})});
       if(!stillHere())return;
       if(response.status===403){list.replaceChildren();output.textContent='Verified publishing is locked or unavailable.';return;}
       if(response.ok&&(await response.json()).outcome==='linked'){linked();return;}
       note.textContent=response.status===409?'Destination unavailable. No link was added.':'Link not confirmed. Safe to retry.';
      }catch{if(stillHere())note.textContent='Link not confirmed. Safe to retry.';}
      finally{link.disabled=false;link.textContent='Retry '+kind+' link';}
     };
    }
    if(links.children.length===1)links.remove();
   };
   const opts=lane==='review'?[['approve-only','Approve Only'],['approve-publish','Approve and Publish']]:[['publish','Publish to Test Library']];
   function toggleButtons(){
    for(const b of controls.children)b.disabled=controls.dataset.busy==='true'||draftDirty||(!row.source_ready&&b.textContent!=='Approve Only');
   }
   if(lane==='media'&&!row.was_published&&row.state==='draft'){
    q('#localMediaRehearsal').hidden=true;
    saveForm=document.createElement('form');saveForm.className='sidefield';
    const editorTitle=document.createElement('h4');editorTitle.textContent='Full video details';
    saveForm.append(editorTitle);
    const inputs=new Map();
    for(const [key,[label,max]] of Object.entries(mediaFields)){
     const l=document.createElement('label'),input=document.createElement(['description','cast'].includes(key)?'textarea':'input');
     input.id='verified-'+row.id+'-'+key;input.maxLength=max;l.htmlFor=input.id;l.textContent=label;
     input.value=key==='title'?row.title:key==='year'?String(row.release_year):row.fields?.[key]??'';
     if(key==='title'||key==='year')input.required=true;
     if(key==='year'){input.inputMode='numeric';input.pattern='[0-9]{4}'}
     inputs.set(key,input);saveForm.append(l,input);
    }
    for(const [key,values] of Object.entries({poster:Object.entries(paletteCovers),...mediaTargets})){
     const l=document.createElement('label'),select=document.createElement('select');
     select.id='verified-'+row.id+'-'+key;l.htmlFor=select.id;l.textContent=key==='poster'?'Poster artwork':key.charAt(0).toUpperCase()+key.slice(1);
     select.add(new Option('None',''));for(const [key,label] of values)select.add(new Option(label,key));
     select.value=row.fields?.[key]??'';saveForm.append(l,select);inputs.set(key,select);
    }
    const save=document.createElement('button');save.className='action';save.textContent='Save full details';saveForm.append(save);
    saveForm.oninput=()=>{draftDirty=true;toggleButtons();result.textContent='Save these changes before publishing.'};
    saveForm.onsubmit=async(e)=>{
     e.preventDefault();if(!stillHere()||controls.dataset.busy==='true'||!draftDirty)return;
     controls.dataset.busy='true';toggleButtons();for(const field of inputs.values())field.disabled=true;save.disabled=true;
     try{
      const fields=Object.fromEntries([...inputs].map(([k,v])=>[k,v.value.trim()]));
      const res=await fetch('/__v11_rehearsal_publish/media-save',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:row.id,rev:row.revision,fields})});
      if(!stillHere())return;
      if(res.status===403){list.replaceChildren();output.textContent='Verified publishing is locked or unavailable.';return;}
      if(res.status===409){draftDirty=true;result.textContent='This draft changed in another tab. Reload before saving.';return;}
      if(!res.ok){result.textContent='Details were not saved. Check the fields.';return;}
      const payload=await res.json();if(!stillHere())return;
      row.revision=payload.revision;row.title=payload.title;row.release_year=payload.year;row.fields=fields;
      h.textContent=row.title;status.textContent='draft · '+row.release_year;
      draftDirty=false;result.textContent='Full details saved. Nothing published.';
     }catch{if(stillHere())result.textContent='Details were not confirmed. Reload before continuing.';}
     finally{controls.dataset.busy='false';for(const field of inputs.values())field.disabled=false;save.disabled=false;toggleButtons()}
    };
    item.append(saveForm);
   }
   item.append(controls,result,links);drawLinks();
   for(const [action,label] of (lane==='media'&&row.was_published?[]:opts)){
    const btn=document.createElement('button');btn.className='action'+(action==='approve-only'?'':' primary');btn.textContent=label;btn.type='button';
    btn.disabled=action!=='approve-only'&&!row.source_ready;
    controls.append(btn);
    // Retain the same request ID on retry (including transient response loss).
    let request, requestRevision;
    btn.onclick=async()=>{
     if(!stillHere()||controls.dataset.busy==='true'||draftDirty)return;
     controls.dataset.busy='true';controls.querySelectorAll('button').forEach(b=>b.disabled=true);
     if(saveForm)for(const field of saveForm.elements)field.disabled=true;
     result.textContent='Checking the shared publisher…';
     try{
      if(!request||requestRevision!==row.revision){request=crypto.randomUUID();requestRevision=row.revision;}
      const params={id:row.id,rev:row.revision,request,...(lane==='review'?{decision:action}:{})};
      const res=await fetch(laneURL,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(params)});
      if(!stillHere())return;
      if(!res.ok){
       if(res.status===403){list.replaceChildren();output.textContent='Verified publishing is locked or unavailable.';return;}
       if(res.status===409){result.textContent='The draft changed or is not ready. Reload before publishing.';return;}
       result.textContent='No confirmed result. Retry uses the same publishing request.';
       return;
      }
      const payload=(await res.json()).result;
      if(!stillHere())return;
      result.textContent=statuses[payload?.status]??'No confirmed result.';
      if(payload?.movie_id!=null)result.textContent+=' Record '+String(payload.movie_id)+'.';
      if(['published','existing','already_published'].includes(payload?.status)){status.textContent='in catalogue · '+row.release_year;if(saveForm){saveForm.remove();saveForm=null;}}
      if(lane==='media'&&payload?.status==='published'){row.was_published=true;controls.replaceChildren();drawLinks();}
      if(payload?.status==='approved_only')status.textContent='approved · '+row.release_year;
     }catch{if(stillHere())result.textContent='No confirmed result. Retry uses the same publishing request.';}
     finally{controls.dataset.busy='false';if(saveForm)for(const field of saveForm.elements)field.disabled=false;toggleButtons();}
    };
   }
  }
  if(lane==='media'&&list.children.length)q('#localMediaRehearsal').hidden=true;
  output.textContent=list.children.length?'Connected to the disposable catalogue.':'No verified rehearsal items for this viewer.';
 }
 try{await load();}catch{if(stillHere())output.textContent='Verified publishing is locked or unavailable.';}
}
function reviewQueueRehearsal(){
 if(!mediaOwner()){root.innerHTML=intro('Owner test','Review Queue is locked','Choose the fictional owner before opening the review rehearsal.');return;}
 root.innerHTML=intro('Creator / Rehearsal','Review Queue','Approve without making a Library entry, or publish through the same service as Media Library.')+
 '<section class="panel sidefield" id="verifiedReview" aria-label="Verified review items"><h3>Verified test submissions</h3><p>Only fictional submissions appear here. No live data is connected.</p></section>';
 void showVerifiedPublisher(q('#verifiedReview'),'review');
}
const mediaKey='media-library';
const mediaOwner=()=>sameViewer(pageActor)&&pageActor==='media-owner';
const mediaTargets={
 channel:[['spotlight','Sample Spotlight'],['shorts','Sample Shorts']],
 playlist:[['evening','Sample Evening Playlist']],
 collection:[['weekend','Sample Weekend Collection']]
};
const mediaFields={title:['Title',80],description:['Description',600],year:['Release year',4],rating:['Rating',20],age:['Age guidance',40],runtime:['Runtime',30],director:['Director',100],cast:['Cast',240],genres:['Genres',140],tags:['Tags',140],trailer:['Trailer reference',240]};
function mediaRows(){return get(mediaKey,[{
 id:'fixture-library-1',source:'mux:sample-harbour',method:'Linked source',assetState:'ready',publication:'published',rev:1,
 title:'Harbour Documentary',description:'A fictional catalogue entry already linked to our sample media.',year:'2026',rating:'U',runtime:'8 seconds',genres:'Documentary',
 poster:'harbour',channel:'spotlight',playlist:'evening',collection:'weekend',linked:['channel:spotlight','playlist:evening','collection:weekend']
}]);}
function mediaSource(raw){
 try {
  const url=new URL(raw.trim());if(url.protocol!=='https:'||url.username||url.password||url.port)return null;
  if(['stream.mux.com','player.mux.com'].includes(url.hostname)){
   const match=url.pathname.match(/^\/(sample-[a-z0-9-]+)(?:\.m3u8)?$/);
   return match?'mux:'+match[1]:null; // accepts fictional IDs only
  }
  if(url.hostname==='media.example.test'&&/^\/sample-[a-z0-9-]+\.mp4$/.test(url.pathname))return 'direct:'+url.pathname;
 }catch{}
 return null;
}
function mediaLibrary(){
 if(!mediaOwner()){root.innerHTML=intro('Owner workspace','Media Library is locked','Only the fictional media owner can access this rehearsal.');return;}
 const rows=mediaRows(), id=new URLSearchParams(location.search).get('id'), record=rows.find(r=>r.id===id)??(!id?rows[0]:null);
 const ordered=[...rows].reverse(), field=(name,label,html)=>'<label for="'+name+'">'+label+'</label>'+html;
 const opts=(options,value,blank)=>'<option value="">'+blank+'</option>'+options.map(([v,l])=>'<option value="'+v+'" '+(v===value?'selected':'')+'>'+esc(l)+'</option>').join('');
 const edit=(m)=>Object.entries(mediaFields).map(([k,[label,max]])=>field('media-'+k,label,k==='description'||k==='cast'?'<textarea maxlength="'+max+'" id="media-'+k+'">'+esc(m[k]??'')+'</textarea>':'<input maxlength="'+max+'" id="media-'+k+'" value="'+esc(m[k]??'')+'" '+(k==='title'?'required':'')+(k==='year'?' inputmode="numeric"':'')+'>')).join('');
 root.innerHTML=intro('Owner / Fictional test','Media Library','Upload or link a video, finish its details, and publish from one workspace.')+
 '<p class="mutebox">This rehearsal uses only sample media and records. It does not contact Mux or Supabase.</p>'+
 '<section class="panel sidefield" aria-label="Upload video"><h3>Upload video</h3><p>Choose a video to try the upload steps, or use a sample. Your file is not transferred from this preview.</p><form id="pickVideo" class="sidefield"><label for="videoFile">Video file</label><input type="file" id="videoFile" accept="video/mp4,video/webm,video/quicktime" required><button class="action primary" type="submit">Upload video (test)</button></form><div><button class="action" id="mediaUpload" type="button">Use sample video</button></div><p role="status" id="uploadNotice"></p></section>'+
 '<section class="panel sidefield" id="verifiedMedia" aria-label="Verified Media Library intake"><h3>Verified test intake</h3><p>Edit the verified sample intake, save its details, then publish that saved version. Destination choices are recorded for testing; no live links are changed.</p></section>'+
 '<div class="queue-grid media-workspace" id="localMediaRehearsal"><aside class="sidefield">'+
 '<section class="panel sidefield"><h3>Find an existing video</h3>'+
 '<form id="mediaLink" class="sidefield">'+field('mediaUrl','Existing sample video link','<input id="mediaUrl" type="url" required maxlength="180" placeholder="https://stream.mux.com/sample-harbour.m3u8">')+
 '<button class="action">Find or link source</button></form></section>'+
 '<section class="panel sidefield"><h3>Catalogue records</h3><p id="mediaStats">'+rows.length+' test '+(rows.length===1?'record':'records')+' · '+rows.filter(x=>x.publication==='published').length+' published</p>'+
 '<ol class="queue-list">'+ordered.map(x=>'<li><a class="button" href="'+href('media-library',{id:x.id})+'" '+(record?.id===x.id?'aria-current="page"':'')+'>'+esc(x.title||'Untitled upload')+' · '+esc(x.publication)+'</a></li>').join('')+'</ol></section></aside>'+
 '<div class="sidefield">'+(record?'<section class="panel sidefield" data-media-record="'+record.id+'"><h3>'+esc(record.title||'Untitled upload')+'</h3><p id="mediaAssetState">Media: '+esc(record.assetState)+' · Catalogue: '+esc(record.publication)+'</p><p class="small muted">'+esc(record.method)+' · Record '+esc(record.id)+'</p>'+
 (record.assetState==='processing'?'<div class="actions"><button class="action" type="button" id="mediaReady">Mark sample upload ready</button><button class="action" type="button" id="mediaFail">Simulate upload failure</button></div>':record.assetState==='failed'?'<div><button class="action" type="button" id="mediaRetry">Retry this sample upload</button></div>':'')+
 '<form id="mediaDetails" class="sidefield">'+edit(record)+
 field('media-poster','Poster artwork','<select id="media-poster">'+opts(Object.entries(paletteCovers),record.poster,'No sample artwork')+'</select>')+
 '<fieldset class="sidefield"><legend>Place this title</legend>'+Object.entries(mediaTargets).map(([k,list])=>field('media-'+k,k.charAt(0).toUpperCase()+k.slice(1),'<select id="media-'+k+'">'+opts(list,record[k],'None')+'</select>')).join('')+'</fieldset>'+
 '<div class="actions"><button class="action" type="submit">Save details</button></div></form>'+
 '<p class="muted small">These local draft examples cannot publish. Use the verified test intake above.</p>'+
 (record.linked?.length?'<p id="mediaLinks">Applied destinations: '+record.linked.map(k=>{const [type,id]=k.split(':');return esc(mediaTargets[type]?.find(a=>a[0]===id)?.[1]??'')}).filter(Boolean).join(', ')+'</p>':'')+
 '</section>':'<p class="mutebox">Choose a catalogue record or start with a source.</p>')+
 '<p id="mediaStatus" role="status" tabindex="-1"></p><div id="mediaReview"></div></div></div>';
 void showVerifiedPublisher(q('#verifiedMedia'),'media');
 function report(message){const n=q('#mediaStatus');n.textContent=message;n.focus();}
 function open(current,message){history.replaceState(null,'',href('media-library',{id:current}));mediaLibrary();report(message);}
 function store(rows){if(!mediaOwner())return false;return put(mediaKey,rows);}
 function update(changes,message){
  if(!mediaOwner()||!record)return;
  const latest=mediaRows(), found=latest.find(r=>r.id===record.id);
  if(!found||found.rev!==record.rev){report('This entry changed in another tab. Reopen it before saving.');return;}
  const next={...found,...changes,rev:found.rev+1};
  if(!store(latest.map(r=>r.id===next.id?next:r))){report('No change was saved.');return;}
  open(next.id,message);
 }
 function newRecord(source,method,assetState,title=''){
  if(!mediaOwner())return;
  const all=mediaRows(), hits=all.filter(r=>r.source===source);
  if(hits.length===1){open(hits[0].id,'Source found. Editing the existing entry.');return;}
  if(hits.length>1){report('Multiple exact source matches. Review the existing records before changing anything.');return;}
  const draft={id:'test-'+crypto.randomUUID(),source,method,assetState,title,publication:'draft',rev:1,linked:[]};
  if(!store([...all,draft])){report('Draft was not created.');return;}
  open(draft.id,assetState==='ready'?'Sample source linked to a draft.':'Sample upload is processing. No entry is published.');
 }
 q('#mediaUpload').onclick=()=>{if(q('#localMediaRehearsal').hidden){q('#uploadNotice').textContent='Verified upload intake is not connected.';return;}newRecord('mux:sample-'+crypto.randomUUID(),'Simulated Mux upload','processing');};
 q('#pickVideo').onsubmit=e=>{
  e.preventDefault();if(!mediaOwner())return;
  const f=q('#videoFile').files?.[0],notice=q('#uploadNotice');
  if(!f||!['video/mp4','video/webm','video/quicktime'].includes(f.type)||f.size===0){notice.textContent='Choose a non-empty MP4, WebM or MOV video.';return;}
  const demo=q('#localMediaRehearsal');if(demo.hidden){notice.textContent='File intake has not been connected to the verified publisher. Use a hosted upload test when available.';return;}
  newRecord('mux:sample-'+crypto.randomUUID(),'Local file selection only','processing',f.name.replace(/\.[^.]+$/,'').slice(0,80));
 };
 q('#mediaLink').onsubmit=e=>{
  e.preventDefault();const source=mediaSource(q('#mediaUrl').value);
  if(!source){report('Use a fictional sample Mux or direct video link in this rehearsal.');return;}
  newRecord(source,'Linked source','ready');
 };
 if(!record)return;
 const form=q('#mediaDetails'), keys=[...Object.keys(mediaFields),'poster',...Object.keys(mediaTargets)];
 const values=()=>Object.fromEntries(keys.map(k=>[k,q('#media-'+k).value.trim()]));
 function validated(){
  const data=values();
  if(!data.title||(data.year&&!/^\d{4}$/.test(data.year))){report('Enter a title and a four-digit year, or leave the year empty.');return;}
  return data;
 }
 form.onsubmit=e=>{e.preventDefault();const d=validated();if(d)update(d,'Details saved to the same entry.');};
 if(q('#mediaReady'))q('#mediaReady').onclick=()=>update({assetState:'ready'},'Sample media ready. Review before publishing.');
 if(q('#mediaFail'))q('#mediaFail').onclick=()=>update({assetState:'failed'},'Sample upload failed. The draft is still here.');
 if(q('#mediaRetry'))q('#mediaRetry').onclick=()=>update({assetState:'processing'},'Sample upload retried on the same entry.');

}
const headerLogoKey=actorKey('media-owner','header-logo');
function renderHeaderLogo(){
 const top=q('.top-right');if(!top)return;
 if(!q('#platformHeaderBrand')){
  const brand=document.createElement('a');brand.id='platformHeaderBrand';brand.className='platform-header-brand';brand.href=file('watch');brand.textContent='Stream Bandit';top.append(brand);
 }
 let mark=q('#customHeaderLogo');
 const stored=mediaOwner()?get(headerLogoKey,null):null;
 const image=typeof stored==='string'&&stored.length<150000&&/^data:image\/png;base64,[a-zA-Z0-9+/=]+$/.test(stored)?stored:null;
 if(!image){mark?.remove();return;}
 if(!mark){mark=document.createElement('img');mark.alt='Custom header logo';mark.id='customHeaderLogo';top.append(mark);}
 mark.src=image;
}
function ownerTools(){
 if(!mediaOwner()){root.innerHTML=intro('Owner workspace','Owner Tools are locked','Choose the fictional media owner in Settings for this preview.');return;}
 root.innerHTML=intro('Owner / Fictional test','Owner Tools','Build and preview Stream Bandit artwork without changing the live site.')+
 '<div class="actions"><a class="button primary" href="'+file('media-library')+'">Upload video</a><a class="button" href="'+file('review-queue')+'">Review Queue</a></div>'+
 '<section class="panel sidefield" aria-label="Logo and Image Builder"><h3>Logo and Image Builder</h3>'+
 '<p>Use the Stream Bandit stag, or choose a PNG, JPEG or WebP from your device. Choose “Save as header logo” to keep it in this browser. Stream Bandit branding stays.</p>'+
 '<label for="ownerImage">Choose logo or image</label><input type="file" id="ownerImage" accept="image/png,image/jpeg,image/webp">'+
 '<div class="actions"><button class="action primary" id="saveHeaderLogo" type="button" disabled>Save as header logo</button><button class="action" id="clearHeaderLogo" type="button">Remove custom header logo</button><button class="action" id="brandReset" type="button">Use Stream Bandit logo</button></div>'+
 '<label for="brandFit">Image fit</label><select id="brandFit"><option value="contain">Contain whole image</option><option value="cover">Cover and crop</option></select>'+
 '<label for="brandPosition">Image position</label><select id="brandPosition"><option value="center">Centre</option><option value="left">Left</option><option value="right">Right</option><option value="top">Top</option><option value="bottom">Bottom</option></select>'+
 '<label for="brandHeight">Image height</label><select id="brandHeight"><option value="160">Compact (160 px)</option><option value="320" selected>Banner (320 px)</option><option value="480">Tall (480 px)</option></select>'+
 '<img id="brandStage" alt="Logo and image preview" style="width:100%;background:#eef2fb;border-radius:12px">'+
 '<p role="status" id="brandStatus"></p></section>'+
 '<section class="panel sidefield" aria-label="Favicon and app icon builder"><h3>Favicon and app icons</h3><p>Drag the square over the part you want in the icon, or use the arrow keys. Exporting does not replace live branding.</p>'+
 '<div id="iconCropStage" class="icon-crop-stage"><img id="iconCropImage" alt="Artwork for favicon crop"><button type="button" class="icon-crop-frame" id="iconCropFrame" aria-label="Move favicon crop with arrow keys"></button></div>'+
 '<div class="actions icon-crop-controls" role="group" aria-label="Adjust crop without dragging">'+
 [['left','←','Move crop left'],['up','↑','Move crop up'],['down','↓','Move crop down'],['right','→','Move crop right'],['smaller','−','Make crop smaller'],['larger','+','Make crop larger']].map(([id,icon,label])=>'<button type="button" class="action" data-crop-adjust="'+id+'" aria-label="'+label+'">'+icon+'</button>').join('')+'</div>'+
 '<label for="iconCropSize">Crop size</label><input id="iconCropSize" type="range" min="12" max="100" value="100">'+
 '<label for="iconBg">Icon background</label><select id="iconBg"><option value="transparent">Transparent</option><option value="#234ab1">Stream Bandit blue</option><option value="#ffffff">White</option><option value="#111827">Charcoal</option></select>'+
 '<label for="iconInset">Icon padding</label><input type="range" id="iconInset" min="0" max="30" value="8">'+
 '<div class="actions"><button class="action" id="tabPreview" type="button">Try favicon in this tab</button></div>'+
 '<div class="actions" id="iconGrid"></div></section>';
 const stage=q('#brandStage'), status=q('#brandStatus'), grid=q('#iconGrid'), image=new Image();
 let localURL=null,generation=0,tabChoice=false,headerReady=false;
 const saveHeader=q('#saveHeaderLogo');
 const cropStage=q('#iconCropStage'),cropImage=q('#iconCropImage'),cropFrame=q('#iconCropFrame'),cropSize=q('#iconCropSize');
 let crop=null,drag=null,paintQueued=false;
 const clamp=(n,max)=>Math.max(0,Math.min(max,n));
 const minSide=()=>Math.min(image.naturalWidth,image.naturalHeight);
 function paintFrame(){
  if(!crop)return;
  const w=image.naturalWidth,h=image.naturalHeight;
  cropFrame.style.cssText='left:'+(crop.x/w*100)+'%;top:'+(crop.y/h*100)+'%;width:'+(crop.size/w*100)+'%;height:'+(crop.size/h*100)+'%';
 }
 function redraw(){paintFrame();if(!paintQueued){paintQueued=true;requestAnimationFrame(()=>{paintQueued=false;paint()});}}
 function place(x,y){if(!crop)return;crop.x=clamp(x,image.naturalWidth-crop.size);crop.y=clamp(y,image.naturalHeight-crop.size);redraw();}
 function resetCrop(useInset){
  const w=image.naturalWidth,h=image.naturalHeight,m=minSide();
  crop=useInset&&w===1536&&h===1024?{x:670,y:666,size:196}:{x:(w-m)/2,y:(h-m)/2,size:m};
  cropImage.src=image.src;cropSize.value=Math.round(crop.size/m*100);paintFrame();
 }
 cropFrame.onpointerdown=e=>{
  if(!mediaOwner()||!crop||e.button!==0)return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,sx:crop.x,sy:crop.y};
  cropFrame.setPointerCapture(e.pointerId);e.preventDefault();cropFrame.focus();
 };
 cropFrame.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId||!mediaOwner())return;
  const box=cropStage.getBoundingClientRect();
  if(!box.width||!box.height)return;
  place(drag.sx+(e.clientX-drag.x)*image.naturalWidth/box.width,drag.sy+(e.clientY-drag.y)*image.naturalHeight/box.height);
 };
 cropFrame.onpointerup=cropFrame.onpointercancel=cropFrame.onlostpointercapture=()=>{drag=null;};
 cropFrame.onkeydown=e=>{
  if(!crop||!mediaOwner())return;
  const step=Math.max(1,minSide()*(e.shiftKey?.05:.01));
  const d={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]}[e.key];if(!d)return;
  e.preventDefault();place(crop.x+d[0],crop.y+d[1]);
 };
 cropSize.oninput=()=>{
  if(!crop||!mediaOwner())return;
  const size=Math.max(1,minSide()*Number(cropSize.value)/100),shift=(crop.size-size)/2;
  crop.size=size;place(crop.x+shift,crop.y+shift);
 };
 for(const b of root.querySelectorAll('[data-crop-adjust]'))b.onclick=()=>{
  if(!crop||!mediaOwner())return;
  const control=b.dataset.cropAdjust,step=Math.max(1,minSide()*.015);
  const d={left:[-step,0],right:[step,0],up:[0,-step],down:[0,step]}[control];
  if(d){place(crop.x+d[0],crop.y+d[1]);return;}
  if(control==='smaller'||control==='larger'){
   cropSize.value=Math.max(12,Math.min(100,Number(cropSize.value)+(control==='larger'?5:-5)));cropSize.oninput();
  }
 };
 const pixels=[16,32,180,192,512], icon=size=>{
  const c=document.createElement('canvas');c.width=c.height=size;
  const g=c.getContext('2d'),bg=q('#iconBg').value;
  if(bg!=='transparent'){g.fillStyle=bg;g.fillRect(0,0,size,size);}
  const pad=size*Number(q('#iconInset').value)/100, span=size-2*pad;
  if(crop)g.drawImage(image,crop.x,crop.y,crop.size,crop.size,pad,pad,span,span);
  return c.toDataURL('image/png');
 };
 function paint(){
  if(!mediaOwner()||!image.complete||!image.naturalWidth)return;
  stage.src=image.src;stage.style.objectFit=q('#brandFit').value;stage.style.objectPosition=q('#brandPosition').value;
  stage.style.height=q('#brandHeight').value+'px';
  grid.replaceChildren();
  if(tabChoice)q('link[rel=icon]').href=icon(32);
  for(const px of pixels){
   const href=icon(px), box=document.createElement('div');box.className='sidefield';
   const img=new Image();img.src=href;img.alt=px+' pixel icon preview';img.width=img.height=Math.min(px,80);
   const a=document.createElement('a');a.className='button';a.href=href;a.download='stream-bandit-icon-'+px+'.png';a.textContent='Save '+px+' × '+px+' PNG';
   box.append(img,a);grid.append(box);
  }
 }
 function source(url,isLocal,useInset=false){
  const ticket=++generation, prior=localURL; localURL=isLocal?url:null;headerReady=false;saveHeader.disabled=true;
  image.onload=()=>{if(ticket!==generation||!mediaOwner())return;if(prior)URL.revokeObjectURL(prior);resetCrop(useInset);paint();headerReady=isLocal;saveHeader.disabled=!isLocal;status.textContent=isLocal?'Image ready. Nothing uploaded.':'Stream Bandit logo loaded.'};
  image.onerror=()=>{if(ticket!==generation||!mediaOwner())return;if(prior)URL.revokeObjectURL(prior);if(isLocal)URL.revokeObjectURL(url);localURL=null;crop=null;cropImage.removeAttribute('src');cropFrame.removeAttribute('style');stage.removeAttribute('src');grid.replaceChildren();q('link[rel=icon]').href=defaultBrand;status.textContent='Could not open that image. Choose a different file or use the Stream Bandit logo.'};
  image.src=url;
 }
 q('#ownerImage').onchange=e=>{
   if(!mediaOwner())return;
   const f=e.target.files?.[0];if(!f)return;
   if(!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>8*1024*1024){status.textContent='Choose a PNG, JPEG or WebP under 8 MB.';return;}
   source(URL.createObjectURL(f),true,f.name.toLowerCase()==='stream_bandit_original_running_stag_master_1536x1024.png');
 };
 saveHeader.onclick=()=>{
  if(!mediaOwner()||!headerReady||!image.naturalWidth)return;
  try{
   const c=document.createElement('canvas'),scale=Math.min(1,288/image.naturalWidth,96/image.naturalHeight);
   c.width=Math.max(1,Math.round(image.naturalWidth*scale));c.height=Math.max(1,Math.round(image.naturalHeight*scale));
   c.getContext('2d').drawImage(image,0,0,c.width,c.height);
   const png=c.toDataURL('image/png');
   if(png.length>=150000||!put(headerLogoKey,png))throw Error();
   renderHeaderLogo();status.textContent='Header logo saved in this browser. The favicon is unchanged.';
  }catch{status.textContent='That header logo could not be saved. Try a simpler image.';}
 };
 q('#clearHeaderLogo').onclick=()=>{
  if(!mediaOwner())return;
  if(put(headerLogoKey,null)){renderHeaderLogo();status.textContent='Custom header logo removed. Stream Bandit branding stays.'}
  else status.textContent='The header logo could not be removed.';
 };
 q('#brandReset').onclick=()=>{if(!mediaOwner())return;q('#ownerImage').value='';tabChoice=false;q('link[rel=icon]').href=defaultBrand;source(defaultBrand,false);};
 for(const id of ['brandFit','brandPosition','brandHeight','iconBg','iconInset'])q('#'+id).oninput=paint;
 q('#tabPreview').onclick=()=>{if(!mediaOwner()||!image.naturalWidth)return;tabChoice=true;paint();status.textContent='Favicon changed in this tab only.';};
 source(defaultBrand,false);
}
function about(){
 if(!state()){root.innerHTML=intro('Browse','About Stream Bandit','Choose a fictional viewer in Settings to open this rehearsal.');return;}
 const email='info@chatterfriendsstreambandit.co.uk';
 const button=(page,label,params)=>'<a class="button" href="'+href(page,params??{})+'">'+esc(label)+'</a>';
 root.innerHTML=intro('Browse / Help','About Stream Bandit','Find something to watch, explore creator tools, or get help when something isn’t working.')+
 '<section class="cards"><article class="panel sidefield"><h3>Watching and saving</h3><p>Browse the Library, keep a Watchlist and pick up where you left off.</p><div class="actions">'+button('library','Open Library')+button('genres','Browse genres')+button('saved','Saved & history')+'</div></article>'+
 '<article class="panel sidefield"><h3>Watch your way</h3><p>Use Player 2 for a queue, or adjust readability in Settings.</p><div class="actions">'+button('queue','Open Player 2')+button('settings','Accessibility settings',{tab:'accessibility'})+'</div></article>'+
 '<article class="panel sidefield"><h3>Creator tools</h3><p>Organise titles in Channels or Collections, or open Web Builder for your own site.</p><div class="actions">'+button('my-channel','My Channel')+button('studio','Creator Studio')+'</div></article></section>'+
 '<section class="panel sidefield"><h3>Contact and feedback</h3><p>Choose a form to prepare an email draft. Stream Bandit does not send it or store what you type.</p><p class="about-email"><strong>'+email+'</strong></p><div class="actions"><button class="action" type="button" id="copySupport">Copy email address</button></div><p id="copySupportStatus" role="status"></p>'+
 '<div class="about-form-list">'+Object.entries(aboutForms).map(([k,f])=>'<button type="button" class="action" data-about-form="'+k+'">'+esc(f[0])+'</button>').join('')+'</div><p class="muted small">Published policy documents are not included in this test. There is a dedicated email draft for policy, privacy and rights queries.</p></section>'+
 '<dialog class="panel about-dialog" id="aboutDraft" aria-labelledby="aboutDraftTitle"><h3 id="aboutDraftTitle"></h3><p class="muted">Use sample information in this rehearsal. Nothing is sent automatically.</p>'+
 '<form id="aboutDraftForm" class="sidefield"><label for="aboutDraftTopic" id="aboutTopicLabel"></label><input id="aboutDraftTopic" maxlength="120" required autofocus><label for="aboutDraftBody" id="aboutBodyLabel"></label><textarea id="aboutDraftBody" maxlength="1300" required></textarea><div class="actions"><button class="action primary">Prepare email draft</button><button type="button" class="action" id="closeAboutDraft">Close draft</button></div></form>'+
 '<div class="sidefield" id="aboutPrepared" hidden><p role="status">Draft ready. Nothing has been sent.</p><label for="aboutDraftPreview">Draft text</label><textarea id="aboutDraftPreview" readonly></textarea><div><a class="button" id="openAboutMail">Open email app</a></div></div></dialog>';
 const dialog=q('#aboutDraft'),form=q('#aboutDraftForm'), prepared=q('#aboutPrepared'), mail=q('#openAboutMail');
 let active=null,launcher=null;
 function resetDraft(){form.reset();prepared.hidden=true;mail.removeAttribute('href');q('#aboutDraftPreview').value=''}
 for(const b of root.querySelectorAll('[data-about-form]'))b.onclick=()=>{
  active=aboutForms[b.dataset.aboutForm];launcher=b;resetDraft();
  q('#aboutDraftTitle').textContent=active[0];q('#aboutTopicLabel').textContent=active[2];q('#aboutBodyLabel').textContent=active[3];
  dialog.showModal();q('#aboutDraftTopic').focus();
 };
 q('#closeAboutDraft').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{resetDraft();active=null;launcher?.focus()});
 form.oninput=()=>{prepared.hidden=true;mail.removeAttribute('href')};
 form.onsubmit=e=>{
  e.preventDefault();if(!active||!sameViewer(pageActor))return;
  const topic=q('#aboutDraftTopic').value.trim().slice(0,120), details=q('#aboutDraftBody').value.trim().slice(0,1300);
  if(!topic||!details)return;
  const subject=active[1]+' - '+topic.replace(/[\r\n]/g,' '),body='Topic: '+topic+'\n\n'+details;
  q('#aboutDraftPreview').value='To: '+email+'\nSubject: '+subject+'\n\n'+body;
  mail.href='mailto:'+email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);prepared.hidden=false;
  q('#aboutDraftPreview').focus();
 };
 q('#copySupport').onclick=async()=>{try{await navigator.clipboard.writeText(email);q('#copySupportStatus').textContent='Email address copied.'}catch{q('#copySupportStatus').textContent='Select and copy the address above.'}};
}
function settingsTabs(section){
 return '<nav class="actions settings-tabs" aria-label="Settings sections"><a class="button" '+(section==='appearance'?'aria-current="page" ':'')+'href="'+file('settings')+'">Appearance and viewer</a><a class="button" '+(section==='access'?'aria-current="page" ':'')+'href="'+href('settings',{tab:'accessibility'})+'">Accessibility settings</a></nav>';
}
function accessibility(){
 const contrastLabels=['Standard','Stronger','High'];
 let access=comfort();
 root.innerHTML=intro('Settings / Comfort','Accessibility','Make Stream Bandit easier to read without changing your colour theme.')+settingsTabs('access')+
 '<div class="queue-grid"><section class="panel sidefield comfort-panel"><h3>Reading and motion</h3><form id="comfortForm" class="sidefield">'+
 '<label for="fontScale">Text size</label><input id="fontScale" type="range" min="100" max="128" step="2" aria-describedby="sizeDescription"><output id="sizeDescription" for="fontScale"></output>'+
 '<label for="contrastLevel">Contrast strength</label><input id="contrastLevel" type="range" min="0" max="2" step="1" aria-describedby="contrastDescription"><output id="contrastDescription" for="contrastLevel"></output>'+
 '<label class="page-tick"><input type="checkbox" id="motionComfort"> Reduce interface motion</label>'+
 '<label for="soundReminder">Preferred player boost reminder</label><input id="soundReminder" type="range" min="100" max="400" step="50" aria-describedby="soundDescription"><output id="soundDescription" for="soundReminder"></output>'+
 '<p class="muted small">The sound setting is a reminder only. It never changes volume or boost during playback.</p>'+
 '<div class="actions"><button type="button" class="action" id="comfortPreview">Apply preview</button><button class="action primary">Save readability</button><button type="button" class="action" id="comfortReset">Reset comfort</button></div></form><p role="status" id="comfortStatus"></p></section>'+
 '<section class="panel sidefield"><h3>Reading preview</h3><p>Preview changes on this page. Save to use them across Stream Bandit in this browser.</p><p class="muted">Your colour palette stays in Appearance. Your operating system can also request less motion.</p><div><a class="button" href="'+file('settings')+'">Open Appearance</a></div></section></div>';
 const font=q('#fontScale'),contrast=q('#contrastLevel'), motion=q('#motionComfort'),sound=q('#soundReminder');
 const form=q('#comfortForm'), status=q('#comfortStatus');
 function labels(){
  q('#sizeDescription').textContent=font.value+'%';
  q('#contrastDescription').textContent=contrastLabels[Number(contrast.value)];
  q('#soundDescription').textContent=sound.value+'% reminder';
  font.setAttribute('aria-valuetext',font.value+' percent');
  contrast.setAttribute('aria-valuetext',contrastLabels[Number(contrast.value)]);
  sound.setAttribute('aria-valuetext',sound.value+' percent reminder');
 }
 function setForm(s){font.value=s.font;contrast.value=s.contrast;motion.checked=s.motion;sound.value=s.sound;labels()}
 const values=()=>normalComfort({font:Number(font.value),contrast:Number(contrast.value),motion:motion.checked,sound:Number(sound.value)});
 setForm(access);form.oninput=labels;
 q('#comfortPreview').onclick=()=>{previewComfort=true;applyComfort(values());status.textContent='Preview applied on this page only. Save to keep it.';};
 function commit(next,message){
  if(!put(comfortKey,next)){status.textContent='Readability could not be saved in this browser.';return;}
  access=next;previewComfort=false;applyComfort(access);setForm(access);status.textContent=message;
 }
 form.onsubmit=e=>{e.preventDefault();commit(values(),'Readability saved in this browser.')};
 q('#comfortReset').onclick=()=>commit(defaultComfort,'Comfort reset. Your colour palette and playback are unchanged.');
}
function settings(){
 if(new URLSearchParams(location.search).get('tab')==='accessibility'){accessibility();return;}
 root.innerHTML=intro('Account / Local test','Appearance','Choose a sample colour. Settings here never affect your live account.')+settingsTabs('appearance')+'<section class="panel sidefield"><h3>Colour theme</h3><label for="palette">Sample palette</label><select id="palette"><option value="harbour">Harbour blue</option><option value="orchard">Orchard green</option><option value="rose">Rose purple</option></select><p id="pref" role="status" class="muted"></p><h3>Fictional viewer</h3><label for="viewer">Fictional Watch viewer</label><select id="viewer"><option value="film-fan-a">Viewer A</option><option value="film-fan-b">Viewer B</option><option value="film-fan-c">Viewer C</option><option value="media-owner">Media owner (test)</option><option value="signed-out">Signed out</option></select><p id="sign" role="status"></p></section>';
 if(mediaOwner()){
  const box=document.createElement('section');box.className='panel sidefield';
  box.innerHTML='<h3>Owner workspace</h3><div class="actions"><a class="button primary" href="'+file('media-library')+'">Upload video</a><a class="button" href="'+file('owner')+'">Owner Tools</a></div>';
  root.append(box);
 }
 q('#palette').value=get('palette','harbour');q('#palette').onchange=()=>{if(put('palette',q('#palette').value)){theme();q('#pref').textContent='Sample colour saved.'}};
 const select=q('#viewer'),sign=q('#sign');
 select.value=actor()??'signed-out';
 sign.textContent=state()?'Using '+select.selectedOptions[0].textContent+'.':'Signed out of the Watch fixture.';
 select.onchange=()=>{if(put('viewer',select.value)){location.reload()}else{select.value=actor()??'signed-out';sign.textContent='The viewer was not changed.'}};
}
function studio(){root.innerHTML=intro('Creator / Migration checkpoint','Creator Studio','The owned Builder controls are next in V11. Nothing is connected or submitted from this page.')+'<section class="panel sidefield"><h3>Capabilities tracked for V11</h3><ul class="safe-list"><li>Owned sites, editor canvas, preview and deliberate publish</li><li>Menus, header/footer, site assets and theme</li><li>Site-host contact, forms and each owner’s submission inbox</li><li>Website-only and Website + Video, with the existing access rules</li></ul><p class="mutebox">Builder tools are not yet ported into this checkpoint. Existing V7 Builder pages are not changed.</p></section>';}
function retired(){root.innerHTML=intro('Legacy route / Test only','Social is no longer available here','This neutral rehearsal screen does not sign out the fictional Watch account.')+'<a class="button" href="'+file('watch')+'">Return to Stream Bandit</a>'}
function refreshViewer(){
 if(invalidated)return;
 invalidated=true;
 const video=q('video');if(video)video.pause();
 root.replaceChildren();renderHeaderLogo();
 if(view==='search'&&actor()!==pageActor)location.replace(file('search'));else location.reload();
}
window.addEventListener('storage',e=>{
 if(e.key===key+':viewer'&&actor()!==pageActor)refreshViewer();
});
window.addEventListener('pageshow',()=>{if(actor()!==pageActor)refreshViewer()});
try{await core.init()}catch{root.innerHTML='<p class="mutebox">The local fixture could not start. No live data was loaded.</p>';return}
headerSearch();renderHeaderLogo();
window.addEventListener('storage',e=>{if(e.key===key+':'+headerLogoKey)renderHeaderLogo()});
const id=new URLSearchParams(location.search).get('id'),item=movies.get(id);
if(view==='watch')home();else if(view==='library')catalogue();else if(view==='saved')shelf();else if(view==='queue')queuePlayer();else if(view==='my-channel')myChannel();else if(view==='collections'){collections();window.addEventListener('storage',e=>{if(e.key===key+':'+collectionKey)collections()});}else if(view==='channels'){channels();window.addEventListener('storage',e=>{if(e.key===key+':'+channelKey)channels()});}else if(view==='playlists'){playlists();window.addEventListener('storage',e=>{if(e.key===key+':'+playlistKey)playlists()});}else if(view==='settings')settings();else if(view==='about')about();else if(view==='owner')ownerTools();else if(view==='media-library')mediaLibrary();else if(view==='review-queue')reviewQueueRehearsal();else if(view==='search')globalSearch();else if(view==='genres'){genres();window.addEventListener('storage',e=>{if(e.key===key+':'+genreKey)genres()});}else if(['studio','site-preview','site-contact','site-inbox'].includes(view)&&window.StreamBanditV11BuilderFixture)window.StreamBanditV11BuilderFixture.render(view,root);else if(view==='studio')studio();else if(view==='retired')retired();else if(item&&view==='details')details(item);else if(item&&view==='player')player(item);else root.innerHTML=intro('Watch','Title unavailable','No fictional title matches this address.')+backLibrary();
root.addEventListener('click',async e=>{
 const b=e.target.closest('[data-which]');if(!b||b.disabled)return;
 const m=movies.get(b.dataset.movie),kind=b.dataset.which;
 const status=b.closest('[data-title-card]')?.querySelector('[data-status]');
 if(!m||!Object.hasOwn(kinds,kind)||!status)return;
 b.disabled=true;status.textContent='Updating…';
 try{await core.toggle(kind,m.id);if(invalidated)return;const on=core.isSaved(kind,m.id);
 for(const button of root.querySelectorAll('[data-which="'+kind+'"][data-movie="'+m.id+'"]'))button.setAttribute('aria-pressed',String(on));
 if(kind==='likes')for(const count of root.querySelectorAll('[data-like-total="'+m.id+'"]'))count.textContent=countText(m.id);
 status.textContent=(on?'Added to ':'Removed from ')+kinds[kind].label+'.';}
 catch(err){status.textContent=err.message||'Could not save this title.'}
 finally{b.disabled=false;}
});
})();
