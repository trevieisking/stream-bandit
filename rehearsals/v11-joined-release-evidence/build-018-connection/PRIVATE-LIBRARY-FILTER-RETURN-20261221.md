# V11 preserves Library filters on return

Private snapshot 65, one-account audience verified, source `02dd1f8581fed6e5e18b32d456e804740ef26925`, deployment `appgdep_6b29a48d3cac819185d989f2ec7eb3a3`; rollback snapshot 64 `699a9d62f581bcb015592a5e7e69c77682a6d68c`.

The Library already put search, genre and A–Z in the current URL, but dropped them in Details and single Play links. Filtered published and private cards now carry only those bounded values; Details passes them on and Back returns to the filtered Library. The genre selection remains available even when its titles are not in the first catalogue batch. This does not restore scroll position or loaded batch count. Queue sources, Watch returns, authorization, saved data and private playback sources are unchanged. No backend, real account or public change.

Four fixture groups passed, including rendered cards with a search containing punctuation, private and published source parity, bounded internal return, unchanged queue filters, and protected-route/CSP integrity. 19 other connected HTML pages unchanged. Signed-in browser click-through is not yet independently verified.

Reproduce from snapshot 64 with baseline/dist and a separate candidate; run build.mjs then CANDIDATE=/path/to/dist/server node --test library.test.mjs.

### build.mjs
```js
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {Script} from 'node:vm';
const dir=resolve(process.argv[2]),file=n=>dir+'/'+n;
const {accountScript}=await import(pathToFileURL(file('account-script.mjs')));
const {returnDetails,returnPlayer}=await import(pathToFileURL(file('watch-return.mjs')));
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
function swap(s,a,b){if(s.split(a).length!==2)throw Error(a);return s.replace(a,()=>b);}
function emit(name,values){fs.writeFileSync(file(name),Object.entries(values).map(([k,v])=>`export const ${k}=${JSON.stringify(v)};\n`).join(''));}
const normalize=`const libraryFilterParams=params=>{
 const one=(key,max)=>params.getAll(key).length===1?(params.get(key)||'').slice(0,max):'';
 const q=one('q',120),genre=one('genre',120),sort=one('sort',5);
 return {...(q?{q}:{}),...(genre?{genre}:{}),...(sort==='az'?{sort}: {})};
};
const libraryOrigin=params=>params.getAll('libraryFrom').length===1&&params.get('libraryFrom')==='1'&&
 (!params.has('source')||(params.getAll('source').length===1&&params.get('source')==='owner-upload'))?
 libraryFilterParams(params):null;
`;
const add=`const libraryContext=filters=>Object.keys(filters).length?{libraryFrom:'1',...filters}:{};
 const addLibraryContext=(href,filters)=>Object.keys(filters).length?href+'&'+new URLSearchParams(libraryContext(filters)):href;
 `;
let a=accountScript;
a=swap(a,"const titleLink=(label",normalize+add+"const titleLink=(label");
a=swap(a,"function makePrivateCard(m,chips=null,from='library'){","function makePrivateCard(m,chips=null,from='library',filterState={}){");
a=swap(a,"const player=url('player',{id:m.id,source:'owner-upload',play:'1'}),details=url('details',{id:m.id,source:'owner-upload',from});","const context=libraryContext(filterState),player=url('player',{id:m.id,source:'owner-upload',play:'1',...context}),details=url('details',{id:m.id,source:'owner-upload',from,...context});");
a=swap(a,"[...new Set([...items,...privateItems].flatMap(m=>m.genres))]","[...new Set([...items,...privateItems].flatMap(m=>m.genres).concat(prev?[prev]:[]))]");
a=swap(a,"const prev=genre.value||filtersFromUrl().get('genre')||'';","const prev=genre.value||libraryFilterParams(filtersFromUrl()).genre||'';");
a=swap(a,"query.type='search';query.placeholder","query.type='search';query.maxLength=120;query.placeholder");
a=swap(a,"query.value=field.value;render();","query.value=field.value.slice(0,120);render();");
a=swap(a,"const filterState={...(query.value?{q:query.value.slice(0,120)}:{}),...(genre.value?{genre:genre.value}:{}),...(sort.value==='az'?{sort:'az'}:{})};","const filterState=libraryFilterParams(new URLSearchParams({q:query.value,genre:genre.value,sort:sort.value}));");
a=swap(a,"if(sort.value!=='az')for(const m of owned)results.append(makePrivateCard(m,privateChips,'library'));","if(sort.value!=='az')for(const m of owned)results.append(makePrivateCard(m,privateChips,'library',filterState));");
a=swap(a,"if(owned.includes(m)){results.append(makePrivateCard(m,privateChips,'library'));continue;}","if(owned.includes(m)){results.append(makePrivateCard(m,privateChips,'library',filterState));continue;}");
a=swap(a,"const title=titleLink(m.title,m.id);title.title","const title=titleLink(m.title,m.id);title.href=addLibraryContext(title.href,filterState);title.title");
a=swap(a,"const detail=titleLink('Details',m.id,'button');","const detail=titleLink('Details',m.id,'button');detail.href=addLibraryContext(detail.href,filterState);");
a=swap(a,"play.href=playerLink(m.id);play.title='Check secure playback access';","play.href=addLibraryContext(playerLink(m.id),filterState);play.title='Check secure playback access';");
let d=returnDetails;
d=swap(d,"const watchModes=",normalize+"const watchModes=");
d=swap(d,"const playerLink=(id,mode)=>","const playerLink=(id,mode,filters=null)=>");
d=swap(d,"...(mode?{watchFrom:mode}:{})}),'button primary');","...(mode?{watchFrom:mode}:filters?{libraryFrom:'1',...filters}:{})}),'button primary');");
d=swap(d,"mode=params.get('from')==='watch'?watchFrom(params):null,back=mode?","mode=params.get('from')==='watch'?watchFrom(params):null,filters=libraryOrigin(params),back=mode?");
d=swap(d,"source:'owner-upload',play:'1',...(mode?{watchFrom:mode}:{})}","source:'owner-upload',play:'1',...(mode?{watchFrom:mode}:filters?{libraryFrom:'1',...filters}:{})}");
d=swap(d,"page(back,watchArgs(mode))","page(back,mode?watchArgs(mode):back==='library'?filters??{}:{})");
d=swap(d,"mode=from==='watch'?watchFrom(new URLSearchParams(location.search)):null;","mode=from==='watch'?watchFrom(new URLSearchParams(location.search)):null,filters=libraryOrigin(new URLSearchParams(location.search));");
d=swap(d,"playerLink(m.id,mode)","playerLink(m.id,mode,filters)");
d=swap(d,"back==='genres'&&genre?{genre}:{}),'button'),intro('Watch / Details'","back==='genres'&&genre?{genre}:back==='library'?filters??{}:{}),'button'),intro('Watch / Details'");
let p=returnPlayer;
p=swap(p,"const watchReturn=",normalize+"const watchReturn=");
p=swap(p,"const params=new URLSearchParams(location.search),back=view==='player'?watchReturn(params):null;","const params=new URLSearchParams(location.search),back=view==='player'?singleReturn(params):null;");
p=swap(p,"function backLibrary(){",`const singleReturn=params=>{
 const watch=watchReturn(params);if(watch)return watch;
 const filters=libraryOrigin(params);return filters?{url:href('library',filters),label:'Library'}:null;
};
function backLibrary(){`);
p=swap(p,"const watchBack=watchReturn(params);","const watchBack=singleReturn(params);");
for(const body of [a,d,p])new Script(body);
emit('library-return.mjs',{libraryAccount:a,libraryAccountHash:hash(a),libraryDetails:d,libraryDetailsHash:hash(d),libraryPlayer:p,libraryPlayerHash:hash(p)});
let c=fs.readFileSync(file('connected018.mjs'),'utf8');
c=swap(c,"import {returnWatch,returnWatchHash,returnDetails,returnDetailsHash,returnPlayer,returnPlayerHash} from './watch-return.mjs';","import {returnWatch,returnWatchHash} from './watch-return.mjs';\nimport {libraryAccount,libraryAccountHash,libraryDetails,libraryDetailsHash,libraryPlayer,libraryPlayerHash} from './library-return.mjs';");
c=swap(c," const html=withAlignedCards(assets[library])"," accountScript=libraryAccount;accountHash=libraryAccountHash;\n const html=withAlignedCards(assets[library])");
c=swap(c,"browseScope==='details'?returnDetails:","browseScope==='details'?libraryDetails:");
c=swap(c,"browseScope==='details'?returnDetailsHash:","browseScope==='details'?libraryDetailsHash:");
c=swap(c,"+returnPlayer+'</script>')","+libraryPlayer+'</script>')");
c=swap(c,"replace(blueHashBefore,returnPlayerHash)","replace(blueHashBefore,libraryPlayerHash)");
fs.writeFileSync(file('connected018.mjs'),c);
```

### library.test.mjs
```js
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {runInNewContext,Script} from 'node:vm';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const dir=resolve(process.env.CANDIDATE),imp=(root,name)=>import(pathToFileURL(root+'/'+name));
const {libraryAccount,libraryDetails,libraryPlayer}=await imp(dir,'library-return.mjs');
for(const s of [libraryAccount,libraryDetails,libraryPlayer])new Script(s);
const {default:before}=await imp(resolve('baseline/dist/server'),'index.js'),{default:after}=await imp(dir,'index.js');
const {default:assets}=await imp(dir,'preview018-assets.mjs');
const base='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/';
const idA='11111111-1111-1111-1111-111111111111',idB='22222222-2222-2222-2222-222222222222',idC='33333333-3333-3333-3333-333333333333';
const title=(id,title,genre='Family')=>({id,title,description:'Orbit & Friends',year:'2026',genres:[genre],rating:'',runtime:'7 min',duration:420,saved:{likes:false,favourites:false,watchlist:false}});
const make=(tag,textContent='',className='')=>({tag,textContent,className,children:[],style:{},append(...x){this.children.push(...x)},replaceChildren(...x){this.children=x},setAttribute(){},removeAttribute(){},addEventListener(){}});
const walk=n=>[n,...n.children.flatMap(walk)];
const slice=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
function render(value='Orbit & Friends',g='Family',sortValue='az'){
 const results=make('section'),loc={href:base+'stream-bandit-library-v11.0.001-build-018-test.html'},allShown=make('a'),history={replaceState(_a,_b,url){loc.href=String(url);}};
 const items=[title(idA,'Zelda'),title(idB,'Alpha'),title('other','Wrong genre','Horror')],privateItems=[title(idC,'Bamboo')];
 const source=slice(libraryAccount,"const libraryFilterParams=","const titleLink=")+slice(libraryAccount,"function makePrivateCard(","const uploadPanel=")+slice(libraryAccount,"function render(){","async function readPage(")+'\nrender();';
 const obj={URL,URLSearchParams,query:{value},genre:{value:g},sort:{value:sortValue},location:loc,history,items,privateItems,results,allShown,shown:{},next:null,more:{},make,
 movieLabels:m=>m.genres,privateChips:()=>make('div'),poster:()=>make('div'),cardMetadata:()=>make('p'),titleLink:(txt,id,cls)=>Object.assign(make('a',txt,cls),{href:'stream-bandit-details-v11.0.001-build-018-test.html?id='+id}),playerLink:id=>'stream-bandit-player-v11.0.001-build-018-test.html?id='+id+'&play=1',saveKinds:[]};
 runInNewContext(source,obj);return {nodes:walk(results),loc,allShown};
}
test('active search, genre and sort travel with published and private Details and Play only',()=>{
 const x=render();
 const links=x.nodes.filter(n=>['Details','Play'].includes(n.textContent));
 assert.equal(links.length,6);
 for(const a of links){
  const q=new URL(a.href,base).searchParams;
  assert.equal(q.get('q'),'Orbit & Friends');assert.equal(q.get('genre'),'Family');assert.equal(q.get('sort'),'az');assert.equal(q.get('libraryFrom'),'1');
  assert.equal(q.get('source'),q.get('id')===idC?'owner-upload':null);
 }
 assert.deepEqual(x.nodes.filter(n=>n.tag==='h3').map(n=>n.children[0].textContent),['Alpha','Bamboo','Zelda']);
 const queue=new URL(x.allShown.href,base).searchParams;assert.equal(queue.get('source'),'library');assert.equal(queue.get('list'),idB+','+idA);assert.equal(queue.get('libraryFrom'),null);
 const clear=render('','','new');assert(!clear.nodes.some(n=>n.href?.includes('libraryFrom')));
});
test('Back only rebuilds bounded internal Library filters, never provider or queue data',()=>{
 const helper=slice(libraryPlayer,'const libraryFilterParams=','function backLibrary(){');
 const f=runInNewContext(helper+'singleReturn',{URLSearchParams,href:(name,v)=>name+(Object.keys(v).length?'?'+new URLSearchParams(v):'')});
 const back=q=>f(new URLSearchParams(q));
 assert.equal(back('source=owner-upload&libraryFrom=1&q=Orbit+%26+Friends&sort=az&genre=Family&list=bad').url,'library?q=Orbit+%26+Friends&genre=Family&sort=az');
 assert.equal(back('id=1'),null);assert.equal(back('libraryFrom=1&libraryFrom=1&q=x'),null);
 assert.equal(back('source=library&libraryFrom=1&q=x'),null);assert.equal(back('source=playlists&libraryFrom=1&q=x'),null);
 assert.equal(back('watchFrom=continue').url,'watch?view=continue');
 assert.equal(back('libraryFrom=1&q=a&q=b&sort=invalid').url,'library');
 assert.equal(new URL(back('libraryFrom=1&q='+'x'.repeat(400)).url,base).searchParams.get('q').length,120);
});
test('the selected title and private source survive from Details into its player link',()=>{
 const shared=slice(libraryDetails,'const libraryFilterParams=','const queueLink=');
 const f=runInNewContext(shared+';({libraryOrigin,playerLink})',{URLSearchParams,link:(label,to)=>({label,to}),page:(id,params)=>id+'?'+new URLSearchParams(params)});
 const filter=f.libraryOrigin(new URLSearchParams('libraryFrom=1&q=Orbit&genre=Family&sort=az'));
 const params=new URLSearchParams(f.playerLink(idA,null,filter).to.split('?')[1]);
 assert.equal(params.get('id'),idA);assert.equal(params.get('libraryFrom'),'1');assert.equal(params.get('genre'),'Family');
 assert(libraryDetails.includes("source:'owner-upload',play:'1',...(mode?{watchFrom:mode}:filters?{libraryFrom:'1',...filters}:{})"));
});
test('only Library, Details and Player change; locked guest routes and exact script hashes pass',async()=>{
 const req=(name,owner=true)=>new Request(base+name,{headers:owner?{'oai-authenticated-user-id':'fictional'}:{}});
 const changed=['library','details','player'].map(x=>'stream-bandit-'+x+'-v11.0.001-build-018-test.html');
 for(const [i,n] of changed.entries()){
  assert.equal((await after.fetch(req(n,false))).status,401);
  const r=await after.fetch(req(n+'?libraryFrom=1&q=Example'));assert.equal(r.status,200);const html=await r.text();assert(html.includes([libraryAccount,libraryDetails,libraryPlayer][i]));
  for(const [,js] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))assert(r.headers.get('content-security-policy').includes("'sha256-"+createHash('sha256').update(js).digest('base64')+"'"));
 }
 let count=0;for(const n of Object.keys(assets).filter(n=>n.endsWith('.html')&&!changed.includes(n))){
  const a=await before.fetch(req(n)),b=await after.fetch(req(n));assert.equal(a.status,b.status,n);assert.equal(a.headers.get('content-security-policy'),b.headers.get('content-security-policy'),n);assert.equal(await a.text(),await b.text(),n);count++;
 }
 console.log(count+' other connected pages unchanged');
});
```
