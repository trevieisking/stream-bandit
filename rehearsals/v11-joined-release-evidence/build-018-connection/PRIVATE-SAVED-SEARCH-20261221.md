# V11 Saved search, sort and return

Verified private snapshot 68, one-account audience, source `869baf9900130e69e156021cb1c0f44cd8528de9`, deployment `appgdep_6b29a7d778388191af94497fe95e7705`; rollback snapshot 67 `2e1857aa2e5dd1d072ac930e0e39e2db16434262`. Trev passed the snapshot 67 header quick results.

Each of Watchlist, Favourites and Likes can be searched by title, genre or year, with Library order, A–Z or Z–A. Counts represent available saved titles. Clear filters keeps the selected list. Details and single Play carry the selected list, search and sort through their Back links for regular and authorised private uploads. Only fixed internal routes and validated sets are accepted; Watch, Library, Search and queue returns stay independent. The change adds no data storage or writes; existing save controls use the same account adapter.

Four automated groups passed: combined private/published sorting, list and filter reset, validated player return and protected route/script hashes. 19 other connected routes byte-identical. Real owner click-through pending. No real records changed and no public release.

Reproduce from snapshot 67 with baseline/dist and a candidate; run build.mjs then CANDIDATE=/path/to/dist/server node --test saved.test.mjs.

### build.mjs
```js
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {Script} from 'node:vm';
const dir=resolve(process.argv[2]),file=n=>dir+'/'+n;
const {privateParityBrowseScript}=await import(pathToFileURL(file('account-script.mjs')));
const {searchDetails,searchPlayer}=await import(pathToFileURL(file('global-search-return.mjs')));
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
function swap(s,a,b){if(s.split(a).length!==2)throw Error(a);return s.replace(a,()=>b);}
function emit(name,values){fs.writeFileSync(file(name),Object.entries(values).map(([k,v])=>`export const ${k}=${JSON.stringify(v)};\n`).join(''));}
const helper=`const savedState=params=>{
 const one=(key,max)=>params.getAll(key).length===1?(params.get(key)||'').trim().slice(0,max):'';
 const q=one('q',120),tab=one('tab',12),sort=one('sort',4);
 return {tab:['watchlist','favourites','likes'].includes(tab)?tab:'watchlist',...(q?{q}:{}),...(['az','za'].includes(sort)?{sort}:{})};
 };
 const savedOrigin=params=>params.getAll('savedFrom').length===1&&params.get('savedFrom')==='1'&&
 (!params.has('source')||(params.getAll('source').length===1&&params.get('source')==='owner-upload'))?savedState(params):null;
 `;
let a=privateParityBrowseScript;
a=swap(a,"function card(m,s,readOnly=false,progressLines=[],resume=null){","function card(m,s,readOnly=false,progressLines=[],resume=null,savedRoute=null){");
a=swap(a,"title=link(m.title,detailHref(m),'');title.title=m.title;","details=savedRoute?page('details',{id:m.id,from:'saved',savedFrom:'1',...savedRoute}):detailHref(m),title=link(m.title,details,'');title.title=m.title;");
a=swap(a,"const playback=playerLink(m.id);","const playback=savedRoute?link('Play',page('player',{id:m.id,play:'1',savedFrom:'1',...savedRoute}),'button primary'):playerLink(m.id);");
a=swap(a,"controls.append(row(link('Details',detailHref(m)),playback));","controls.append(row(link('Details',details),playback));");
a=swap(a,"function makePrivateCard(m,chips=null,from='library'){","function makePrivateCard(m,chips=null,from='library',savedRoute=null){");
a=swap(a,"const player=url('player',{id:m.id,source:'owner-upload',play:'1'}),details=url('details',{id:m.id,source:'owner-upload',from});","const context=savedRoute?{savedFrom:'1',...savedRoute}:{},player=url('player',{id:m.id,source:'owner-upload',play:'1',...context}),details=url('details',{id:m.id,source:'owner-upload',from,...context});");
const begin=a.indexOf(' function saved(data){'),end=a.indexOf(' function groupBrowse(',begin);
if(begin<0||end<0)throw Error('Saved painter absent');
a=a.slice(0,begin)+helper+`function saved(data){
 const s=data.saved,published=data.movies,privateRows=data.privateItems??[],initial=savedState(new URLSearchParams(location.search));
 let tab=initial.tab,term=initial.q??'',order=initial.sort??'library';
 const tabs=make('div','','actions'),out=make('section'),count=make('p','','muted small');count.setAttribute('role','status');
 const input=make('input');input.type='search';input.maxLength=120;input.placeholder='Title or genre';input.value=term;
 const label=make('label','Search saved titles','filtersearch');label.append(input);
 const sort=select('Sort saved titles',[['library','Library order'],['az','Title A–Z'],['za','Title Z–A']],v=>{order=v;draw();});
 sort.querySelector('select').value=order;
 const clear=button('Clear filters',()=>{term='';order='library';input.value='';sort.querySelector('select').value='library';draw();input.focus();});
 const filters=make('div','','filters');filters.append(label,sort,clear);
 input.addEventListener('input',()=>{term=input.value.slice(0,120);draw();});
 const labels=[['watchlist','Watchlist'],['favourites','Favourites'],['likes','Likes']];
 const pool=[...published.map(m=>({m,private:false})),...privateRows.filter(m=>!published.some(p=>p.id===m.id)).map(m=>({m,private:true}))];
 const counts=Object.fromEntries(labels.map(([k])=>[k,pool.filter(({m})=>(s[k]||[]).includes(m.id)).length]));
 const controls=labels.map(([k,n])=>{const b=button(n+' ('+counts[k]+')',()=>{tab=k;draw();});tabs.append(b);return [k,b];});
 function draw(){
  for(const [k,b] of controls)b.setAttribute('aria-pressed',String(k===tab));
  const context=savedState(new URLSearchParams({tab,q:term,sort:order}));
  try{history.replaceState(null,'',page('saved',context));}catch{}
  const q=norm(term),selected=new Set(s[tab]||[]),rows=pool.filter(({m})=>selected.has(m.id)&&norm([m.title,m.year,...(m.genres??[])].join(' ')).includes(q));
  if(order==='az'||order==='za')rows.sort((a,b)=>(order==='az'?1:-1)*a.m.title.localeCompare(b.m.title));
  count.textContent=rows.length+' of '+counts[tab]+' saved titles shown';
  const grid=make('div','','cards');saveGroups.clear();
  for(const {m,private:isPrivate} of rows){
   if(isPrivate)grid.append(makePrivateCard(m,v=>stateChips(v,null,true),'saved',context));
   else {const states=Object.fromEntries(labels.map(([key])=>[key,(s[key]||[]).includes(m.id)]));grid.append(card(m,states,false,[],null,context));}
  }
  if(!rows.length)grid.append(make('p',q?'No saved titles match your search.':'No available titles in this list yet.','mutebox'));
  out.replaceChildren(grid);
 }
 root.replaceChildren(intro('Watch / Saved','Saved','Find titles in your Watchlist, Favourites and Likes.'),row(link('Continue Watching',page('watch',{view:'continue'})),link('Watch History',page('watch',{view:'history'}))),tabs,filters,count,out);draw();
 }
`+a.slice(end);
let d=searchDetails;
d=swap(d,"const searchState=",helper+"const searchState=");
d=swap(d,"const playerLink=(id,mode,filters=null,search=null)=>","const playerLink=(id,mode,filters=null,search=null,saved=null)=>");
d=swap(d,"search?{searchFrom:'1',...search}:filters?","search?{searchFrom:'1',...search}:saved?{savedFrom:'1',...saved}:filters?");
d=swap(d,"filters=libraryOrigin(params),back=mode?","filters=libraryOrigin(params),saved=params.get('from')==='saved'?savedOrigin(params):null,back=mode?");
d=swap(d,"source:'owner-upload',play:'1',...(mode?{watchFrom:mode}:filters?","source:'owner-upload',play:'1',...(mode?{watchFrom:mode}:saved?{savedFrom:'1',...saved}:filters?");
d=swap(d,"back==='library'?filters??{}:{})),intro('Watch / Details'","back==='library'?filters??{}:back==='saved'?saved??{}:{})),intro('Watch / Details'");
d=swap(d,"search=from==='search'?searchState(new URLSearchParams(location.search)):null;","search=from==='search'?searchState(new URLSearchParams(location.search)):null,saved=from==='saved'?savedOrigin(new URLSearchParams(location.search)):null;");
d=swap(d,"playerLink(m.id,mode,filters,search)","playerLink(m.id,mode,filters,search,saved)");
d=swap(d,"(mode?watchModes[mode]:search?'Search':back)","(mode?watchModes[mode]:search?'Search':saved?'Saved':back)");
d=swap(d,"back==='library'?filters??{}:{}),'button'),intro('Watch / Details'","back==='library'?filters??{}:back==='saved'?saved??{}:{}),'button'),intro('Watch / Details'");
let p=searchPlayer;
p=swap(p,"const searchState=",helper+"const searchState=");
p=swap(p," const filters=libraryOrigin(params);return filters?"," const saved=savedOrigin(params);if(saved)return {url:href('saved',saved),label:'Saved'};\n const filters=libraryOrigin(params);return filters?");
for(const body of [a,d,p])new Script(body);
emit('saved-search.mjs',{savedBrowse:a,savedBrowseHash:hash(a),savedDetails:d,savedDetailsHash:hash(d),savedPlayer:p,savedPlayerHash:hash(p)});
let c=fs.readFileSync(file('connected018.mjs'),'utf8');
c=swap(c,"import {searchBrowse,searchBrowseHash,searchDetails,searchDetailsHash,searchPlayer,searchPlayerHash} from './global-search-return.mjs';","import {searchBrowse,searchBrowseHash} from './global-search-return.mjs';\nimport {savedBrowse,savedBrowseHash,savedDetails,savedDetailsHash,savedPlayer,savedPlayerHash} from './saved-search.mjs';");
c=swap(c,"browseScope==='details'?searchDetails:","browseScope==='details'?savedDetails:browseScope==='saved'?savedBrowse:");
c=swap(c,"browseScope==='details'?searchDetailsHash:","browseScope==='details'?savedDetailsHash:browseScope==='saved'?savedBrowseHash:");
c=swap(c,"+searchPlayer+'</script>')","+savedPlayer+'</script>')");
c=swap(c,"replace(blueHashBefore,searchPlayerHash)","replace(blueHashBefore,savedPlayerHash)");
fs.writeFileSync(file('connected018.mjs'),c);
```

### saved.test.mjs
```js
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {runInNewContext,Script} from 'node:vm';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const dir=resolve(process.env.CANDIDATE),imp=(root,name)=>import(pathToFileURL(root+'/'+name));
const {savedBrowse,savedDetails,savedPlayer}=await imp(dir,'saved-search.mjs');
for(const s of [savedBrowse,savedDetails,savedPlayer])new Script(s);
const {default:before}=await imp(resolve('baseline/dist/server'),'index.js'),{default:after}=await imp(dir,'index.js');
const {default:assets}=await imp(dir,'preview018-assets.mjs');
const base='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/';
const idA='11111111-1111-1111-1111-111111111111',idB='22222222-2222-2222-2222-222222222222',idC='33333333-3333-3333-3333-333333333333',idD='44444444-4444-4444-4444-444444444444';
const make=(tag,textContent='',className='')=>({tag,textContent,className,children:[],style:{},attrs:{},handlers:{},append(...x){this.children.push(...x)},replaceChildren(...x){this.children=x},setAttribute(k,v){this.attrs[k]=v;},removeAttribute(k){delete this.attrs[k];},addEventListener(n,fn){this.handlers[n]=fn;},querySelector(t){return walk(this).find(n=>n.tag===t);},focus(){this.focused=true;}});
const walk=n=>[n,...n.children.flatMap(walk)];
const slice=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const page=(name,p={})=>'stream-bandit-'+name+'-v11.0.001-build-018-test.html?'+new URLSearchParams(p);
const link=(txt,href,cls)=>Object.assign(make('a',txt,cls),{href}),panel=(...n)=>{const x=make('section');x.append(...n);return x;};
function render(search){
 const root=make('main'),selectControl=make('select'),loc={search,href:base+'saved.html'+search};const history={replaceState(_a,_b,url){loc.href=String(url);}};
 const title=(id,title,g)=>({id,title,genres:[g],year:'2026',duration:300});
 const data={movies:[title(idA,'Zeta','Family'),title(idB,'Alpha','Drama'),title(idD,'Not saved','Family')],privateItems:[title(idC,'Bamboo','Family'),title(idA,'Duplicate','Family')],saved:{watchlist:[idA,idB],favourites:[idA,idC],likes:[idB]}};
 const source=slice(savedBrowse,'const savedState=','function groupBrowse(')+slice(savedBrowse,'function card(m,','function cards(list')+slice(savedBrowse,'function makePrivateCard(','async function privateOwnerCall(')+'\nsaved(data);';
 const obj={data,root,location:loc,history,make,link,page,URLSearchParams,saveGroups:new Map(),select:(_label,_options,fn)=>{selectControl.onchange=fn;return panel(selectControl);},norm:s=>String(s??'').trim().toLowerCase(),intro:(_x,t)=>make('h2',t),button:(t,fn)=>Object.assign(make('button',t),{click:fn}),detailHref:m=>page('details',{id:m.id}),playerLink:id=>link('Play',page('player',{id})),cardMetadata:()=>make('p'),art:()=>make('div'),row:panel,stateChips:()=>make('div'),readSession:()=>null};
 runInNewContext(source,obj);return {root,loc,selectControl};
}
test('Saved searches and sorts private and regular titles together and keeps the selected list',()=>{
 const x=render('?tab=favourites&q=Family&sort=za'),nodes=walk(x.root);
 assert.equal(x.selectControl.value,'za');
 assert.deepEqual(nodes.filter(n=>n.tag==='h3').map(n=>n.children[0].textContent),['Zeta','Bamboo']);
 assert(nodes.find(n=>n.textContent==='2 of 2 saved titles shown'&&n.attrs.role==='status'));
 assert(nodes.find(n=>n.textContent==='Favourites (2)'&&n.attrs['aria-pressed']==='true'));
 const links=nodes.filter(n=>n.textContent==='Play'||n.textContent==='Details');assert.equal(links.length,4);
 for(const n of links){const p=new URL(n.href,base).searchParams;assert.equal(p.get('savedFrom'),'1');assert.equal(p.get('tab'),'favourites');assert.equal(p.get('sort'),'za');assert.equal(p.get('q'),'Family');assert.equal(p.get('source'),p.get('id')===idC?'owner-upload':null);}
});
test('switching tabs and clearing search do not change saved memberships',()=>{
 const x=render('?tab=favourites&q=Family&sort=az');walk(x.root).find(n=>n.textContent==='Likes (1)').click();
 assert(walk(x.root).some(n=>n.textContent==='No saved titles match your search.'));
 assert.equal(new URL(x.loc.href,base).searchParams.get('tab'),'likes');
 walk(x.root).find(n=>n.textContent==='Clear filters').click();
 assert.equal(x.selectControl.value,'library');assert(walk(x.root).some(n=>n.textContent==='Alpha'));
 assert.equal(new URL(x.loc.href,base).searchParams.get('tab'),'likes');
 assert(!new URL(x.loc.href,base).searchParams.has('q'));
});
test('single Player returns to Saved with only validated context; other return paths stay valid',()=>{
 const helpers=slice(savedPlayer,'const savedState=','function backLibrary(){');
 const f=runInNewContext(helpers+'singleReturn',{URLSearchParams,href:page}),url=q=>f(new URLSearchParams(q))?.url;
 assert.equal(url('savedFrom=1&source=owner-upload&tab=favourites&q=Family&sort=az'),page('saved',{tab:'favourites',q:'Family',sort:'az'}));
 assert.equal(url('savedFrom=1&tab=bad&q=x&q=y&sort=unknown'),page('saved',{tab:'watchlist'}));
 assert.equal(url('savedFrom=1&source=playlists&tab=likes'),undefined);assert.equal(url('savedFrom=1&savedFrom=1'),undefined);
 assert.match(url('watchFrom=history'),/watch-v11.*view=history/);
 assert.match(url('searchFrom=1&q=Test'),/search-v11.*q=Test/);
 assert.match(url('libraryFrom=1&q=Test'),/library-v11.*q=Test/);
});
test('only Saved, Details and Player change; private route guards and exact CSP integrity hold',async()=>{
 const req=(name,owner=true)=>new Request(base+name,{headers:owner?{'oai-authenticated-user-id':'fictional'}:{}});
 const changed=['saved','details','player'].map(x=>'stream-bandit-'+x+'-v11.0.001-build-018-test.html');
 for(const [i,n] of changed.entries()){
  assert.equal((await after.fetch(req(n,false))).status,401);
  const r=await after.fetch(req(n+'?tab=favourites&q=Family'));assert.equal(r.status,200);const html=await r.text();assert(html.includes([savedBrowse,savedDetails,savedPlayer][i]));
  for(const [,js] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))assert(r.headers.get('content-security-policy').includes("'sha256-"+createHash('sha256').update(js).digest('base64')+"'"));
 }
 let count=0;for(const n of Object.keys(assets).filter(n=>n.endsWith('.html')&&!changed.includes(n))){
  const a=await before.fetch(req(n)),b=await after.fetch(req(n));assert.equal(a.status,b.status,n);assert.equal(a.headers.get('content-security-policy'),b.headers.get('content-security-policy'),n);assert.equal(await a.text(),await b.text(),n);count++;
 }
 console.log(count+' other connected pages unchanged');
});
```
