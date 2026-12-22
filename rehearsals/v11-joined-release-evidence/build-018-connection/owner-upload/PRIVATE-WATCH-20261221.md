# V11 private uploads in Continue Watching and Watch History

Existing owner-only Builder Preview snapshot **58**, source `f8cf63f31081cf0cf68172054fdea4b8dfca1ee6`, deployment `appgdep_6b299896a1348191a5e26801a1a6fbd1`, verified by native readback. Roll back the preview to snapshot 57 `caabbd073f3b17d13d4f71a7b78234e0449a25ec`; no Edge or provider rollback required. Existing cards in Library and Media Library accepted by the owner and left unchanged.

The signed private-upload player already records same-tab positions; Watch only joined progress against published catalogue rows. The Watch route now fetches the existing owner-scoped saved private card list only when it sees a candidate private position in the current session, lists only current authorised saved rows, and uses the existing signed private Play route. An unfinished private title appears in Continue Watching; a finished private title is retained only in History. Private progress stays in the same signed-in tab, not the shared history database. Published rows and their account history retain their existing logic. No public release, upload, production SQL or provider change. The real signed-in owner click remains to check.

Six exact browser-script/Worker fixture checks passed: Watch and Continue, finished History, signed-out/no private lookup, denied private list, session change while in flight, and guest/HEAD/script integrity with 21 other connected HTML routes byte-identical. No real playback or account records were used in tests.

Next: Form Designer → selected creator site Inbox with a private, site-scoped test receipt. Do not restore old pages, send email, enable public submissions or release.

## Reproduce
Use snapshot 57 with its original `dist/server`. Copy its unchanged `dist` into `baseline/dist` next to the test. Run `node build.mjs /path/to/candidate/dist/server` then from this evidence directory run `CANDIDATE=/path/to/candidate/dist/server node --test watch.test.mjs`.

### build.mjs

```js
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {Script} from 'node:vm';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const dir=resolve(process.argv[2]), file=name=>dir+'/'+name;
const {privateParityBrowseScript:base}=await import(pathToFileURL(file('account-script.mjs')));
function once(s,old,next){if(s.split(old).length!==2)throw Error('Expected exactly one match: '+old);return s.replace(old,()=>next);}
let s=once(base,' function readSession(){',` async function attachPrivateWatch(data,session,gen){
  const published=new Set(data.movies.map(m=>m.id)), wanted=new Set(resumeEntries(session).filter(p=>p.seconds>0&&uuid.test(p.movieId)&&!published.has(p.movieId)).map(p=>p.movieId));
  if(!wanted.size)return;
  const still=()=>gen===generation&&!document.hidden&&readSession()?.token===session.token&&readSession()?.until===session.until;
  try{
   const reply=await privateOwnerCall({action:'list-private-cards'},session,AbortSignal.any([controller.signal,AbortSignal.timeout(4500)]));
   if(!still())return;
   if(!reply.ok){data.privateWatchUnavailable=true;return;}
    const payload=await reply.json();
   if(!still())return;
   if(payload?.ok!==true||!Array.isArray(payload.items)){data.privateWatchUnavailable=true;return;}
   data.privateWatchItems=privateCardRows(payload.items).filter(m=>wanted.has(m.id));
  }catch{if(still())data.privateWatchUnavailable=true;}
 }
 function readSession(){`);
s=once(s,"const byId=new Map(data.movies.map(m=>[m.id,m])),combined=new Map();","const byId=new Map(data.movies.map(m=>[m.id,m])),privateById=new Map((data.privateWatchItems||[]).map(m=>[m.id,m])),combined=new Map();");
s=once(s,"if(byId.has(p.movieId)&&(!combined.has(p.movieId)","if((byId.has(p.movieId)||privateById.has(p.movieId))&&(!combined.has(p.movieId)");
s=once(s,"const m=byId.get(p.movieId),states=Object.fromEntries","const m=byId.get(p.movieId)||privateById.get(p.movieId),states=Object.fromEntries");
s=once(s,"g.append(card(m,states,true,[line,date],","if(privateById.has(p.movieId)){const c=makePrivateCard(m,null,'watch');const play=c.querySelector('.v11-card-controls a:last-child');if(play&&!p.finished&&p.seconds>0)play.textContent='Resume';c.querySelector('.cardbody').append(line,date);g.append(c);continue;}g.append(card(m,states,true,[line,date],");
s=once(s,"if(!list.length)g.append(make('p',empty,'mutebox'));return g;};","if(!list.length)g.append(make('p',empty,'mutebox'));if(data.privateWatchUnavailable)g.append(make('p','Private upload progress could not be checked. Reload to try again.','mutebox'));return g;};");
s=once(s,"Your latest watch position per published title. New progress is kept in this tab.","Published-title history plus private uploads watched in this tab.");
s=once(s,"Your own unfinished titles from Stream Bandit.","Unfinished Library titles and private uploads watched in this tab.");
s=once(s,"if(scope==='saved')await attachPrivateSaved(data,session,gen);if(gen!==generation||document.hidden)return;","if(scope==='watch'){await attachPrivateWatch(data,session,gen);if(readSession()?.token!==session.token||readSession()?.until!==session.until)return;}if(gen!==generation||document.hidden)return;");
new Script(s);
fs.writeFileSync(file('private-watch-connected.mjs'),`export const privateWatchScript=${JSON.stringify(s)};\nexport const privateWatchHash=${JSON.stringify("'sha256-"+createHash('sha256').update(s).digest('base64')+"'")};\n`);
const c=file('connected018.mjs');
let source=fs.readFileSync(c,'utf8');
source=once(source,"import {privateParityBrowseScript","import {privateWatchScript,privateWatchHash} from './private-watch-connected.mjs';\nimport {privateParityBrowseScript");
source=once(source,"privateParity?privateParityBrowseScript:browseScript,activeHash","browseScope==='watch'?privateWatchScript:privateParity?privateParityBrowseScript:browseScript,activeHash");
source=once(source,"privateParity?privateParityBrowseHash:browseHash;","browseScope==='watch'?privateWatchHash:privateParity?privateParityBrowseHash:browseHash;");
fs.writeFileSync(c,source);
```

### watch.test.mjs

```js
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {Script,runInNewContext} from 'node:vm';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const dir=resolve(process.env.CANDIDATE),imp=(root,name)=>import(pathToFileURL(root+'/'+name));
const {privateWatchScript}=await imp(dir,'private-watch-connected.mjs');
new Script(privateWatchScript);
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
 runInNewContext(privateWatchScript,{document,location:{search:'?view='+mode},window:{addEventListener(){}},URL,URLSearchParams,AbortController,AbortSignal,sessionStorage:{getItem:()=>JSON.stringify(session),setItem(){throw Error('No watch write allowed');}},fetch,setTimeout:()=>0,clearTimeout(){}});
 await new Promise(r=>setImmediate(r));
 return {calls,nodes:walk(root),texts:walk(root).map(n=>n.textContent)};
}
test('Watch and Continue Watching link authorised private positions to signed player only',async()=>{
 for(const mode of ['home','continue']){
  const {texts,nodes,calls}=await render({mode,positions:[pos(priv),pos(foreign),pos(removed)]});
  assert(texts.includes('Private watched')&&texts.includes('Last position: 1:02')&&texts.includes('Published clip'));
  assert(!texts.some(t=>/Removed title|Private unwatched/.test(t)));
  const a=nodes.find(n=>n.textContent==='Resume'&&n.href.includes(priv));assert(a?.href.includes('source=owner-upload'));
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
  assert.equal(res.status,200);assert(html.includes(privateWatchScript));
  for(const [,js] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))assert(res.headers.get('content-security-policy').includes("'sha256-"+createHash('sha256').update(js).digest('base64')+"'"));
 }
 let count=0;
 for(const name of [...new Set([...Object.keys(assets),'stream-bandit-creator-submission-v11.0.001-build-018-test.html'])].filter(n=>n.endsWith('.html')&&n!==file)){
  const a=await before.fetch(req(name)),b=await after.fetch(req(name));
  assert.equal(a.status,b.status,name);assert.equal(a.headers.get('content-security-policy'),b.headers.get('content-security-policy'),name);assert.equal(await a.text(),await b.text(),name);if(a.ok)count++;
 }
 console.log(count+' other connected HTML routes unchanged');
});
```
