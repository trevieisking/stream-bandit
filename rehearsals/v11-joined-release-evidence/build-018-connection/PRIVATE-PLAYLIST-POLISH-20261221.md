# V11 Playlist visual polish

Verified private snapshot 70, one-account audience, source `029351b3ddbd21f7ca1b56a3daf797031e7f4867`, deployment `appgdep_6b29a9f7ee9c8191b35f7bcac5195553`; rollback snapshot 69 `8b36fd7a794e11a2a43497dd5599521df082aa6d`.

Owner screenshot showed the picker consuming the wide stretched left panel, with the selected playlist squeezed into a narrow right column. Selected playlist is now the wide left panel with cover and description, top Player 2 button, numbered poster rows and title search. A compact native picker sits at right on desktop and above the playlist on phones. No lost filter or playback behavior. Channels, Collections, queue and all 21 other connected HTML routes remained unchanged. No real lists or provider changes; no public release.

Four automated fixture groups passed including picker, order/filter/queue, empty groups and protected route integrity. Desktop and 390px phone-width visual checks in Chromium used fictional data and exact candidate CSS and renderer. Phone pass included tightening the picker after the first check. Signed-in owner visual acceptance remains open.

Reproduce from snapshot 69 with baseline/dist and a candidate; run polish.mjs and CANDIDATE=/path/to/dist/server node --test playlist.test.mjs. make-visual.mjs builds a local, fictional visual fixture from the tested Worker response. The owner's screenshot is not included.

### playlist-view.js
```js
function playlistView(data){
 const lists=data.playlists,byId=new Map(data.movies.map(m=>[m.id,m]));
 const initial=new URLSearchParams(location.search),wanted=initial.get('id');
 let chosen=lists.find(x=>x.id===wanted)??lists[0]??null;
 const main=make('section','','v11-playlist-main'),side=make('aside','','panel v11-playlist-pick'),grid=make('div','','v11-playlist-layout');
 const subtitle=make('p',lists.length+' '+(lists.length===1?'playlist':'playlists'),'muted small');
 const picker=make('select'),chooseLabel=make('label','Choose playlist'),names=new Map();
 for(const p of lists){const name=p.name||'Untitled playlist',opt=make('option',name);opt.value=p.id;picker.append(opt);names.set(p.id,name);}
 side.setAttribute('aria-label','Browse playlists');chooseLabel.append(picker);
 side.append(make('h3','Browse playlists'),subtitle,...(lists.length?[chooseLabel]:[]),link('My Channel',page('my-channel')));
 grid.append(main,side);
 const head=intro('Group Play','Playlists','Pick a playlist to browse its titles or open the full queue.');
 root.replaceChildren(head,grid);
 picker.addEventListener('change',()=>{const next=lists.find(p=>p.id===picker.value);if(!next||next.id===chosen?.id)return;chosen=next;render('');});
 function render(inside){
  main.replaceChildren();
  if(!chosen){main.append(panel(make('h3','No playlists yet'),make('p','Your available playlists will appear here.','muted')));return;}
  picker.value=chosen.id;
  const list=(Array.isArray(chosen.items)?chosen.items:[]).map(id=>byId.get(id)).filter(Boolean),name=names.get(chosen.id);
  const group=chosen;
  const hero=make('section','','v11-playlist-hero'),heroArt=make('div','','v11-playlist-cover'),heroCopy=make('div','','v11-playlist-hero-copy');
  heroArt.setAttribute('aria-hidden','true');heroArt.append(make('span','▤'));addArtwork(heroArt,chosen.artwork);
  const caption=[chosen.own?'Your playlist':chosen.public?'Public playlist':'Shared playlist',list.length+' '+(list.length===1?'title':'titles')].join(' · ');
  const title=make('h3',name);heroCopy.append(make('p',caption,'eyebrow'),title);
  if(chosen.description)heroCopy.append(make('p',chosen.description,'muted'));
  if(list.length){
   const playAll=queueLink('playlists',chosen);playAll.className='button primary';heroCopy.append(playAll);
  }
  hero.append(heroArt,heroCopy);
  const tracks=make('section','','panel v11-playlist-tracks'),tools=make('div','','v11-playlist-tools'),input=make('input'),label=make('label','Find titles in this playlist'),count=make('p','','muted small');
  input.type='search';input.maxLength=120;input.placeholder='Title, genre or year';input.value=inside;label.append(input);
  const reset=button('Clear',()=>{input.value='';paint();input.focus();});reset.setAttribute('aria-label','Clear title filter');
  const line=make('div','','v11-playlist-toolbar');line.append(label,reset);
  tools.append(make('h4','Titles'),line,count);count.setAttribute('role','status');
  const rows=make('ol','','v11-playlist-rows');rows.setAttribute('aria-label','Playlist titles in original order');
  function paint(){
   const filter=input.value.trim().slice(0,120),words=norm(filter).split(/s+/).filter(Boolean);
   const matches=list.map((m,i)=>({m,i})).filter(({m})=>words.every(w=>norm([m.title,m.year,...(m.genres||[])].join(' ')).includes(w)));
   try{history.replaceState(null,'',page('playlists',{id:group.id,...(filter?{inside:filter}:{})}));}catch{}
   count.textContent=filter?matches.length+' of '+list.length+' titles':list.length+' '+(list.length===1?'title':'titles');reset.disabled=!filter;
   rows.replaceChildren();
   for(const {m,i} of matches){
    const row=make('li'),target=link('',page('details',{id:m.id,from:'playlists',group:group.id,...(filter?{inside:filter}:{})}),'v11-playlist-track');
    const number=make('span',String(i+1),'v11-track-index'),cover=make('span','','v11-track-cover'),copy=make('span','','v11-track-copy'),tail=make('span',m.runtime||'','v11-track-runtime');
    number.setAttribute('aria-hidden','true');cover.setAttribute('aria-hidden','true');addArtwork(cover,m.artwork);
    copy.append(make('strong',m.title));const meta=[m.year,...(m.genres||[]).slice(0,2)].filter(Boolean).join(' · ');if(meta)copy.append(make('span',meta,'muted small'));
    const arrow=make('span','›','v11-track-arrow');arrow.setAttribute('aria-hidden','true');target.append(number,cover,copy,tail,arrow);row.append(target);rows.append(row);
   }
   if(!matches.length)rows.append(make('li',filter?'No titles match this search.':'This playlist has no available titles.','v11-playlist-empty muted'));
  }
  input.addEventListener('input',paint);tracks.append(tools,rows);main.append(hero,tracks);paint();
 }
 render(chosen?.id===wanted?insideFilter(initial):'');
}
```

### playlist.css
```css
.v11-playlist-layout{display:grid;grid-template-columns:minmax(0,1fr) minmax(13rem,17rem);gap:1rem;align-items:start}
.v11-playlist-main,.v11-playlist-pick{min-width:0}.v11-playlist-main{display:grid;gap:.9rem}
.v11-playlist-pick{display:grid;align-content:start;gap:.65rem;padding:1rem 1.1rem}
.v11-playlist-pick h3,.v11-playlist-pick p{margin:0}.v11-playlist-pick select{width:100%;min-height:2.75rem}
.v11-playlist-pick .button{justify-self:start}.v11-playlist-hero{display:grid;grid-template-columns:clamp(6rem,22%,11rem) minmax(0,1fr);align-items:center;gap:clamp(.8rem,2.5vw,1.5rem);padding:clamp(1rem,2.4vw,1.7rem);border:1px solid var(--line);border-radius:var(--radius);background:linear-gradient(120deg,#dbe7ff,#edf2ff 62%,var(--surface));color:var(--ink)}
.v11-playlist-cover{display:grid;place-items:center;aspect-ratio:1;background:linear-gradient(135deg,#1d3d86,#6ea9dc);border-radius:.8rem;overflow:hidden;color:white;font-size:2.2rem;box-shadow:0 .5rem 1.2rem #18326b35}
.v11-playlist-hero-copy{display:grid;justify-items:start;gap:.55rem;min-width:0}
.v11-playlist-hero-copy h3,.v11-playlist-hero-copy p{margin:0;overflow-wrap:anywhere}
.v11-playlist-hero-copy h3{font-size:clamp(1.55rem,3.2vw,2.65rem);letter-spacing:-.04em;line-height:1.1}
.v11-playlist-tracks{padding:0;overflow:hidden}.v11-playlist-tools{padding:1rem 1.1rem .65rem;display:grid;gap:.5rem}
.v11-playlist-tools h4,.v11-playlist-tools p{margin:0}
.v11-playlist-toolbar{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:end;gap:.6rem}.v11-playlist-toolbar input{width:100%;min-width:0}
.v11-playlist-rows{list-style:none;margin:0;padding:0}
.v11-playlist-track{display:grid;grid-template-columns:1.5rem clamp(3rem,8vw,4.25rem) minmax(0,1fr) auto .65rem;gap:.65rem;align-items:center;padding:.64rem 1.05rem;border-top:1px solid var(--line);color:var(--ink);text-decoration:none}
.v11-playlist-track:hover,.v11-playlist-track:focus-visible{background:#e8efff;color:#183871}
.v11-playlist-track:focus-visible{outline:2px solid #315ac7;outline-offset:-2px}
.v11-track-index,.v11-track-runtime,.v11-track-arrow{color:var(--muted);font-size:.85rem}.v11-track-index{text-align:center;font-variant-numeric:tabular-nums}
.v11-track-cover{display:block;aspect-ratio:16/10;border-radius:.4rem;overflow:hidden;background:linear-gradient(135deg,#234287,#76a9d7)}
.v11-track-copy{display:grid;min-width:0;gap:.1rem;overflow-wrap:anywhere}.v11-track-copy strong{line-height:1.25}.v11-track-arrow{font-size:1.15rem}
.v11-playlist-empty{padding:.85rem 1.1rem;border-top:1px solid var(--line)}
@media(max-width:1000px){.v11-playlist-layout{grid-template-columns:minmax(0,1fr) minmax(11.5rem,14rem)}}
@media(max-width:880px){.v11-playlist-layout{grid-template-columns:minmax(0,1fr)}.v11-playlist-pick{grid-row:1;grid-template-columns:minmax(0,1fr) auto;align-items:end}.v11-playlist-pick h3,.v11-playlist-pick p{grid-column:1/-1}}
@media(max-width:520px){.v11-playlist-pick{grid-template-columns:minmax(0,1fr)}.v11-playlist-hero{grid-template-columns:4.25rem minmax(0,1fr);gap:.75rem}.v11-playlist-track{grid-template-columns:1.1rem 2.9rem minmax(0,1fr) .6rem;gap:.45rem;padding:.6rem .65rem}.v11-track-runtime{display:none}.v11-playlist-tools{padding:.8rem}.v11-playlist-pick .button{justify-self:start}}
.v11-playlist-pick select,.v11-playlist-toolbar input{box-sizing:border-box;min-height:2.75rem;padding:.55rem .7rem;border:1px solid var(--line);border-radius:.6rem;background:var(--surface);color:var(--ink);font:inherit}
.v11-playlist-pick select:focus-visible,.v11-playlist-toolbar input:focus-visible{outline:2px solid #315ac7;outline-offset:1px}
@media(max-width:520px){.v11-playlist-pick{grid-template-columns:minmax(0,1fr) auto;gap:.6rem;padding:.65rem .8rem}.v11-playlist-pick h3,.v11-playlist-pick p{display:none}.v11-playlist-pick .button{font-size:.83rem;padding:.55rem .6rem}}
```

### polish.mjs
```js
import fs from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {Script} from 'node:vm';
const dir=resolve(process.argv[2]),file=n=>dir+'/'+n;
const {groupBrowseScript}=await import(pathToFileURL(file('group-title-filter.mjs')));
const playlistView=fs.readFileSync(fileURLToPath(new URL('./playlist-view.js',import.meta.url)),'utf8').trim();
const css=fs.readFileSync(fileURLToPath(new URL('./playlist.css',import.meta.url)),'utf8').trim();
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
function swap(s,a,b){if(s.split(a).length!==2)throw Error(a);return s.replace(a,()=>b);}
let a=swap(groupBrowseScript," function groupBrowse(data,kind){",playlistView+"\n function groupBrowse(data,kind){");
a=swap(a,"playlists:data=>groupBrowse(data,'playlists')","playlists:playlistView");
new Script(a);
fs.writeFileSync(file('playlist-polish.mjs'),`export const playlistScript=${JSON.stringify(a)};\nexport const playlistHash=${JSON.stringify(hash(a))};\nexport const playlistCss=${JSON.stringify(css)};\n`);
let c=fs.readFileSync(file('connected018.mjs'),'utf8');
c=swap(c,"import {groupBrowseScript","import {playlistScript,playlistHash,playlistCss} from './playlist-polish.mjs';\nimport {groupBrowseScript");
c=swap(c,"['channels','playlists','collections'].includes(browseScope)?groupBrowseScript:","browseScope==='playlists'?playlistScript:['channels','collections'].includes(browseScope)?groupBrowseScript:");
c=swap(c,"['channels','playlists','collections'].includes(browseScope)?groupBrowseHash:","browseScope==='playlists'?playlistHash:['channels','collections'].includes(browseScope)?groupBrowseHash:");
c=swap(c,"uploadOverlayCss+'</style>'):page;","uploadOverlayCss+'</style>'):browseScope==='playlists'?page.replace('</style>',()=>playlistCss+'</style>'):page;");
fs.writeFileSync(file('connected018.mjs'),c);
```

### playlist.test.mjs
```js
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {runInNewContext,Script} from 'node:vm';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const dir=resolve(process.env.CANDIDATE),imp=(root,name)=>import(pathToFileURL(root+'/'+name));
const {playlistScript,playlistCss}=await imp(dir,'playlist-polish.mjs');new Script(playlistScript);
const {default:before}=await imp(resolve('baseline/dist/server'),'index.js'),{default:after}=await imp(dir,'index.js');
const {default:assets}=await imp(dir,'preview018-assets.mjs');
const base='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/';
const ids=['11111111-1111-1111-1111-111111111111','22222222-2222-2222-2222-222222222222'];
const groups=[{id:'33333333-3333-3333-3333-333333333333',name:'Friday favourites',own:true,description:'Screening picks',items:[ids[1],ids[0]]},{id:'44444444-4444-4444-4444-444444444444',name:'Afternoon',items:[ids[0]]}];
function make(tag,textContent='',className=''){return {tag,textContent,className,children:[],attrs:{},value:'',handlers:{},append(...x){this.children.push(...x)},replaceChildren(...x){this.children=x},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,fn){this.handlers[k]=fn},focus(){this.focused=true;}}}
const walk=n=>[n,...n.children.flatMap(walk)],panel=(...x)=>{const n=make('section');n.append(...x);return n;};
const page=(name,p={})=>'stream-bandit-'+name+'-v11.0.001-build-018-test.html?'+new URLSearchParams(p);
function fixture(inside='',data={playlists:groups,movies:[{id:ids[0],title:'Morning train',genres:['Drama'],year:'2026',runtime:'1h 30m'},{id:ids[1],title:'After the rain',genres:['Family'],year:'2025',runtime:'22m'}]}){
 const root=make('main'),location={search:'?'+new URLSearchParams({id:groups[0].id,inside})};
 const history={replaceState(_a,_b,href){location.search=new URL(href,base).search;}};
 const script=playlistScript.slice(playlistScript.indexOf('function playlistView('),playlistScript.indexOf(' function groupBrowse('))+'\n;playlistView(data);';
 const link=(label,href,cls)=>Object.assign(make('a',label,cls??'button'),{href});
 runInNewContext(script,{root,history,location,URLSearchParams,data,make,panel,page,link,norm:s=>s.toLowerCase(),insideFilter:p=>p.get('inside')??'',intro:(_x,t)=>make('h2',t),
 button:(txt,fn)=>Object.assign(make('button',txt),{click:fn}),addArtwork:()=>{},queueLink:(k,p)=>link('Open in Player 2',page('queue',{source:k,group:p.id}))});
 return {root,location};
}
test('main playlist appears first and its compact picker can switch by native select',()=>{
 const f=fixture(),grid=f.root.children[1];assert.equal(grid.children[0].className,'v11-playlist-main');assert.equal(grid.children[1].tag,'aside');
 const nodes=walk(grid);assert(nodes.some(x=>x.textContent==='Friday favourites'&&x.tag==='h3'));
 const select=nodes.find(x=>x.tag==='select');assert.equal(select.children.length,2);assert.equal(select.value,groups[0].id);
 select.value=groups[1].id;select.handlers.change();assert(walk(grid).some(x=>x.textContent==='Afternoon'&&x.tag==='h3'));
 assert(walk(grid).some(x=>x.textContent==='Morning train'));assert(!walk(grid).some(x=>x.textContent==='After the rain'));
});
test('title rows retain order, filter, metadata and full Player 2 target above the fold',()=>{
 const f=fixture('family'),nodes=walk(f.root),hero=nodes.find(x=>x.className==='v11-playlist-hero');
 assert(walk(hero).some(x=>x.textContent==='Open in Player 2'&&x.href.endsWith('source=playlists&group='+groups[0].id)));
 const matches=nodes.filter(x=>x.className==='v11-playlist-track');assert.equal(matches.length,1);
 assert(matches[0].href.includes(ids[1]));assert(matches[0].href.endsWith('inside=family'));assert(walk(matches[0]).some(x=>x.textContent==='22m'));
 nodes.find(x=>x.textContent==='Clear').click();const newRows=walk(f.root).filter(x=>x.className==='v11-playlist-track');
 assert(newRows[0].href.includes(ids[1]));assert(newRows[1].href.includes(ids[0]));
 assert(!new URLSearchParams(f.location.search).has('inside'));
});
test('empty playlists show a helpful state and do not show a queue button',()=>{
 const f=fixture('',{playlists:[],movies:[]});
 assert(walk(f.root).some(x=>x.textContent==='No playlists yet'));assert(!walk(f.root).some(x=>x.textContent==='Open in Player 2'));
});
test('only Playlists changes; guest, CSP and all 21 other connected routes retain exact contents',async()=>{
 const req=(name,owner=true)=>new Request(base+name,{headers:owner?{'oai-authenticated-user-id':'fictional'}:{}});
 const name='stream-bandit-playlists-v11.0.001-build-018-test.html';
 assert.equal((await after.fetch(req(name,false))).status,401);
 const r=await after.fetch(req(name));const html=await r.text();assert(html.includes(playlistScript));assert(html.includes(playlistCss));assert(playlistCss.includes('grid-row:1'));
 for(const [,js] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))assert(r.headers.get('content-security-policy').includes("'sha256-"+createHash('sha256').update(js).digest('base64')+"'"));
 let count=0;for(const n of Object.keys(assets).filter(n=>n.endsWith('.html')&&n!==name)){
  const a=await before.fetch(req(n)),b=await after.fetch(req(n));assert.equal(a.status,b.status,n);assert.equal(a.headers.get('content-security-policy'),b.headers.get('content-security-policy'),n);assert.equal(await a.text(),await b.text(),n);count++;
 }
 assert.equal(count,21);
});
```

### make-visual.mjs
```js
import fs from 'node:fs';
const dir='../v11-private-upload-editor/site/.sites-checkout/dist/server';
const {default:site}=await import(dir+'/index.js');
const response=await site.fetch(new Request('https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/stream-bandit-playlists-v11.0.001-build-018-test.html',{headers:{'oai-authenticated-user-id':'fixture'}}));
const data=await response.text();
const source=fs.readFileSync('playlist-view.js','utf8');
const mock=`
const root=document.getElementById('content');root.hidden=false;
const make=(tag,text='',cls='')=>{const n=document.createElement(tag);n.textContent=text;n.className=cls;return n;};
const panel=(...n)=>{const p=make('section','','panel');p.append(...n);return p;};
const intro=(a,b,c)=>{const p=make('section','','intro'),d=make('div');d.append(make('p',a,'eyebrow'),make('h2',b),make('p',c,'muted'));p.append(d);return p;};
const page=(n,p)=>'?'+new URLSearchParams(p??{});const link=(label,href,cls='button')=>{const a=make('a',label,cls);a.href=href;return a;};
const button=(label,fn)=>{const b=make('button',label,'action');b.addEventListener('click',fn);return b;};
const addArtwork=()=>{};const norm=s=>s.toLowerCase();const queueLink=()=>link('Open in Player 2','#queue');const insideFilter=p=>p.get('inside')??'';
const films=['After the Rain','The Night Before the Train Went Past the Station','Spring in Lumiose','The Harbour at Dusk','An Afternoon at the Cinema','By the Water','Late Show','One More Day'];const movies=films.map((title,i)=>({id:String(i),title,genres:['Drama','Adventure'],year:'2026',runtime:'1h 30m'}));
playlistView({movies,playlists:[{id:'example',name:'Friday favourites',own:true,description:'A shortlist for the weekend film night.',items:movies.map(m=>m.id)},{id:'other',name:'Afternoon picks',items:['2','3']}]});
`;
fs.writeFileSync('visual/dist/index.html',data.replace(/<script[\s\S]*?<\/script>/g,'').replace('</body>','<script>'+source+'\n'+mock+'</script></body>'));
```
