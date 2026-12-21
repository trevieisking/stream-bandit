# V11 title lookup inside an open playlist, channel or collection

Private snapshot 69, one-account audience verified, source `8b36fd7a794e11a2a43497dd5599521df082aa6d`, deployment `appgdep_6b29a88a542c8191998e72d0e2c89301`; rollback snapshot 68 `869baf9900130e69e156021cb1c0f44cd8528de9`. Trev passed the snapshot 68 Saved filters.

Each selected playlist, channel or collection has a separate search by title, genre or year. It only filters titles in the current list and preserves their display order. Clear restores all available titles and switching lists resets the inner filter. Details carries the exact group and inner filter on its Back link. Player 2 and Play All still use the whole authorized list and existing order, even with no matching visible titles. The queue and player routes were unchanged. No updates to memberships, storage, playback sources, permissions or public release.

Four automated fixture groups passed across all three views, including no matches, exact queue query, switching groups and guest/CSP checks; 18 other connected pages byte-identical. Signed-in owner click-through still open.

Reproduce from snapshot 68 with baseline/dist and a candidate; run build.mjs then CANDIDATE=/path/to/dist/server node --test groups.test.mjs.

### build.mjs
```js
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {Script} from 'node:vm';
const dir=resolve(process.argv[2]),file=n=>dir+'/'+n;
const {browseScript}=await import(pathToFileURL(file('account-script.mjs')));
const {savedDetails}=await import(pathToFileURL(file('saved-search.mjs')));
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
function swap(s,a,b){if(s.split(a).length!==2)throw Error(a);return s.replace(a,()=>b);}
function emit(name,values){fs.writeFileSync(file(name),Object.entries(values).map(([k,v])=>`export const ${k}=${JSON.stringify(v)};\n`).join(''));}
const insideHelper=`const insideFilter=params=>params.getAll('inside').length===1?(params.get('inside')||'').trim().slice(0,120):'';
 `;
let a=browseScript;
a=swap(a," function collections(data){",insideHelper+`function groupTitleFilter(group,kind,byId,initial=''){
  const input=make('input'),label=make('label','Find titles in this '+({playlists:'playlist',channels:'channel',collections:'collection'}[kind]));
  input.type='search';input.maxLength=120;input.placeholder='Title, genre or year';input.value=initial;label.append(input);
  const count=make('p','','muted small'),results=make('ol'),hint=make('p','Player 2 still uses the whole list in its original order.','muted small');
  count.setAttribute('role','status');results.setAttribute('aria-label','Matching titles');
  const clear=button('Clear title filter',()=>{input.value='';draw();input.focus();});
  const controls=row(label,clear),box=make('section','','sidefield');
  const all=(Array.isArray(group.items)?group.items:[]).map(id=>byId.get(id)).filter(Boolean);
  const persist=inside=>{try{history.replaceState(null,'',page(kind,{id:group.id,...(inside?{inside}:{})}));}catch{}};
  function draw(){
   const inside=input.value.trim().slice(0,120),words=norm(inside).split(/\\s+/).filter(Boolean);
   const rows=all.filter(m=>words.every(w=>norm([m.title,m.year,...(m.genres||[])].join(' ')).includes(w)));
   persist(inside);count.textContent=rows.length+' of '+all.length+' available titles';clear.disabled=!inside;results.replaceChildren();
   for(const m of rows){const li=make('li');li.append(link(m.title,page('details',{id:m.id,from:kind,group:group.id,...(inside?{inside}:{})}),''));results.append(li);}
   if(!rows.length){const li=make('li',inside?'No titles match this filter.':'No published titles are available in this list.','muted');results.append(li);}
  }
  input.addEventListener('input',draw);box.append(controls,count,results);
  if(all.length)box.append(queueLink(kind,group),hint);draw();return box;
 }
 function collections(data){`);
a=swap(a,"const list=data.collections,byId=new Map(data.movies.map(m=>[m.id,m]));let chosen=new URLSearchParams(location.search).get('id')||list[0]?.id||null,term='';if(!list.some(c=>c.id===chosen))chosen=list[0]?.id??null;","const list=data.collections,byId=new Map(data.movies.map(m=>[m.id,m])),initial=new URLSearchParams(location.search);let chosen=initial.get('id')||list[0]?.id||null,term='';if(!list.some(c=>c.id===chosen))chosen=list[0]?.id??null;");
a=swap(a,"const c=list.find(x=>x.id===chosen);if(c)try{history.replaceState(null,'',page('collections',{id:c.id}));}catch{}detail.replaceChildren();","const c=list.find(x=>x.id===chosen),current=new URLSearchParams(location.search);detail.replaceChildren();");
a=swap(a,"   const titles=make('ol');for(const id of c.items){const m=byId.get(id);if(m){const li=make('li');li.append(link(m.title,detailHref(m),''));titles.append(li);}}\n   detail.append(titles);if(titles.children.length)detail.append(queueLink('collections',c));detail.append(make('p','Editing and signed playback are pending.','muted small'));};","   detail.append(groupTitleFilter(c,'collections',byId,current.get('id')===c.id?insideFilter(current):''));};");
a=swap(a,"const g=rows.find(x=>x.id===chosen);if(g)try{history.replaceState(null,'',page(kind,{id:g.id}));}catch{}detail.replaceChildren();","const g=rows.find(x=>x.id===chosen),current=new URLSearchParams(location.search);detail.replaceChildren();");
a=swap(a,"   const list=make('ol');for(const id of g.items){const m=byId.get(id);if(m){const li=make('li');li.append(link(m.title,detailHref(m),''));list.append(li);}}\n   detail.append(list);if(!g.items.length)detail.append(make('p','No published titles in this '+one+'.','muted'));else detail.append(queueLink(kind,g));\n   detail.append(make('p','Editing and signed playback are pending.','muted small'));","   detail.append(groupTitleFilter(g,kind,byId,current.get('id')===g.id?insideFilter(current):''));");
let d=savedDetails;
d=swap(d,"const savedState=",insideHelper+"const savedState=");
d=swap(d,"['channels','playlists','collections'].includes(back)&&group?{id:group}:","['channels','playlists','collections'].includes(back)&&uuid.test(group??'')?{id:group,...(insideFilter(new URLSearchParams(location.search))?{inside:insideFilter(new URLSearchParams(location.search))}:{})}:");
for(const body of [a,d])new Script(body);
emit('group-title-filter.mjs',{groupBrowseScript:a,groupBrowseHash:hash(a),groupDetailsScript:d,groupDetailsHash:hash(d)});
let c=fs.readFileSync(file('connected018.mjs'),'utf8');
c=swap(c,"import {savedBrowse,savedBrowseHash,savedDetails,savedDetailsHash,savedPlayer,savedPlayerHash} from './saved-search.mjs';","import {savedBrowse,savedBrowseHash,savedPlayer,savedPlayerHash} from './saved-search.mjs';\nimport {groupBrowseScript,groupBrowseHash,groupDetailsScript,groupDetailsHash} from './group-title-filter.mjs';");
c=swap(c,"browseScope==='details'?savedDetails:","browseScope==='details'?groupDetailsScript:['channels','playlists','collections'].includes(browseScope)?groupBrowseScript:");
c=swap(c,"browseScope==='details'?savedDetailsHash:","browseScope==='details'?groupDetailsHash:['channels','playlists','collections'].includes(browseScope)?groupBrowseHash:");
fs.writeFileSync(file('connected018.mjs'),c);
```

### groups.test.mjs
```js
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {runInNewContext,Script} from 'node:vm';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const dir=resolve(process.env.CANDIDATE),imp=(root,name)=>import(pathToFileURL(root+'/'+name));
const {groupBrowseScript,groupDetailsScript}=await imp(dir,'group-title-filter.mjs');new Script(groupBrowseScript);new Script(groupDetailsScript);
const {default:before}=await imp(resolve('baseline/dist/server'),'index.js'),{default:after}=await imp(dir,'index.js');
const {default:assets}=await imp(dir,'preview018-assets.mjs');
const base='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/';
const ids=['11111111-1111-1111-1111-111111111111','22222222-2222-2222-2222-222222222222','33333333-3333-3333-3333-333333333333'];
const group={id:'44444444-4444-4444-4444-444444444444',name:'Night watch',items:[ids[2],ids[0],ids[1]]},other={id:'55555555-5555-5555-5555-555555555555',name:'Day watch',items:[ids[2]]};
const movies=[{id:ids[0],title:'Moonlight',year:'2025',genres:['Family']},{id:ids[1],title:'Riverside',year:'2026',genres:['Drama']},{id:ids[2],title:'Sunrise',year:'2026',genres:['Family']}];
const page=(name,p={})=>'stream-bandit-'+name+'-v11.0.001-build-018-test.html?'+new URLSearchParams(p);
const make=(tag,textContent='',className='')=>({tag,textContent,className,children:[],attrs:{},handlers:{},append(...x){this.children.push(...x)},replaceChildren(...x){this.children=x},setAttribute(k,v){this.attrs[k]=v;},addEventListener(n,fn){this.handlers[n]=fn;},focus(){this.focused=true;}});
const walk=n=>[n,...n.children.flatMap(walk)],link=(txt,href)=>Object.assign(make('a',txt),{href}),panel=(...n)=>{const x=make('section');x.append(...n);return x;};
const part=(a,b)=>groupBrowseScript.slice(groupBrowseScript.indexOf(a),groupBrowseScript.indexOf(b,groupBrowseScript.indexOf(a)));
function render(kind,inside='family'){
 const root=make('main'),location={search:'?'+new URLSearchParams({id:group.id,inside})};let order;
 const history={replaceState(_a,_b,href){location.search=new URL(href,base).search;}};
 const data={movies,[kind]:[group,other]};
 const source=part('const insideFilter=',' function saved(data)')+part('function groupBrowse(',' function myChannel(')+'\n'+(kind==='collections'?'collections(data);':'groupBrowse(data,kind);');
 const ctx={location,history,root,data,kind,make,link,page,panel,URLSearchParams,search:(label,fn)=>Object.assign(make('input',label),{callback:fn}),norm:s=>String(s??'').trim().toLowerCase(),intro:(_x,t)=>make('h2',t),button:(t,fn)=>Object.assign(make('button',t),{click:fn}),bannerFor:()=>make('div'),row:panel,queueLink:(k,g)=>{order=g.items.slice();return link('Open in Player 2',page('queue',{source:k,group:g.id}));}};
 runInNewContext(source,ctx);return {root,location,order};
}
test('each group view filters in place and retains original Play All membership and order',()=>{
 for(const kind of ['collections','channels','playlists']){
  const f=render(kind),nodes=walk(f.root);
  const matches=nodes.filter(x=>x.href?.includes('details'));
  assert.deepEqual(matches.map(x=>x.textContent),['Sunrise','Moonlight'],kind);
  assert.deepEqual(f.order,group.items);
  const q=new URL(matches[0].href,base).searchParams;assert.equal(q.get('from'),kind);assert.equal(q.get('group'),group.id);assert.equal(q.get('inside'),'family');
  const queue=new URL(nodes.find(x=>x.textContent==='Open in Player 2').href,base).searchParams;
  assert.equal(queue.get('source'),kind);assert.equal(queue.get('group'),group.id);assert(!queue.has('inside'));assert(!queue.has('list'));
  assert(nodes.some(x=>x.textContent==='2 of 3 available titles'&&x.attrs.role==='status'));
 }
});
test('no matches does not turn off the full queue; clear restores order and focus',()=>{
 const f=render('playlists','zzz');let nodes=walk(f.root);
 assert(nodes.some(x=>x.textContent==='No titles match this filter.'));assert(nodes.some(x=>x.textContent==='Open in Player 2'));
 nodes.find(x=>x.textContent==='Clear title filter').click();nodes=walk(f.root);
 assert.deepEqual(nodes.filter(x=>x.href?.includes('details')).map(x=>x.textContent),['Sunrise','Moonlight','Riverside']);
 assert(nodes.some(x=>x.focused));assert.equal(new URLSearchParams(f.location.search).has('inside'),false);
});
test('switching groups does not carry an earlier group’s title filter',()=>{
 const f=render('channels','family');
 walk(f.root).find(x=>x.textContent==='Day watch'&&x.tag==='button').click();const params=new URLSearchParams(f.location.search);
 assert.equal(params.get('id'),other.id);assert.equal(params.has('inside'),false);
});
test('only the three group views and Details change, queue integrity remains exact',async()=>{
 const req=(name,owner=true)=>new Request(base+name,{headers:owner?{'oai-authenticated-user-id':'fictional'}:{}});
 const changed=['collections','channels','playlists','details'].map(x=>'stream-bandit-'+x+'-v11.0.001-build-018-test.html');
 for(const [i,n] of changed.entries()){
  assert.equal((await after.fetch(req(n,false))).status,401);
  const r=await after.fetch(req(n+'?inside=Family'));assert.equal(r.status,200);const html=await r.text();assert(html.includes(i===3?groupDetailsScript:groupBrowseScript));
  for(const [,js] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))assert(r.headers.get('content-security-policy').includes("'sha256-"+createHash('sha256').update(js).digest('base64')+"'"));
 }
 let count=0;for(const n of Object.keys(assets).filter(n=>n.endsWith('.html')&&!changed.includes(n))){
  const a=await before.fetch(req(n)),b=await after.fetch(req(n));assert.equal(a.status,b.status,n);assert.equal(a.headers.get('content-security-policy'),b.headers.get('content-security-policy'),n);assert.equal(await a.text(),await b.text(),n);count++;
 }
 console.log(count+' other connected pages unchanged');
});
```
