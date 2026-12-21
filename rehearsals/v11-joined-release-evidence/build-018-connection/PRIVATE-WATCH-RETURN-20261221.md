# V11 Watch return navigation

Verified private snapshot 64, one-account audience, source `699a9d62f581bcb015592a5e7e69c77682a6d68c`, deployment `appgdep_6b29a3ba243881919b4c2505bbf4e30e`; rollback snapshot 63 `1b5fd8cbd25e8ef28ee6b030f5fc478496acb456`.

Opening a title from Watch, Continue Watching or Watch History now retains the return page in Details, Play and Resume. Back returns to the same section for an authorized published title or a private upload. Select one of three named destinations only; do not take raw URLs or transfer credentials. Queue return behavior remains independent, and ordinary direct Library links work as before. Same-tab resume, signed playback access and read/write behavior are unchanged. No accounts, database or provider changes or public release.

Eight automated checks passed, including source context through actual Watch renderer, malicious-looking destination URL rejection, duplicate parameters, group queue exclusions, exact Details and Player script integrity/guest denial, and 19 unchanged HTML routes (including Studio). Signed-in click-through on revised preview not performed. Try Continue Watching → Resume or Details → Back to Continue Watching.

Reproduce from snapshot 63 with baseline/dist and a separate candidate; run build.mjs and CANDIDATE=/path/to/dist/server node --test return.test.mjs.

### build.mjs
```js
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {Script} from 'node:vm';
const dir=resolve(process.argv[2]),file=n=>dir+'/'+n;
const {privateWatchScript}=await import(pathToFileURL(file('private-watch-connected.mjs')));
const {privateParityBrowseScript}=await import(pathToFileURL(file('account-script.mjs')));
const {signedPlayerScript}=await import(pathToFileURL(file('signed-player018.mjs')));
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
function swap(s,a,b){if(s.split(a).length!==2)throw Error(a);return s.replace(a,()=>b);}
function emit(name,values){fs.writeFileSync(file(name),Object.entries(values).map(([k,v])=>`export const ${k}=${JSON.stringify(v)};\n`).join(''));}
const helpers=`const watchModes={home:'Watch',continue:'Continue Watching',history:'Watch History'};
 const watchFrom=params=>params.getAll('watchFrom').length===1&&Object.hasOwn(watchModes,params.get('watchFrom'))?params.get('watchFrom'):null;
 const watchArgs=mode=>mode&&mode!=='home'?{view:mode}:{};
 `;
let w=privateWatchScript;
function wrep(a,b){w=swap(w,a,b);}
wrep("const playerLink=id=>link('Play',page('player',{id,play:'1'}),'button primary');",helpers+"const playerLink=(id,mode)=>link('Play',page('player',{id,play:'1',...(mode?{watchFrom:mode}:{})}),'button primary');");
wrep("function card(m,s,readOnly=false,progressLines=[],resume=null){","function card(m,s,readOnly=false,progressLines=[],resume=null,origin=null){");
wrep("title=link(m.title,detailHref(m),'');title.title=m.title;","destination=origin?page('details',{id:m.id,from:'watch',watchFrom:origin}):detailHref(m),title=link(m.title,destination,'');title.title=m.title;");
wrep("const playback=playerLink(m.id);","const playback=playerLink(m.id,origin);");
wrep("controls.append(row(link('Details',detailHref(m)),playback));","controls.append(row(link('Details',destination),playback));");
wrep("function makePrivateCard(m,chips=null,from='library'){","function makePrivateCard(m,chips=null,from='library',mode=null){");
wrep("const player=url('player',{id:m.id,source:'owner-upload',play:'1'}),details=url('details',{id:m.id,source:'owner-upload',from});","const context=mode?{watchFrom:mode}:{},player=url('player',{id:m.id,source:'owner-upload',play:'1',...context}),details=url('details',{id:m.id,source:'owner-upload',from,...context});");
wrep("makePrivateCard(m,null,'watch')","makePrivateCard(m,null,'watch',mode)");
wrep("finished:false,lastWatchedAt:p.lastWatchedAt}:null));","finished:false,lastWatchedAt:p.lastWatchedAt}:null,mode));");
new Script(w);
let d=privateParityBrowseScript;
d=swap(d,"const playerLink=id=>link('Play',page('player',{id,play:'1'}),'button primary');",helpers+"const playerLink=(id,mode)=>link('Play',page('player',{id,play:'1',...(mode?{watchFrom:mode}:{})}),'button primary');");
d=swap(d,"id=params.get('id'),back=['saved','media-library'].includes(params.get('from'))?params.get('from'):'library';","id=params.get('id'),mode=params.get('from')==='watch'?watchFrom(params):null,back=mode?'watch':['saved','media-library'].includes(params.get('from'))?params.get('from'):'library';");
d=swap(d,"page('player',{id,source:'owner-upload',play:'1'})","page('player',{id,source:'owner-upload',play:'1',...(mode?{watchFrom:mode}:{})})");
d=swap(d,"link('Back to '+(back==='saved'?'Saved':back==='media-library'?'Media Library':'Library'),page(back))","link('Back to '+(mode?watchModes[mode]:back==='saved'?'Saved':back==='media-library'?'Media Library':'Library'),page(back,watchArgs(mode)))");
d=swap(d,"genre=new URLSearchParams(location.search).get('genre');\n  const text=make('div','','sidefield');","genre=new URLSearchParams(location.search).get('genre'),mode=from==='watch'?watchFrom(new URLSearchParams(location.search)):null;\n  const text=make('div','','sidefield');");
d=swap(d,"text.append(row(playerLink(m.id)),stateChips","text.append(row(playerLink(m.id,mode)),stateChips");
d=swap(d,"link('← Back to '+back,page(back,back==='search'?","link('← Back to '+(mode?watchModes[mode]:back),page(back,mode?watchArgs(mode):back==='search'?");
new Script(d);
let p=signedPlayerScript;
p=swap(p,"function backLibrary(){",`const watchReturn=(params=new URLSearchParams(location.search))=>{
 const labels={home:'Watch',continue:'Continue Watching',history:'Watch History'},mode=params.get('watchFrom');
 if(params.has('source')&&!(params.getAll('source').length===1&&params.get('source')==='owner-upload'))return null;
 if(params.getAll('watchFrom').length!==1||!Object.hasOwn(labels,mode))return null;
 return {label:labels[mode],url:href('watch',mode==='home'?{}:{view:mode})};
};
function backLibrary(){`);
p=swap(p," const params=new URLSearchParams(location.search);\n if(view==='details'"," const params=new URLSearchParams(location.search),back=view==='player'?watchReturn(params):null;\n if(back)return '<p><a href=\"'+back.url+'\">← Back to '+back.label+'</a></p>';\n if(view==='details'");
p=swap(p,"renderPilotControls(m);if(uploadMode){const a=root.querySelector('a');if(a){a.href=href('library',{});a.textContent='← Back to my private Library';}}","renderPilotControls(m);const watchBack=watchReturn(params);if(watchBack||uploadMode){const a=root.querySelector('a');if(a){a.href=watchBack?.url??href('library',{});a.textContent='← Back to '+(watchBack?.label??'my private Library');}}");
new Script(p);
emit('watch-return.mjs',{returnWatch:w,returnWatchHash:hash(w),returnDetails:d,returnDetailsHash:hash(d),returnPlayer:p,returnPlayerHash:hash(p)});
let c=fs.readFileSync(file('connected018.mjs'),'utf8');
c=swap(c,"import {privateWatchScript,privateWatchHash} from './private-watch-connected.mjs';","import {returnWatch,returnWatchHash,returnDetails,returnDetailsHash,returnPlayer,returnPlayerHash} from './watch-return.mjs';");
c=swap(c,"privateWatchScript:privateParity?privateParityBrowseScript:browseScript","returnWatch:browseScope==='details'?returnDetails:privateParity?privateParityBrowseScript:browseScript");
c=swap(c,"privateWatchHash:privateParity?privateParityBrowseHash:browseHash","returnWatchHash:browseScope==='details'?returnDetailsHash:privateParity?privateParityBrowseHash:browseHash");
c=swap(c,"import {signedPlayerScript,signedPlayerHash,sampleClipScript,sampleClipHash}","import {sampleClipScript,sampleClipHash}");
c=swap(c,"+signedPlayerScript+'</script>')","+returnPlayer+'</script>')");
c=swap(c,"replace(blueHashBefore,signedPlayerHash)","replace(blueHashBefore,returnPlayerHash)");
fs.writeFileSync(file('connected018.mjs'),c);
```

### return.test.mjs
```js
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {Script,runInNewContext} from 'node:vm';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const dir=resolve(process.env.CANDIDATE),imp=(root,name)=>import(pathToFileURL(root+'/'+name));
const {returnWatch,returnDetails,returnPlayer}=await imp(dir,'watch-return.mjs');
new Script(returnWatch);
const {default:before}=await imp(resolve('baseline/dist/server'),'index.js');
const {default:after}=await imp(dir,'index.js');
const {default:assets}=await imp(dir,'preview018-assets.mjs');
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',prefix='/v11/connected/';
const file='stream-bandit-watch-v11.0.001-build-018-test.html';
const req=(target,visitor=true,method='GET')=>new Request(origin+prefix+target,{method,headers:visitor?{'oai-authenticated-user-id':'fixture'}:{}});
const published='11111111-1111-1111-1111-111111111111',priv='22222222-2222-2222-2222-222222222222',foreign='33333333-3333-3333-3333-333333333333',removed='44444444-4444-4444-4444-444444444444',unwatched='55555555-5555-5555-5555-555555555555';
const title=(id,title,state='saved')=>({id,title,description:'',year:'2026',state,duration:450,genres:[],rating:'',runtime:'7 min'});
const stamp=new Date(Date.now()-5000).toISOString(), pos=(movieId,seconds=62,finished=false)=>({movieId,seconds,finished,lastWatchedAt:stamp});
const walk=n=>[n,...n.children.flatMap(walk)];
function element(tag){return {tag,children:[],textContent:'',style:{setProperty(){}},attrs:{},append(...n){this.children.push(...n);},replaceChildren(...n){this.children=n;},setAttribute(k,v){this.attrs[k]=v;},removeAttribute(k){delete this.attrs[k];},addEventListener(){},querySelector(query){assert.match(query,/cardbody|v11-card-controls/);return query==='.cardbody'?walk(this).find(x=>x.className==='cardbody'):walk(this).find(x=>x.tag==='a'&&x.textContent==='Play');}};}
async function render({mode='continue',positions=[pos(priv)],status=200,useSession=true,replaceSession=false}={}){
 const root=element('main'),calls=[];
 let session=useSession?{token:'one.two.three',until:Date.now()+100000,resumePositions:positions}:null;
 const document={hidden:false,documentElement:{dataset:{sbV11ShellReady:'yes'}},getElementById(id){return id==='content'?root:{dataset:{authProject:'https://fixture.test',authKey:'fixture',scope:'watch'}};},createElement:element,querySelector(){return null;},addEventListener(){}};
 const fetch=async(url,opts)=>{
  calls.push([new URL(url).pathname,opts]);assert.equal(opts.headers.authorization,'Bearer one.two.three');
  if(url.includes('watch-history'))return Response.json({ok:true,movies:[title(published,'Published clip')],progress:[pos(published,4)],saved:{watchlist:[],likes:[],favourites:[]}});
  assert.deepEqual(JSON.parse(opts.body),{action:'list-private-cards'});if(replaceSession)session={...session,token:'new.tab.session'};
  return Response.json({ok:status===200,items:[title(priv,'Private watched'),title(removed,'Removed title','removed'),title(unwatched,'Private unwatched')]},{status});
 };
 runInNewContext(returnWatch,{document,location:{search:'?view='+mode},window:{addEventListener(){}},URL,URLSearchParams,AbortController,AbortSignal,sessionStorage:{getItem:()=>JSON.stringify(session),setItem(){throw Error('No watch write allowed');}},fetch,setTimeout:()=>0,clearTimeout(){}});
 await new Promise(r=>setImmediate(r));
 return {calls,nodes:walk(root),texts:walk(root).map(n=>n.textContent)};
}
test('Watch and Continue Watching link authorised private positions to signed player only',async()=>{
 for(const mode of ['home','continue']){
  const {texts,nodes,calls}=await render({mode,positions:[pos(priv),pos(foreign),pos(removed)]});
  assert(texts.includes('Private watched')&&texts.includes('Last position: 1:02')&&texts.includes('Published clip'));
  assert(!texts.some(t=>/Removed title|Private unwatched/.test(t)));
  const a=nodes.find(n=>n.textContent==='Resume'&&n.href.includes(priv));assert(a?.href.includes('source=owner-upload'));assert(a?.href.includes('watchFrom='+mode));
  assert(nodes.some(n=>n.textContent==='Details'&&n.href.includes(priv)&&n.href.includes('watchFrom='+mode)));
  assert(nodes.some(n=>n.textContent==='Resume'&&n.href.includes(published)&&n.href.includes('watchFrom='+mode)));
  assert.equal(calls.length,2);
 }
});
test('finished private titles stay in History, not Continue Watching',async()=>{
 const positions=[pos(priv,450,true)];
 const c=await render({positions}),h=await render({positions,mode:'history'});
 assert(!c.texts.includes('Private watched'));assert(h.texts.includes('Private watched')&&h.texts.includes('Finished'));
 assert(!h.nodes.some(n=>n.textContent==='Resume'&&n.href.includes(priv)));
});
test('no private lookup without private progress; no requests without sign-in',async()=>{
 assert.equal((await render({positions:[pos(published)]})).calls.length,1);
 assert.equal((await render({useSession:false})).calls.length,0);
});
test('failed private lookup keeps published data and never exposes private rows',async()=>{
 const r=await render({status:403});assert(r.texts.includes('Published clip'));assert(!r.texts.includes('Private watched'));assert(r.texts.some(t=>/could not be checked/.test(t)));
});
test('mid-request account changes do not paint old data',async()=>{
 const r=await render({replaceSession:true});assert(!r.texts.includes('Private watched'));assert(!r.texts.includes('Published clip'));
});
test('Watch is gated and exact script hashes match; all other connected HTML unchanged',async()=>{
 for(const q of ['', '?view=continue','?view=history']){
  assert.equal((await after.fetch(req(file+q,false))).status,401);
  assert.equal((await after.fetch(req(file+q,true,'HEAD'))).status,200);
  const res=await after.fetch(req(file+q)), html=await res.text();
  assert.equal(res.status,200);assert(html.includes(returnWatch));
  for(const [,js] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))assert(res.headers.get('content-security-policy').includes("'sha256-"+createHash('sha256').update(js).digest('base64')+"'"));
 }
 let count=0;
 for(const name of [...new Set([...Object.keys(assets),'stream-bandit-creator-submission-v11.0.001-build-018-test.html'])].filter(n=>n.endsWith('.html')&&n!==file&&!n.startsWith('stream-bandit-details-')&&!n.startsWith('stream-bandit-player-'))){
  const a=await before.fetch(req(name)),b=await after.fetch(req(name));
  assert.equal(a.status,b.status,name);assert.equal(a.headers.get('content-security-policy'),b.headers.get('content-security-policy'),name);assert.equal(await a.text(),await b.text(),name);if(a.ok)count++;
 }
 console.log(count+' other connected HTML routes unchanged');
});
test('player accepts only exact Watch contexts, and leaves Player 2 and other origins alone',()=>{
 const helpers=returnPlayer.slice(returnPlayer.indexOf('const watchReturn='),returnPlayer.indexOf('function details(m)'));
 assert(helpers.length>300);
 const back=runInNewContext(helpers+';({watchReturn,backLibrary})',{URLSearchParams,href:(p,args={})=>p+(Object.keys(args).length?'?'+new URLSearchParams(args):''),file:p=>p,view:'player',location:{search:'?source=owner-upload&watchFrom=continue'}});
 assert.match(back.backLibrary(),/watch\?view=continue.*Back to Continue Watching/);
 const dest=q=>back.watchReturn(new URLSearchParams(q))?.url;
 assert.equal(dest('watchFrom=history'),'watch?view=history');
 assert.equal(dest('watchFrom=home'),'watch');
 assert.equal(dest('watchFrom=continue&watchFrom=history'),undefined);
 assert.equal(dest('watchFrom=https://outside.test/'),undefined);
 assert.equal(dest('watchFrom=continue&source=owner-upload&source=playlists'),undefined);
 assert.equal(dest('watchFrom=continue&source=library'),undefined);
 assert.equal(dest('watchFrom=continue&source=playlists'),undefined);
});
test('Details and Player stay protected and load their exact reviewed scripts',async()=>{
 for(const [kind,js] of [['details',returnDetails],['player',returnPlayer]]){
  const name='stream-bandit-'+kind+'-v11.0.001-build-018-test.html?id='+priv+'&watchFrom=continue&source=owner-upload&from=watch';
  assert.equal((await after.fetch(req(name,false))).status,401);
  const r=await after.fetch(req(name)),html=await r.text();assert.equal(r.status,200);assert(html.includes(js));
  for(const [,part] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))assert(r.headers.get('content-security-policy').includes("'sha256-"+createHash('sha256').update(part).digest('base64')+"'"));
 }
});
```
