# V11 Global Search continuity for title results

Private snapshot 66, one-account audience verified, source `9fe3a6fdb5e927d31f8f80464921c7a2a0344be3`, deployment `appgdep_6b29a5c6924c819180319e90a4205d35`, rollback snapshot 65 `02dd1f8581fed6e5e18b32d456e804740ef26925`.

Global Search already saved its own query, result type, tag and order, but title cards were not carrying those choices into their Details and Play links. The visible sort could also disagree with the sort in the URL after re-entry. This upgrade keeps all four valid choices through Details and single Player for title results, initializes the visible sort from the same settings and adds Clear search and a result-count announcement. Only fixed internal destinations are allowed and queue, private uploads and Library return behavior stay independent. Non-title result navigation is unchanged. No catalogue, account, playback/provider or public changes.

Five automated fixture groups passed, including title row order, restored controls, Details to Player, guardrail query cases, guest denial and exact script integrity. 19 other connected pages byte-identical. Signed-in owner browser click still to verify.

Reproduce from snapshot 65 with baseline/dist and a candidate; run build.mjs then CANDIDATE=/path/to/dist/server node --test search.test.mjs.

### build.mjs
```js
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {Script} from 'node:vm';
const dir=resolve(process.argv[2]),file=n=>dir+'/'+n;
const {browseScript}=await import(pathToFileURL(file('account-script.mjs')));
const {libraryDetails,libraryPlayer}=await import(pathToFileURL(file('library-return.mjs')));
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
function swap(s,a,b){if(s.split(a).length!==2)throw Error(a);return s.replace(a,()=>b);}
function emit(name,values){fs.writeFileSync(file(name),Object.entries(values).map(([k,v])=>`export const ${k}=${JSON.stringify(v)};\n`).join(''));}
const helper=`const searchState=params=>{
 const one=(key,max)=>params.getAll(key).length===1?(params.get(key)||'').trim().slice(0,max):'';
 const q=one('q',120),tag=one('tag',100),kind=one('type',16),sort=one('order',12);
 const type=['all','movie','genre','channel','playlist','collection'].includes(kind)?kind:tag?'movie':'all';
 const order=['best','title','type','newest'].includes(sort)?sort:'best';
 return {q,type,order,...(tag?{tag}:{})};
 };
 `;
let a=browseScript;
a=swap(a," function globalSearch(data){",helper+"function globalSearch(data){");
a=swap(a,"const params=new URLSearchParams(location.search);let term=params.get('q')||'',kind=params.get('type')||'all',order=params.get('order')||'best',activeTag=params.get('tag')?.trim().slice(0,100)||'';","const initial=searchState(new URLSearchParams(location.search));let {q:term,type:kind,order,tag:activeTag=''}=initial;");
a=swap(a,"form.append(label,go);","const reset=button('Clear search',()=>{term='';kind='all';order='best';activeTag='';field.value='';sort.querySelector('select').value='best';paint();field.focus();});form.append(label,go,reset);");
a=swap(a,"e.preventDefault();term=field.value;paint()","e.preventDefault();term=field.value.slice(0,120);paint()");
a=swap(a,"=>{term=field.value;paint()});","=>{term=field.value.slice(0,120);paint()});");
a=swap(a,"  const tagFilter=make('div','','actions');","  sort.querySelector('select').value=order;count.setAttribute('role','status');\n  const tagFilter=make('div','','actions');");
a=swap(a,"function card(m,s,readOnly=false,progressLines=[],resume=null){","function card(m,s,readOnly=false,progressLines=[],resume=null,route=null){");
a=swap(a,"title=link(m.title,detailHref(m),'');title.title=m.title;","details=route?page('details',{id:m.id,from:'search',...route}):detailHref(m),title=link(m.title,details,'');title.title=m.title;");
a=swap(a,"const playback=playerLink(m.id);","const playback=route?link('Play',page('player',{id:m.id,play:'1',searchFrom:'1',...route}),'button primary'):playerLink(m.id);");
a=swap(a,"controls.append(row(link('Details',detailHref(m)),playback));","controls.append(row(link('Details',details),playback));");
a=swap(a,"   for(const x of rows){if(x.m)results.append(card(x.m));","   const route=searchState(new URLSearchParams({q:term,type:kind,order,...(activeTag?{tag:activeTag}:{})}));\n   for(const x of rows){if(x.m)results.append(card(x.m,undefined,false,[],null,route));");
let d=libraryDetails;
d=swap(d,"const libraryFilterParams=",helper+"const libraryFilterParams=");
d=swap(d,"const playerLink=(id,mode,filters=null)=>","const playerLink=(id,mode,filters=null,search=null)=>");
d=swap(d,"...(mode?{watchFrom:mode}:filters?{libraryFrom:'1',...filters}:{})}),'button primary');","...(mode?{watchFrom:mode}:search?{searchFrom:'1',...search}:filters?{libraryFrom:'1',...filters}:{})}),'button primary');");
d=swap(d,"filters=libraryOrigin(new URLSearchParams(location.search));","filters=libraryOrigin(new URLSearchParams(location.search)),search=from==='search'?searchState(new URLSearchParams(location.search)):null;");
d=swap(d,"playerLink(m.id,mode,filters)","playerLink(m.id,mode,filters,search)");
d=swap(d,"(mode?watchModes[mode]:back),page(back,mode?watchArgs(mode):back==='search'?{...(q?{q}:{}),...(tag?{tag,type:'movie'}:{})}:", "(mode?watchModes[mode]:search?'Search':back),page(back,mode?watchArgs(mode):search?search:");
let p=libraryPlayer;
p=swap(p,"const libraryFilterParams=",helper+"const libraryFilterParams=");
p=swap(p," const watch=watchReturn(params);if(watch)return watch;"," const watch=watchReturn(params);if(watch)return watch;\n if(!params.has('source')&&params.getAll('searchFrom').length===1&&params.get('searchFrom')==='1')return {url:href('search',searchState(params)),label:'Search'};");
for(const body of [a,d,p])new Script(body);
emit('global-search-return.mjs',{searchBrowse:a,searchBrowseHash:hash(a),searchDetails:d,searchDetailsHash:hash(d),searchPlayer:p,searchPlayerHash:hash(p)});
let c=fs.readFileSync(file('connected018.mjs'),'utf8');
c=swap(c,"import {libraryAccount,libraryAccountHash,libraryDetails,libraryDetailsHash,libraryPlayer,libraryPlayerHash} from './library-return.mjs';","import {libraryAccount,libraryAccountHash} from './library-return.mjs';\nimport {searchBrowse,searchBrowseHash,searchDetails,searchDetailsHash,searchPlayer,searchPlayerHash} from './global-search-return.mjs';");
c=swap(c,"browseScope==='details'?libraryDetails:","browseScope==='details'?searchDetails:browseScope==='search'?searchBrowse:");
c=swap(c,"browseScope==='details'?libraryDetailsHash:","browseScope==='details'?searchDetailsHash:browseScope==='search'?searchBrowseHash:");
c=swap(c,"+libraryPlayer+'</script>')","+searchPlayer+'</script>')");
c=swap(c,"replace(blueHashBefore,libraryPlayerHash)","replace(blueHashBefore,searchPlayerHash)");
fs.writeFileSync(file('connected018.mjs'),c);
```

### search.test.mjs
```js
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {runInNewContext,Script} from 'node:vm';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const dir=resolve(process.env.CANDIDATE),imp=(root,name)=>import(pathToFileURL(root+'/'+name));
const {searchBrowse,searchDetails,searchPlayer}=await imp(dir,'global-search-return.mjs');
for(const s of [searchBrowse,searchDetails,searchPlayer])new Script(s);
const {default:before}=await imp(resolve('baseline/dist/server'),'index.js'),{default:after}=await imp(dir,'index.js');
const {default:assets}=await imp(dir,'preview018-assets.mjs');
const base='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/';
const idA='11111111-1111-1111-1111-111111111111',idB='22222222-2222-2222-2222-222222222222';
const make=(tag,textContent='',className='')=>({tag,textContent,className,children:[],style:{},attrs:{},handlers:{},append(...x){this.children.push(...x)},replaceChildren(...x){this.children=x},setAttribute(k,v){this.attrs[k]=v;},removeAttribute(){},addEventListener(n,fn){this.handlers[n]=fn;},querySelector(t){return walk(this).find(n=>n.tag===t);},focus(){this.focused=true;}});
const walk=n=>[n,...n.children.flatMap(walk)];
const slice=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const page=(name,p={})=>'stream-bandit-'+name+'-v11.0.001-build-018-test.html?'+new URLSearchParams(p);
const link=(txt,href,cls)=>Object.assign(make('a',txt,cls),{href});
const panel=(...n)=>{const x=make('section');x.append(...n);return x;};
function render(search){
 const root=make('main'),selectControl=make('select'),loc={search,href:base+'search.html'+search};const history={replaceState(_a,_b,url){loc.href=String(url);}};
 const byId=id=>({id,title:id===idA?'Zeta & Co':'Alpha & Co',description:'Orbit & friends',genres:['Family'],year:id===idA?'2026':'2024'});
 const data={movies:[byId(idA),byId(idB)],genres:[],channels:[],playlists:[],collections:[]};
 const source=slice(searchBrowse,'const searchState=','function connectedQueue(')+slice(searchBrowse,'function card(m,','function cards(list')+'\nglobalSearch(data);';
 const obj={data,root,location:loc,history,make,link,page,panel,URLSearchParams,select:(_label,_options,fn)=>{selectControl.onchange=fn;return panel(selectControl);},
 movieLabels:m=>m.genres,norm:s=>String(s??'').trim().toLowerCase(),intro:(_x,t)=>make('h2',t),button:(t,fn)=>Object.assign(make('button',t),{click:fn}),
 detailHref:m=>page('details',{id:m.id}),playerLink:id=>link('Play',page('player',{id})),cardMetadata:()=>make('p'),art:()=>make('div'),row:panel,stateChips:()=>make('div'),readSession:()=>null};
 runInNewContext(source,obj);return {root,loc,selectControl};
}
test('result sorting and controls agree; title, Details and Play carry complete valid search state',()=>{
 const x=render('?q=Orbit+%26+friends&type=movie&tag=Family&order=newest');
 const nodes=walk(x.root);
 assert.equal(x.selectControl.value,'newest');assert.deepEqual(nodes.filter(n=>n.tag==='h3'&&n.children.length).map(n=>n.children[0].textContent),['Zeta & Co','Alpha & Co']);
 assert(nodes.find(n=>n.textContent==='2 results'&&n.attrs.role==='status'));
 for(const a of nodes.filter(n=>n.tag==='a')){
  const p=new URL(a.href,base).searchParams;
  assert(p.get('id')===idA||p.get('id')===idB);assert.equal(p.get('q'),'Orbit & friends');assert.equal(p.get('tag'),'Family');assert.equal(p.get('order'),'newest');assert.equal(p.get('type'),'movie');
  assert.equal(a.textContent==='Play'?p.get('searchFrom'):p.get('from'),a.textContent==='Play'?'1':'search');
 }
});
test('Clear search resets all four choices; invalid sort falls back visibly',()=>{
 const x=render('?q=Orbit&type=unknown&tag=Family&order=invalid');assert.equal(x.selectControl.value,'best');
 walk(x.root).find(n=>n.textContent==='Clear search').click();
 const params=new URL(x.loc.href,base).searchParams;
 assert.equal(params.get('type'),'all');assert.equal(params.get('q'),'');assert.equal(params.get('order'),'best');assert.equal(params.has('tag'),false);
 assert(walk(x.root).find(n=>n.tag==='input').focused);
});
test('the Details-to-Player path carries the same normalized values',()=>{
 const s=slice(searchDetails,'const searchState=','const queueLink=');
 const f=runInNewContext(s+';({searchState,playerLink})',{URLSearchParams,page,link});
 const filters=f.searchState(new URLSearchParams('q=Orbit+%26+friends&tag=Family&type=movie&order=title&redirect=https://foreign.test'));
 const p=new URL(f.playerLink(idB,null,null,filters).href,base).searchParams;
 assert.equal(p.get('searchFrom'),'1');assert.equal(p.get('order'),'title');assert.equal(p.get('tag'),'Family');assert.equal(p.get('id'),idB);assert(!p.has('redirect'));
});
test('player Back is internal and does not accept search override on queue or private uploads',()=>{
 const helper=slice(searchPlayer,'const searchState=','function backLibrary(){');
 const f=runInNewContext(helper+'singleReturn',{URLSearchParams,href:page});
 const back=q=>f(new URLSearchParams(q));
 assert.equal(back('searchFrom=1&q=Orbit&type=movie&order=title').label,'Search');
 assert.equal(new URL(back('searchFrom=1&q=Orbit&type=movie&order=title').url,base).searchParams.get('order'),'title');
 assert.equal(back('searchFrom=1&source=playlists&q=x'),null);assert.equal(back('searchFrom=1&source=owner-upload&q=x'),null);
 assert.equal(back('searchFrom=1&searchFrom=1&q=x'),null);assert.equal(back('watchFrom=continue').label,'Continue Watching');
 assert.equal(back('libraryFrom=1&genre=Family').label,'Library');
});
test('only Search, Details and Player change; locked guest routes and script CSP pass',async()=>{
 const req=(name,owner=true)=>new Request(base+name,{headers:owner?{'oai-authenticated-user-id':'fictional'}:{}});
 const changed=['search','details','player'].map(x=>'stream-bandit-'+x+'-v11.0.001-build-018-test.html');
 for(const [i,n] of changed.entries()){
  assert.equal((await after.fetch(req(n,false))).status,401);
  const r=await after.fetch(req(n+'?q=Example'));assert.equal(r.status,200);const html=await r.text();assert(html.includes([searchBrowse,searchDetails,searchPlayer][i]));
  for(const [,js] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))assert(r.headers.get('content-security-policy').includes("'sha256-"+createHash('sha256').update(js).digest('base64')+"'"));
 }
 let count=0;for(const n of Object.keys(assets).filter(n=>n.endsWith('.html')&&!changed.includes(n))){
  const a=await before.fetch(req(n)),b=await after.fetch(req(n));assert.equal(a.status,b.status,n);assert.equal(a.headers.get('content-security-policy'),b.headers.get('content-security-policy'),n);assert.equal(await a.text(),await b.text(),n);count++;
 }
 console.log(count+' other connected pages unchanged');
});
```
