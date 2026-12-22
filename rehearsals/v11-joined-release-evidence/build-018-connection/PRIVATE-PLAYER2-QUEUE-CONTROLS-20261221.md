# Private V11 Player 2 queue controls

Verified private snapshot 73, one-account audience, source `174ad8afa518b92e4761d6611deaadd4fb57238d`, deployment `appgdep_6b29ad63c9d4819193f9ad4c9c4a59eb`; rollback snapshot 72 `51689bca0c21d699a7e934bca494fb4e41697500`. Trev passed Channels on snapshot 72.

Up next now holds Previous/Next beside the position counter and clickable titles. Current title is indicated and boundary controls do not wrap. The Library and group queue overview keeps Details links and adds explicit per-title Play to choose a starting position. Automatic advance, stop at end and original queue order remain unchanged. Each manual choice is constrained to the currently confirmed queue and uses the same per-title source/access path, no permission or signed playback bypass. Official external embeds retain their explicit Play step. Recoverable unauthorised-source failures still stop; authentication denial never leaves selectable stale entries. No real playlist, catalogue, provider or public changes.

Four automated groups passed, including regenerated queue checks on switching to the next exact title, source and order preservation, guest guards and all other route bytes unchanged. Chromium desktop and 390px fixture showed selected state and exact Next press update; no real signed-in playback performed on this snapshot. The separately staged Playlist/Channels mobile focus-order fix remains out of this change.

Reproduce from snapshot 72 with baseline/dist and a candidate; run build.mjs and CANDIDATE=/path/to/dist/server node --test queue.test.mjs. make-visual.mjs is the offline fictional UI renderer.

### queue-controls.js
```js
function queuePanel(ordered,id,back,backLabel,active,jump,focus){
 const make=(tag,text='',cls='')=>{const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n;};
 const current=ordered.findIndex(x=>x.id===id);
 if(current<0)return;
 const panel=make('section','','panel sidefield v11-queue-controls'),heading=make('h3','Up next'),progress=make('p','Title '+(current+1)+' of '+ordered.length,'muted small');
 const nav=make('div','','actions v11-queue-nav');nav.setAttribute('aria-label','Queue playback controls');
 const member=position=>{
  const exact=ordered[position];
  if(!active()||!exact||exact.id===id)return;
  jump(exact.id);
 };
 const button=(label,pos)=>{const b=make('button',label,'button');b.type='button';b.disabled=pos<0||pos>=ordered.length;b.onclick=()=>member(pos);return b;};
 nav.append(button('Previous',current-1),button('Next',current+1));
 const list=make('ol','','v11-queue-track-list');list.setAttribute('aria-label','Titles in playback order');let selected;
 for(const [position,item] of ordered.entries()){
  const li=make('li'),b=button(item.title,position);
  if(position===current){b.setAttribute('aria-current','true');b.setAttribute('aria-disabled','true');const badge=make('span','Current title','v11-queue-current');b.append(badge);selected=b;}
  li.append(b);list.append(li);
 }
 panel.append(heading,progress,nav,list);
 if(back){const link=make('a',backLabel,'button');link.href=back;panel.append(link);}
 root.append(panel);
 if(focus&&active())selected?.focus();
 return panel;
}
```

### queue.css
```css
.v11-queue-controls{gap:.65rem}.v11-queue-controls h3,.v11-queue-controls p{margin:0}
.v11-queue-nav{display:flex;gap:.5rem;flex-wrap:wrap}
.v11-queue-track-list{padding-left:1.6rem;margin:.15rem 0;display:grid;gap:.35rem;max-height:min(27rem,58vh);overflow:auto;scroll-padding:.4rem}
.v11-queue-track-list li{padding-inline-end:.25rem}.v11-queue-track-list .button{display:flex;justify-content:space-between;text-align:left;gap:.45rem;width:100%;white-space:normal;overflow-wrap:anywhere}
.v11-queue-track-list .button[aria-current]{background:#e5edff;border-color:#94aeec;color:#18376e}
.v11-queue-current{margin-inline-start:.3rem;font-size:.7rem;border-radius:.7rem;background:#d4e2ff;padding:.15rem .35rem;white-space:nowrap}
.v11-queue-start-list{padding-left:1.5rem}.v11-queue-start-list li{padding:.25rem 0}.v11-queue-start-list .v11-queue-start{margin-inline-start:.4rem}
```

### build.mjs
```js
import fs from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {Script} from 'node:vm';
const dir=resolve(process.argv[2]),file=n=>dir+'/'+n,imp=n=>import(pathToFileURL(file(n)));
const {savedPlayer}=await imp('saved-search.mjs'),{browseScript}=await imp('account-script.mjs');
const helper=fs.readFileSync(fileURLToPath(new URL('./queue-controls.js',import.meta.url)),'utf8').trim();
const css=fs.readFileSync(fileURLToPath(new URL('./queue.css',import.meta.url)),'utf8').trim();
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
function swap(s,a,b){if(s.split(a).length!==2)throw Error(a);return s.replace(a,()=>b);}
let p=swap(savedPlayer," async function open(auto=false){",helper+"\n async function open(auto=false,focusQueue=false){");
p=swap(p,"   // The signed Mux path remains first",`   const jump=targetId=>{
    if(!active()||targetId===id||!ordered?.some(x=>x.id===targetId))return;
    const dest=new URL(location.href);dest.searchParams.set('id',targetId);dest.searchParams.delete('play');
    history.replaceState(null,'',dest);void open(true,true);
   };
   const appendQueue=(withBack=false)=>{if(ordered&&!sampleCheck&&active())queuePanel(ordered,id,withBack?backToQueue:null,'Back to original queue',active,jump,focusQueue);};
   // The signed Mux path remains first`);
p=swap(p,"+stage+'. No media host has been opened.');backLink();return;","+stage+'. No media host has been opened.');backLink();if(![401,403].includes(ext.status))appendQueue();return;");
p=swap(p,"    if(ordered){\n     const list=document.createElement('ol');","    if(ordered&&!sampleCheck)appendQueue(true);\n    if(ordered&&sampleCheck){\n     const list=document.createElement('ol');");
p=swap(p,"a.className='button';root.append(a);}return;}\n   const m=await r.json();","a.className='button';root.append(a);}if(![401,403].includes(r.status))appendQueue();return;}\n   const m=await r.json();");
const i=p.indexOf("   if(ordered){const heading=root.querySelector('.eyebrow');"),j=p.indexOf('\n   const report=',i);
if(i<0||j<0)throw Error('Signed queue block missing');
p=p.slice(0,i)+`   if(ordered){const heading=root.querySelector('.eyebrow');if(heading)heading.textContent='Player 2 / Signed queue';const back=root.querySelector('a');if(back){back.href=backToQueue;back.textContent='← Back to original queue';}appendQueue();}
`+p.slice(j+1);
let q=swap(browseScript," function connectedQueue(data){",` function queueStartRow(m,params,detailParams){
  const li=make('li'),detail=link(m.title,page('details',{id:m.id,...detailParams}),'');
  const start=link('Play',page('player',{...params,id:m.id,play:'1'}),'button v11-queue-start');start.setAttribute('aria-label','Play '+m.title+' from this queue');
  li.append(detail,start);return li;
 }
 function connectedQueue(data){`);
q=swap(q,"  const list=make('ol'),seen=new Set();","  const list=make('ol','','v11-queue-start-list'),seen=new Set();");
q=swap(q,"   seen.add(id);const item=make('li');item.append(link(byId.get(id).title,page('details',{id,from:queueSource,group:queueGroup}),''));\n   list.append(item);","   seen.add(id);list.append(queueStartRow(byId.get(id),{source:queueSource,group:queueGroup},{from:queueSource,group:queueGroup}));");
q=swap(q,"const list=make('ol');for(const m of ordered){const li=make('li');li.append(link(m.title,page('details',{id:m.id})));list.append(li);}const query=Object.fromEntries([...queueParams].filter(([k])=>['q','genre','sort'].includes(k))),all=Object.fromEntries(queueParams);","const all=Object.fromEntries(queueParams),list=make('ol','','v11-queue-start-list');for(const m of ordered)list.append(queueStartRow(m,all,{}));const query=Object.fromEntries([...queueParams].filter(([k])=>['q','genre','sort'].includes(k)));");
for(const script of [p,q])new Script(script);
fs.writeFileSync(file('player2-queue-controls.mjs'),Object.entries({queuePlayer:p,queuePlayerHash:hash(p),queueOverview:q,queueOverviewHash:hash(q),queueStyle:css}).map(([k,v])=>`export const ${k}=${JSON.stringify(v)};\n`).join(''));
let c=fs.readFileSync(file('connected018.mjs'),'utf8');
c=swap(c,"import {savedBrowse,savedBrowseHash,savedPlayer,savedPlayerHash} from './saved-search.mjs';","import {savedBrowse,savedBrowseHash} from './saved-search.mjs';\nimport {queuePlayer,queuePlayerHash,queueOverview,queueOverviewHash,queueStyle} from './player2-queue-controls.mjs';");
c=swap(c,"browseScope==='search'?searchBrowse:","browseScope==='search'?searchBrowse:browseScope==='queue'?queueOverview:");
c=swap(c,"browseScope==='search'?searchBrowseHash:","browseScope==='search'?searchBrowseHash:browseScope==='queue'?queueOverviewHash:");
c=swap(c,"browseScope==='my-channel'?page.replace('</style>',()=>channelCss+'</style>'):page;","browseScope==='my-channel'?page.replace('</style>',()=>channelCss+'</style>'):browseScope==='queue'?page.replace('</style>',()=>queueStyle+'</style>'):page;");
c=swap(c,"+savedPlayer+'</script>')","+queuePlayer+'</script>')");
c=swap(c,"replace(blueHashBefore,savedPlayerHash)","replace(blueHashBefore,queuePlayerHash)");
c=swap(c,"null:withRailHints(withSearch(page)),{headers:{...headers,'content-security-policy':withHintCsp(searchCsp(playerCsp),page)","null:withRailHints(withSearch(page.replace('</style>',()=>queueStyle+'</style>'))),{headers:{...headers,'content-security-policy':withHintCsp(searchCsp(playerCsp),page)");
fs.writeFileSync(file('connected018.mjs'),c);
```

### queue.test.mjs
```js
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {runInNewContext,Script} from 'node:vm';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const dir=resolve(process.env.CANDIDATE),imp=(root,name)=>import(pathToFileURL(root+'/'+name));
const {queuePlayer,queueOverview,queueStyle}=await imp(dir,'player2-queue-controls.mjs');
for(const s of [queuePlayer,queueOverview])new Script(s);
const {default:before}=await imp(resolve('baseline/dist/server'),'index.js'),{default:after}=await imp(dir,'index.js');
const {default:assets}=await imp(dir,'preview018-assets.mjs');
const base='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/';
const ids=['11111111-1111-1111-1111-111111111111','22222222-2222-2222-2222-222222222222','33333333-3333-3333-3333-333333333333'];
const list=ids.map((id,i)=>({id,title:'Title '+(i+1)}));
function node(tag){return {tag,children:[],attrs:{},textContent:'',append(...x){this.children.push(...x)},setAttribute(k,v){this.attrs[k]=v},focus(){this.focused=true;}}}
const walk=n=>[n,...n.children.flatMap(walk)];
const slice=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const helper=slice(queuePlayer,'function queuePanel(',' async function open(');
test('Previous, Next and title selection respect exact ordering, current title and boundaries',()=>{
 const root=node('main'),document={createElement:node};let active=true;
 const q=runInNewContext(helper+';queuePanel',{document,root}),moves=[];
 q(list,ids[0],'/queue','Back to original queue',()=>active,x=>moves.push(x),true);
 let children=walk(root);const by=t=>children.find(n=>n.textContent===t);
 assert(by('Previous').disabled);assert(!by('Next').disabled);
 assert(by('Title 1').attrs['aria-current']);assert(by('Title 1').focused);
 by('Next').onclick();by('Title 3').onclick();by('Title 1').onclick();assert.deepEqual(moves,[ids[1],ids[2]]);
 active=false;by('Next').onclick();assert.deepEqual(moves,[ids[1],ids[2]]);
 root.children=[];active=true;q(list,ids[2],null,'',()=>active,id=>moves.push(id),false);children=walk(root);
 assert(by('Next').disabled);by('Previous').onclick();assert.equal(moves.at(-1),ids[1]);
 root.children=[];q(list,'missing',null,'',()=>true,()=>{},false);assert.equal(root.children.length,0);
});
test('manual switching revalidates the queue and asks for the newly chosen exact title',async()=>{
 const root=node('main'),document={createElement:node,hidden:false},location={href:base+'player.html?id='+ids[0]+'&source=library&list='+ids.join(',')};
 Object.defineProperty(location,'search',{get:()=>new URL(location.href).search});
 const read=[],info=[],messages=[];let ctx;
 const page=(n,params={})=>n+'.html?'+new URLSearchParams(params),session={token:'one.two.three',until:Date.now()+30000};
 // In this fixture every signed metadata request returns "unavailable" (non-auth 422).
 // The full verified queue should still offer manual navigation, but never ask for playable bytes.
 ctx={root,document,location,history:{replaceState(_a,_b,u){location.href=String(u);}},URL,URLSearchParams,AbortController,AbortSignal,
 reviewedMedia:{sampleSources:{}},uuid:/^[0-9a-f-]{36}$/,revision:0,clear(){ctx.revision++;root.children=[];},readSession:()=>session,
 apiKey:'fixture',project:'https://fixture.test',setTimeout:()=>0,href:page,
 message:s=>{messages.push(s);root.children=[];},stageMessage:()=> 'Unavailable',
 verifiedLibraryList:async(p,_p,_k,t)=>{read.push([p.get('list'),t]);return list;},
 call:async(action,id)=>{info.push([action,id]);return {status:422,ok:false};}};
 // Isolate only the open() definition from the larger bundle using the known following bootstrap marker.
 const lines=queuePlayer.slice(queuePlayer.indexOf(' async function open(')).split('\n');
 const endLine=lines.findIndex((l,i)=>i>120&&l===' }');assert(endLine>0);
 const open=runInNewContext(helper+'\n'+lines.slice(0,endLine+1).join('\n')+';open',ctx);
 await open();
 assert.deepEqual(info,[['info',ids[0]]]);
 walk(root).find(n=>n.textContent==='Next').onclick();
 await new Promise(r=>setImmediate(r));
 assert.deepEqual(info,[['info',ids[0]],['info',ids[1]]]);assert.deepEqual(read,[[ids.join(','),session.token],[ids.join(','),session.token]]);
 assert(new URL(location.href).searchParams.get('list')===ids.join(','));
 assert(walk(root).find(n=>n.textContent==='Title 2').focused);
});
test('overview entries can begin with a chosen title and never mutate the queue source',()=>{
 const root=node('main'),make=(tag,txt='',cls='')=>Object.assign(node(tag),{textContent:txt,className:cls}),link=(txt,href,cls)=>Object.assign(make('a',txt,cls),{href}),params={source:'library',list:ids.join(','),q:'My queue'};
 const f=runInNewContext(slice(queueOverview,'function queueStartRow(',' function connectedQueue(')+';queueStartRow',{make,link,page:(n,p)=>n+'?'+new URLSearchParams(p)});
 const [detail,play]=f(list[1],params,{}).children;
 const q=new URL(play.href,base).searchParams;
 assert.equal(q.get('id'),ids[1]);assert.equal(q.get('list'),ids.join(','));assert.equal(q.get('source'),'library');assert.equal(q.get('play'),'1');
 assert.match(detail.href,/details/);
});
test('only Player and queue overview change; the private gate and exact CSP hashes hold',async()=>{
 const req=(n,owner=true)=>new Request(base+n,{headers:owner?{'oai-authenticated-user-id':'fictional'}:{}});
 const changed=['player','queue'].map(x=>'stream-bandit-'+x+'-v11.0.001-build-018-test.html');
 for(const [i,n] of changed.entries()){
  assert.equal((await after.fetch(req(n,false))).status,401);
  const r=await after.fetch(req(n));assert.equal(r.status,200);const html=await r.text();assert(html.includes(i===0?queuePlayer:queueOverview));assert(html.includes(queueStyle));
  for(const [,js] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))assert(r.headers.get('content-security-policy').includes("'sha256-"+createHash('sha256').update(js).digest('base64')+"'"));
 }
 for(const n of Object.keys(assets).filter(n=>n.endsWith('.html')&&!changed.includes(n))){
  const a=await before.fetch(req(n)),b=await after.fetch(req(n));assert.equal(a.status,b.status,n);assert.equal(a.headers.get('content-security-policy'),b.headers.get('content-security-policy'),n);assert.equal(await a.text(),await b.text(),n);
 }
});
```

### make-visual.mjs
```js
import fs from 'node:fs';
const {default:site}=await import('../v11-private-upload-editor/site/.sites-checkout/dist/server/index.js');
const res=await site.fetch(new Request('https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/stream-bandit-player-v11.0.001-build-018-test.html',{headers:{'oai-authenticated-user-id':'fixture'}}));
const code=fs.readFileSync('queue-controls.js','utf8'),raw=await res.text();
const mock=`
const root=document.querySelector('#content');root.hidden=false;let now='1';const rows=[{id:'1',title:'After the Rain'},{id:'2',title:'Journey Through Lumiose'},{id:'3',title:'A very long example title that should wrap smoothly on the phone'},{id:'4',title:'Late Night Cinema'}];
function draw(focus){root.innerHTML='<section class="intro"><div><p class="eyebrow">Player 2 / Signed queue</p><h2>'+rows.find(x=>x.id===now).title+'</h2><p>Visual rehearsal · fictional media</p></div></section><section class="panel sidefield"><div class="queue-stage" style="aspect-ratio:16 / 5;background:#0c1732;display:grid;place-items:center;color:white">Example player</div></section>';queuePanel(rows,now,null,'',()=>true,id=>{now=id;draw(true);},focus);}
draw(false);
`;
fs.writeFileSync('visual/dist/queue.html',raw.replace(/<script[\s\S]*?<\/script>/g,'').replace('</body>','<script>'+code+'\n'+mock+'</script></body>'));
```
