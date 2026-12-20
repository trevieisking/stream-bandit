const $=id=>document.getElementById(id);
const view=$('protectedMeta').dataset.view;
let rows=[],epoch=0,busy=null;
const message=text=>{$('status').textContent=text;};
const post=el=>el?.replaceChildren();
function initLinks(){
 // The original V7 scripts and raw player hand-offs are not part of this
 // isolated shell. All testing uses verified same-origin metadata routes.
 for(const a of document.querySelectorAll('a[href]')){
  const href=a.getAttribute('href');
  if(href.startsWith('#'))continue;
  a.removeAttribute('href');a.setAttribute('aria-disabled','true');
 }
}
function append(parent,tag,text,klass){
 const x=document.createElement(tag);if(klass)x.className=klass;
 if(text)x.textContent=text;parent.append(x);return x;
}
function paint(){
 post($('grid'));
 const q=$('localSearch')?.value.toLowerCase()??'',g=$('genre')?.value??'';
 const list=rows.filter(x=>[x.title,x.description,...x.genres].join(' ').toLowerCase().includes(q)&&(!g||x.genres.includes(g)));
 if($('sort')?.value==='title')list.sort((a,b)=>a.title.localeCompare(b.title));
 if($('sort')?.value==='year')list.sort((a,b)=>(b.year??0)-(a.year??0));
 if(!list.length){append($('grid'),'p',view==='resume'?'No saved positions to show.':'No matching titles.','note');return;}
 for(const x of list){
  const c=append($('grid'),'article','','movie'),b=append(c,'div','','body');
  append(b,'h3',x.title);
  append(b,'p',x.description);
  if(x.year)append(b,'span',String(x.year),'pill');
  for(const g of x.genres)append(b,'span',g,'pill');
  if(view==='resume')append(b,'p','Resume position: '+Math.floor(x.seconds)+' seconds');
  const a=append(b,'a','Details','btn primary');
  a.href='/safe-details?id='+encodeURIComponent(x.id);
  if(x.canPlay===true){
   const p=append(b,'a',view==='resume'?'Resume sample':'Play sample','btn');
   p.href='/safe-player?id='+encodeURIComponent(x.id);
  }else{
   const p=append(b,'button',view==='resume'?'Resume unavailable':'Play unavailable','btn');
   p.type='button';p.disabled=true;
  }
 }
}
function clear(){epoch++;busy?.abort();busy=null;rows=[];post($('grid'));post($('stats'));post($('stateBox'));}
async function load(){
 clear();const rev=epoch;const controller=new AbortController();busy=controller;
 message('Checking catalogue access…');
 try{
  const uri=view==='resume'?'/protected/resume':'/protected/catalogue';
  const r=await fetch(uri,{cache:'no-store',credentials:'same-origin',signal:controller.signal});
  if(r.status===401||r.status===403){if(epoch===rev)message('Sign in again to check your access.');return;}
  if(!r.ok)throw Error();
  const result=await r.json();if(epoch!==rev)return;
  rows=result.items;
  const genre=$('genre');
  if(genre){
   const old=genre.value;genre.replaceChildren(new Option('All genres',''),...[...new Set(rows.flatMap(x=>x.genres))].sort().map(x=>new Option(x,x)));
   if([...genre.options].some(x=>x.value===old))genre.value=old;
  }
  paint();message(view==='resume'?'Protected Continue Watching ready.':'Protected Library ready.');
 }catch{if(epoch===rev)message('Catalogue unavailable. Try again.');}
}
initLinks();
if(view==='resume'){
 const tabs=[...document.querySelectorAll('.tab[data-tab]')];
 const show=selected=>{
  for(const button of tabs){const active=button.dataset.tab===selected;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));$(button.dataset.tab)?.classList.toggle('active',active);}
 };
 for(const button of tabs)button.addEventListener('click',()=>show(button.dataset.tab));
 show('rows');
}
for(const id of ['localSearch','genre','sort'])$(id)?.addEventListener('input',paint);
$('reload')?.addEventListener('click',()=>void load());
$('backBtn')?.addEventListener('click',()=>history.back());
window.addEventListener('pagehide',clear);
window.addEventListener('pageshow',e=>{if(e.persisted)void load();});
window.addEventListener('focus',()=>void load());
window.addEventListener('offline',()=>{clear();message('You’re offline.');});
void load();
