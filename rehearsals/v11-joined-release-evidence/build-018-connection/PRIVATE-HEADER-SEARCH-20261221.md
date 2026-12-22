# V11 header quick-search parity

Verified owner-only private snapshot 67, source `2e1857aa2e5dd1d072ac930e0e39e2db16434262`, deployment `appgdep_6b29a70725708191b79b14f845162dc4`; rollback private snapshot 66 `9fe3a6fdb5e927d31f8f80464921c7a2a0344be3`.

Trev accepted V11 Global Search and asked specifically to compare V7's header by typing a title. Read-only browser check on V7 home V7.13.108 (21 December): typing “Deep Water” opened an anchored panel without navigation, showing the existing cover, title and year with a direct Details link, a Close button and help that Enter/Search opens the full results. The checked V11 connected scripts were removing the fictional dropdown and providing only submit.

The private V11 header now shows up to six authenticated published-title matches while typing, with existing cover art and genre, year, rating or runtime when supplied. Clicking opens exact Details, arrows and Enter can pick a match, Escape closes, and ordinary Enter or Search still opens the unchanged full Global Search. Reuses existing authenticated browse read; no raw media URLs, external covers, private uploads, Social or provider writes. Browser cache is short lived and cleared on close, leave or expired session; unauthorised responses do not reveal results. Short and signed-out queries make no reads. The header is enabled on connected viewer pages and connected Studio when it has a header; standalone sample modes and Global Search remain as-is.

Four fixture groups passed (rich row metadata and restricted covers, keyboard/full-search distinction, guest and stale requests, protected HTML/CSP and baseline comparisons). V7 browser observed; V11 real owner results remain to verify in browser. No V7, account, database or public release change.

Reproduce from snapshot 66. Keep baseline/dist and generate the candidate with build.mjs; run CANDIDATE=/path/to/dist/server node --test header.test.mjs.

### header.js
```js
(()=>{
 'use strict';
 const config=document.getElementById('v11-header-search-config');if(!config)return;
 const project=config.dataset.authProject,key=config.dataset.authKey;
 const sessionKey='sb-v11-build018-tab-session-v1',uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
 const make=(tag,text='',cls='')=>{const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n;};
 const file=(view,data)=>'stream-bandit-'+view+'-v11.0.001-build-018-test.html?'+new URLSearchParams(data);
 const clean=(v,max)=>typeof v==='string'?v.trim().slice(0,max):'';
 const norm=v=>v.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
 const searchText=term=>norm(term).split(/\s+/).filter(Boolean);
 function session(){
  try{const s=JSON.parse(sessionStorage.getItem(sessionKey)||'null');return s&&typeof s.token==='string'&&s.token.length<=8185&&/^[\w-]+\.[\w-]+\.[\w-]+$/.test(s.token)&&Number.isFinite(s.until)&&s.until>Date.now()&&s.until<=Date.now()+2147483647?s:null;}catch{return null;}
 }
 function same(s){const now=session();return !document.hidden&&now?.token===s?.token&&now?.until===s?.until;}
 function cleanItem(m){
  if(!uuid.test(m?.id??'')||!clean(m.title,240))return null;
  const artworkPrefix=project+'/storage/v1/object/public/stream-bandit-images/';
  return {id:m.id,title:clean(m.title,240),description:clean(m.description,1500),year:clean(m.year,24),rating:clean(m.rating,32),runtime:clean(m.runtime,64),
   genres:Array.isArray(m.genres)?m.genres.slice(0,8).map(g=>clean(g,60)).filter(Boolean):[],
   artwork:typeof m.artwork==='string'&&m.artwork.length<=1800&&m.artwork.startsWith(artworkPrefix)&&!/[?#\\]/.test(m.artwork)?m.artwork:''};
 }
 function best(items,term){
  const words=searchText(term),q=norm(term);
  const score=m=>{const t=norm(m.title);return t===q?4:t.startsWith(q)?3:t.includes(q)?2:1;};
  return items.filter(m=>words.every(w=>norm([m.title,m.year,...m.genres,m.description].join(' ')).includes(w))).sort((a,b)=>score(b)-score(a)||a.title.localeCompare(b.title)).slice(0,6);
 }
 function start(){
  const old=document.querySelector('.header-search');if(!old)return;
  const form=old.cloneNode(false);old.replaceWith(form);
  form.setAttribute('aria-label','Search Stream Bandit titles');
  const input=make('input'),submit=make('button','Search','action');
  input.type='search';input.maxLength=120;input.placeholder='Search Stream Bandit';
  input.setAttribute('aria-label','Search Stream Bandit');input.setAttribute('autocomplete','off');input.setAttribute('role','combobox');
  input.setAttribute('aria-autocomplete','list');input.setAttribute('aria-controls','v11-header-search-options');input.setAttribute('aria-expanded','false');submit.type='submit';
  const panel=make('section','','quick-matches v11-live-quick'),bar=make('div','','v11-quick-bar'),heading=make('strong','Quick title matches'),closeBtn=make('button','Close','action');
  closeBtn.type='button';bar.append(heading,closeBtn);
  const status=make('p','','muted small v11-quick-status');status.setAttribute('role','status');
  const list=make('div','','quick-title-list');list.id='v11-header-search-options';list.setAttribute('role','listbox');list.setAttribute('aria-label','Matching titles');
  const full=make('a','See all in Global Search','quick-all');panel.append(bar,status,list,full);panel.hidden=true;form.append(input,submit,panel);
  let debounce=null,controller=null,cache=null,links=[],index=-1,generation=0,guard=null;
  const validTerm=()=>clean(input.value,120);
  const fullLink=()=>file('search',validTerm()?{q:validTerm()}:{});
  function close(){
   generation++;clearTimeout(debounce);clearInterval(guard);guard=null;controller?.abort();controller=null;cache=null;
   links=[];index=-1;list.replaceChildren();status.textContent='';panel.hidden=true;input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');
  }
  function open(s){
   panel.hidden=false;input.setAttribute('aria-expanded','true');full.href=fullLink();
   if(!guard)guard=setInterval(()=>{if(!same(s))close();},300);
  }
  function select(i){
   index=i;for(const [k,a] of links.entries())a.setAttribute('aria-selected',String(k===index));
   if(links[index]){input.setAttribute('aria-activedescendant',links[index].id);links[index].scrollIntoView({block:'nearest',inline:'nearest'});}
   else input.removeAttribute('aria-activedescendant');
  }
  function draw(items,term){
   list.replaceChildren();links=[];index=-1;input.removeAttribute('aria-activedescendant');
   for(const m of best(items,term)){
    const a=make('a');a.id='v11-header-hit-'+links.length;a.href=file('details',{id:m.id,from:'search',q:term});a.tabIndex=-1;a.setAttribute('role','option');a.setAttribute('aria-selected','false');
    const icon=make('span','','v11-quick-art');icon.setAttribute('aria-hidden','true');
    if(m.artwork){const img=make('img');img.alt='';img.decoding='async';img.referrerPolicy='no-referrer';img.addEventListener('error',()=>img.remove());img.src=m.artwork;icon.append(img);}
    const body=make('span','','v11-quick-copy');body.append(make('strong',m.title));
    const meta=[m.year,m.rating,m.runtime].filter(Boolean);if(meta.length)body.append(make('span',meta.join(' · '),'muted small'));
    if(m.genres.length)body.append(make('span',m.genres.slice(0,3).join(' · '),'muted small'));
    a.append(icon,body);list.append(a);links.push(a);
   }
   status.textContent=links.length?links.length+(links.length===1?' title match':' title matches')+' · Enter opens Global Search.':'No quick title matches. Try Global Search.';
  }
  function schedule(){
   const s=session(),term=validTerm();if(!s||term.length<2||document.hidden){close();return;}
   generation++;const g=generation;clearTimeout(debounce);controller?.abort();controller=null;
   open(s);if(cache?.token===s.token&&cache.until===s.until&&cache.expires>Date.now()){draw(cache.items,term);return;}
   links=[];index=-1;input.removeAttribute('aria-activedescendant');list.replaceChildren();status.textContent='Finding titles…';
   debounce=setTimeout(async()=>{
    if(g!==generation||!same(s))return;const request=new AbortController();controller=request;
    try{
     const res=await fetch(project+'/functions/v1/sb-v11-browse-read?scope=search',{method:'POST',headers:{apikey:key,authorization:'Bearer '+s.token},cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.any([request.signal,AbortSignal.timeout(9500)])});
     if(g!==generation||!same(s))return;
     if(res.status===401||res.status===403){close();return;}
     if(!res.ok)throw Error('browse');
     const data=await res.json();if(g!==generation||!same(s))return;
     if(data?.ok!==true||!Array.isArray(data.movies))throw Error('browse');
     const items=data.movies.slice(0,600).map(cleanItem).filter(Boolean);
     cache={items,token:s.token,until:s.until,expires:Date.now()+25000};draw(items,term);
    }catch{if(g===generation&&same(s))status.textContent='Quick matches unavailable. You can still open Global Search.';}
    finally{if(controller===request)controller=null;}
   },180);
  }
  input.addEventListener('input',schedule);input.addEventListener('focus',schedule);
  input.addEventListener('keydown',ev=>{
   if(ev.key==='Escape'&&!panel.hidden){ev.preventDefault();close();return;}
   if(links.length&&(ev.key==='ArrowDown'||ev.key==='ArrowUp')){ev.preventDefault();select(index<0?(ev.key==='ArrowDown'?0:links.length-1):(index+(ev.key==='ArrowDown'?1:-1)+links.length)%links.length);}
   if(ev.key==='Enter'&&links[index]&&!panel.hidden){ev.preventDefault();if(session())links[index].click();}
  });
  form.addEventListener('submit',ev=>{ev.preventDefault();location.href=fullLink();});
  closeBtn.addEventListener('click',()=>{input.focus();close();});
  document.addEventListener('pointerdown',ev=>{if(!form.contains(ev.target))close();});
  form.addEventListener('focusout',ev=>{if(!form.contains(ev.relatedTarget))close();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)close();});
  window.addEventListener('pagehide',close);window.addEventListener('storage',ev=>{if(ev.key===sessionKey)close();});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
```

### build.mjs
```js
import fs from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {Script} from 'node:vm';
const dir=resolve(process.argv[2]),file=n=>dir+'/'+n;
const js=fs.readFileSync(fileURLToPath(new URL('./header.js',import.meta.url)),'utf8').trim();new Script(js);
const hash="'sha256-"+createHash('sha256').update(js).digest('base64')+"'";
const css=`.header-search{position:relative}.v11-live-quick{left:auto;right:0;width:min(34rem,calc(100vw - 2rem));max-height:min(65dvh,28rem);z-index:12;padding:.6rem}.v11-live-quick[hidden]{display:none}.v11-quick-bar{display:flex;align-items:center;justify-content:space-between;gap:.6rem;padding:.15rem .35rem}.v11-quick-status{margin:.25rem .35rem}.v11-live-quick .quick-title-list a{grid-template-columns:3.8rem minmax(0,1fr);padding:.45rem}.v11-live-quick .quick-title-list a[aria-selected=true]{background:#e2ebff;outline:2px solid #305ed6;outline-offset:-2px}.v11-quick-art{display:block;aspect-ratio:16/10;background:linear-gradient(135deg,#233b71,#6e9ac7);border-radius:.35rem;overflow:hidden}.v11-quick-art img{width:100%;height:100%;object-fit:cover}.v11-quick-copy{display:grid;gap:.12rem;overflow-wrap:anywhere}.v11-quick-copy span{font-size:.8rem}@media(max-width:720px){.v11-live-quick{width:min(30rem,calc(100vw - 1.2rem));max-height:min(60dvh,24rem)}}`;
fs.writeFileSync(file('private-header-search.mjs'),`export const headerSearchJs=${JSON.stringify(js)};\nexport const headerSearchHash=${JSON.stringify(hash)};\nexport const headerSearchCss=${JSON.stringify(css)};\n`);
let s=fs.readFileSync(file('connected018.mjs'),'utf8');
function swap(a,b){if(s.split(a).length!==2)throw Error(a);s=s.replace(a,()=>b);}
swap("import {returnWatch", "import {headerSearchJs,headerSearchHash,headerSearchCss} from './private-header-search.mjs';\nimport {returnWatch");
swap(" const badge="," const withSearch=html=>html.replace('</style>',()=>headerSearchCss+'</style>').replace('</body></html>',()=>'<div hidden id=\"v11-header-search-config\" data-auth-project=\"'+projectUrl+'\" data-auth-key=\"'+publishableKey+'\"></div><script>'+headerSearchJs+'</script></body></html>');\n const searchCsp=csp=>csp.replace('; style-src',' '+headerSearchHash+'; style-src');\n const badge=");
swap("null:withRailHints(html),{headers:{...headers,'content-security-policy':withHintCsp(csp,html)}}","null:withRailHints(withSearch(html)),{headers:{...headers,'content-security-policy':withHintCsp(searchCsp(csp),html)}}");
swap("   return new Response(request.method==='HEAD'?null:withRailHints(styled),{headers:{...headers,'content-security-policy':withHintCsp(pageCsp,styled)}});","   const quick=browseScope!=='search';\n   return new Response(request.method==='HEAD'?null:withRailHints(quick?withSearch(styled):styled),{headers:{...headers,'content-security-policy':withHintCsp(quick?searchCsp(pageCsp):pageCsp,styled)}});");
swap("null:withRailHints(page),{headers:{...headers,'content-security-policy':withHintCsp(playerCsp,page)","null:withRailHints(withSearch(page)),{headers:{...headers,'content-security-policy':withHintCsp(searchCsp(playerCsp),page)");
swap("null:withRailHints(studio),{headers:{...headers,'content-security-policy':withHintCsp(studioCsp,studio)}}","null:withRailHints(withSearch(studio)),{headers:{...headers,'content-security-policy':withHintCsp(searchCsp(studioCsp).replace(\"img-src 'self' data: blob:\",\"img-src 'self' data: blob: \"+projectUrl),studio)}}");
fs.writeFileSync(file('connected018.mjs'),s);
```

### header.test.mjs
```js
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {runInNewContext} from 'node:vm';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const dir=resolve(process.env.CANDIDATE),imp=(root,name)=>import(pathToFileURL(root+'/'+name));
const {headerSearchJs}=await imp(dir,'private-header-search.mjs');
const {default:before}=await imp(resolve('baseline/dist/server'),'index.js'),{default:after}=await imp(dir,'index.js');
const {default:assets}=await imp(dir,'preview018-assets.mjs');
const base='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/';
const project='https://fixture.supabase.co',id='11111111-1111-1111-1111-111111111111',idB='22222222-2222-2222-2222-222222222222';
const ownArt=project+'/storage/v1/object/public/stream-bandit-images/deep.webp';
const data={ok:true,movies:[{id:idB,title:'Deep Water commentary',genres:['Drama'],artwork:'https://external.test/poster'},{id,title:'Deep Water',year:'2026',rating:'15',runtime:'1h 45m',genres:['Thriller','Drama'],artwork:ownArt},{title:'Deep Water secret',id:'bad-id'}]};
const walk=n=>[n,...n.children.flatMap(walk)];
function node(tag){return {tag,children:[],attrs:{},handlers:{},textContent:'',append(...x){this.children.push(...x)},replaceChildren(...x){this.children=x},setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k]},addEventListener(k,f){this.handlers[k]=f},contains(x){return walk(this).includes(x)},scrollIntoView(){this.scrolled=true;},focus(){this.focused=true;},click(){this.clicked=true;}};}
function fixture({signedIn=true,response,delayed=false}={}){
 let s=signedIn?{token:'one.two.three',until:Date.now()+100000}:null,form;const calls=[],timers=new Map();let sequence=0,resolveLater;
 const old={cloneNode:()=>node('form'),replaceWith:f=>form=f};
 const document={hidden:false,readyState:'complete',querySelector:()=>old,getElementById:()=>({dataset:{authProject:project,authKey:'fixture'}}),createElement:node,addEventListener(){}};
 const location={href:base};
 const fetch=async(url,opts)=>{
  calls.push([url,opts]);
  if(delayed)await new Promise(r=>resolveLater=r);
  return response?response():Response.json(data);
 };
 runInNewContext(headerSearchJs,{document,location,window:{addEventListener(){}},URLSearchParams,AbortController,AbortSignal,fetch,sessionStorage:{getItem:()=>JSON.stringify(s)},
 setTimeout:f=>{const k=++sequence;timers.set(k,f);return k;},clearTimeout:id=>timers.delete(id),setInterval:()=>0,clearInterval(){}});
 const input=form.children[0],panel=form.children[2],list=panel.children[2];
 return {input,panel,list,form,calls,location,setSession(value){s=value;},release(){resolveLater?.();},
  inputText(t){input.value=t;input.handlers.input();},
  async flush(){const f=[...timers.values()].at(-1);timers.clear();if(f)await f();},
  key(k){input.handlers.keydown({key:k,preventDefault(){}});}};
}
test('typing returns exact matches with safe posters, title, genres, year, rating and runtime',async()=>{
 const f=fixture();f.inputText('Deep Water');await f.flush();assert.equal(f.calls.length,1);
 assert(f.calls[0][0].endsWith('?scope=search'));assert.equal(f.calls[0][1].headers.authorization,'Bearer one.two.three');
 const [first,second]=f.list.children;assert(first.href.includes(id));assert(second.href.includes(idB));assert.equal(f.list.children.length,2);
 const items=walk(first);assert(items.some(x=>x.src===ownArt));assert(items.some(x=>x.textContent==='2026 · 15 · 1h 45m'));assert(items.some(x=>x.textContent==='Thriller · Drama'));
 assert(!walk(second).some(x=>x.tag==='img'));
 assert.equal(f.input.attrs['aria-expanded'],'true');
});
test('arrow keys, active Enter, Search submit, and Escape keep the expected behavior',async()=>{
 const f=fixture();f.inputText('Deep Water');await f.flush();
 f.key('ArrowDown');assert.equal(f.input.attrs['aria-activedescendant'],'v11-header-hit-0');f.key('Enter');assert.equal(f.list.children[0].clicked,true);
 f.form.handlers.submit({preventDefault(){}});assert.match(f.location.href,/search-v11.*\?q=Deep\+Water$/);
 f.key('Escape');assert.equal(f.panel.hidden,true);assert.equal(f.list.children.length,0);
});
test('short or signed-out queries never fetch, rejected access closes, and stale replies stay hidden',async()=>{
 let f=fixture({signedIn:false});f.inputText('Deep Water');await f.flush();assert.equal(f.calls.length,0);assert(f.panel.hidden);
 f=fixture();f.inputText('D');await f.flush();assert.equal(f.calls.length,0);
 f=fixture({response:()=>Response.json({ok:false},{status:403})});f.inputText('Deep Water');await f.flush();assert(f.panel.hidden);
 f=fixture({delayed:true});f.inputText('Deep Water');const pending=f.flush();f.setSession(null);f.key('Escape');f.release();await pending;assert.equal(f.list.children.length,0);
});
test('private enabled routes contain exact scripts; Global Search and sample stay unchanged',async()=>{
 const req=(n,owner=true)=>new Request(base+n,{headers:owner?{'oai-authenticated-user-id':'fictional'}:{}});
 for(const n of ['library','watch','player','studio','details','genres','media-library','queue']){
  const name='stream-bandit-'+n+'-v11.0.001-build-018-test.html';
  assert.equal((await after.fetch(req(name,false))).status,401);
  const r=await after.fetch(req(name));assert.equal(r.status,200);const body=await r.text();assert(body.includes(headerSearchJs));
  for(const [,js] of body.matchAll(/<script>([\s\S]*?)<\/script>/g))assert(r.headers.get('content-security-policy').includes("'sha256-"+createHash('sha256').update(js).digest('base64')+"'"));
 }
 for(const n of ['search','studio','media-library','site-preview']){
  const name='stream-bandit-'+n+'-v11.0.001-build-018-test.html'+(['studio','media-library'].includes(n)?'?mode=sample':'');
  const a=await before.fetch(req(name)),b=await after.fetch(req(name));assert.equal(await a.text(),await b.text(),name);
  assert.equal(a.headers.get('content-security-policy'),b.headers.get('content-security-policy'),name);
 }
});
```
