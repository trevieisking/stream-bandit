# V11 Playlists and Channels focus order (private snapshot 76)

Deployed to the same owner-only private preview as snapshot 76 at `994c9d548b6efd2f69b3fd3e5078090aef21ed66` (deployment `appgdep_6b29b3d532288191b0da2f00019f4561`). Rollback snapshot 75 at `7dae33fd8a7714875ebb8788e1cb99a3d9ef9673`. Both test groups were rerun against snapshot 75: same CSS, original links, signed-out gate, exact hashes and all other connected pages unchanged. Chromium fixture confirmed the first Tab on phones now reaches Choose channel, and at desktop width it still reaches Open in Player 2. No playback, provider or data changes; owner check open.

Original draft base: private snapshot 72 `51689bca0c21d699a7e934bca494fb4e41697500`. Reproduced the gap in Chromium at 390 px with ten fictional titles: Tab from the preceding control reached **Open in Player 2** first even though the channel picker was higher on screen. With the candidate, the same Tab reached **Choose channel**. Desktop keeps its existing main-first order. On crossing the breakpoint, move only the panel that does not contain the focused control. No change to layout CSS, link destinations, list contents or order. The listener is attached to the existing route abort signal.

Two regression groups passed: DOM order and preserving the focus-containing panel on resize; only the two protected routes change, CSS and all other routes unchanged, script hashes correct. Details link and Player 2 queue code were not modified; no signed-in hosted run or deployment. Ready to take with the next relevant private polish pass, not a prompt for Trevor to retest accepted pages.

Reproduce from snapshot 72 with baseline/dist and a separate candidate/dist: run node build.mjs candidate/dist/server then node --test focus.test.mjs. make-visual.mjs builds the two fictional browser fixtures; use 390 px iframe widths.

### focus-helper.js
```js
function orderGroupPanels(grid,main,side){
 const narrow=matchMedia('(max-width: 880px)');
 const sync=()=>{
  if(!grid.isConnected)return;
  const first=narrow.matches?side:main,second=narrow.matches?main:side;
  if(grid.firstElementChild===first)return;
  if(first.contains(document.activeElement))grid.append(second);
  else grid.prepend(first);
 };
 sync();
 narrow.addEventListener('change',sync,{signal:controller.signal});
}
```

### build.mjs
```js
import fs from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {Script} from 'node:vm';
const dir=resolve(process.argv[2]),file=n=>dir+'/'+n,imp=n=>import(pathToFileURL(file(n)));
const {playlistScript}=await imp('playlist-polish.mjs'),{channelsScript}=await imp('channels-polish.mjs');
const helper=fs.readFileSync(fileURLToPath(new URL('./focus-helper.js',import.meta.url)),'utf8').trim();
function swap(s,a,b){if(s.split(a).length!==2)throw Error(a);return s.replace(a,()=>b);}
function patch(s,name){
 s=swap(s,'function '+name+'(data){',helper+'\nfunction '+name+'(data){');
 s=swap(s,' root.replaceChildren(head,grid);',' root.replaceChildren(head,grid);orderGroupPanels(grid,main,side);');
 new Script(s);return s;
}
const playlist=patch(playlistScript,'playlistView'),channels=patch(channelsScript,'channelView');
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
fs.writeFileSync(file('group-focus.mjs'),Object.entries({playlistFocus:playlist,playlistFocusHash:hash(playlist),channelsFocus:channels,channelsFocusHash:hash(channels)}).map(([k,v])=>`export const ${k}=${JSON.stringify(v)};\n`).join(''));
let c=fs.readFileSync(file('connected018.mjs'),'utf8');
c=swap(c,"import {channelsScript,channelsHash,channelsCss} from './channels-polish.mjs';","import {channelsCss} from './channels-polish.mjs';\nimport {playlistFocus,playlistFocusHash,channelsFocus,channelsFocusHash} from './group-focus.mjs';");
c=swap(c,"import {playlistScript,playlistHash,playlistCss}","import {playlistCss}");
c=swap(c,"browseScope==='playlists'?playlistScript:browseScope==='channels'?channelsScript:","browseScope==='playlists'?playlistFocus:browseScope==='channels'?channelsFocus:");
c=swap(c,"browseScope==='playlists'?playlistHash:browseScope==='channels'?channelsHash:","browseScope==='playlists'?playlistFocusHash:browseScope==='channels'?channelsFocusHash:");
fs.writeFileSync(file('connected018.mjs'),c);
```

### focus.test.mjs
```js
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {test} from 'node:test';
import {runInNewContext} from 'node:vm';
import {createHash} from 'node:crypto';
import {default as before} from './baseline/dist/server/index.js';
import {default as after} from './candidate/dist/server/index.js';
import {default as assets} from './baseline/dist/server/preview018-assets.mjs';
import {playlistFocus,channelsFocus} from './candidate/dist/server/group-focus.mjs';
const helper=fs.readFileSync('focus-helper.js','utf8');
function checks(matches,focused){
 let callback,signal,children=[],moves=[],media={matches,addEventListener(n,cb,opts){assert.equal(n,'change');callback=cb;signal=opts.signal;}};
 const main={name:'main',contains:n=>n==='main'},side={name:'picker',contains:n=>n==='picker'};
 const grid={isConnected:true,get firstElementChild(){return children[0]},append(n){moves.push(n.name);children=children.filter(x=>x!==n).concat(n);},prepend(n){moves.push(n.name);children=[n,...children.filter(x=>x!==n)];}};
 children=[main,side];const controller=new AbortController();
 const ctx={controller,document:{activeElement:focused},matchMedia:key=>{assert.equal(key,'(max-width: 880px)');return media;},grid,main,side};
 runInNewContext(helper+';orderGroupPanels(grid,main,side)',ctx);
 assert.equal(signal,controller.signal);
 return {order:()=>children.map(i=>i.name),moves,change(n,focus){ctx.document.activeElement=focus;media.matches=n;callback();}};
}
test('DOM order matches each width and resize moves only the unfocused panel',()=>{
 const x=checks(true,'picker');assert.deepEqual(x.order(),['picker','main']);assert.deepEqual(x.moves,['main']);
 x.change(false,'main');assert.deepEqual(x.order(),['main','picker']);assert.deepEqual(x.moves,['main','picker']);
 const y=checks(false,'picker');assert.deepEqual(y.order(),['main','picker']);assert.equal(y.moves.length,0);
 y.change(true,'main');assert.deepEqual(y.moves,['picker']);
});
test('only the two covered private routes change, with original CSS, exact CSP and guest deny',async()=>{
 const host='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/';
 const req=(n,owner=true)=>new Request(host+n,{headers:owner?{'oai-authenticated-user-id':'fixture'}:{}});
 const paths=['playlists','channels'].map(x=>'stream-bandit-'+x+'-v11.0.001-build-018-test.html');
 for(const [i,n] of paths.entries()){
  const old=await before.fetch(req(n)),next=await after.fetch(req(n)),html=await next.text();
  assert.equal((await after.fetch(req(n,false))).status,401);
  assert(html.includes(i===0?playlistFocus:channelsFocus));
  assert.equal(html.match(/<style>[\s\S]*?<\/style>/)?.[0],(await old.text()).match(/<style>[\s\S]*?<\/style>/)?.[0]);
  for(const [,js] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))assert(next.headers.get('content-security-policy').includes("'sha256-"+createHash('sha256').update(js).digest('base64')+"'"));
 }
 for(const n of Object.keys(assets).filter(n=>n.endsWith('.html')&&!paths.includes(n))){
  const a=await before.fetch(req(n)),b=await after.fetch(req(n));assert.equal(a.status,b.status,n);assert.equal(a.headers.get('content-security-policy'),b.headers.get('content-security-policy'),n);assert.equal(await a.text(),await b.text(),n);
 }
});
```

### make-visual.mjs
```js
import fs from 'node:fs';
import {channelsScript,channelsCss} from './baseline/dist/server/channels-polish.mjs';
import {channelsFocus} from './candidate/dist/server/group-focus.mjs';
import {playlistCss} from './baseline/dist/server/playlist-polish.mjs';
const cases=[['before',channelsScript],['after',channelsFocus]];
for(const [label,code] of cases){
 const start=code.includes('function orderGroupPanels(')?'function orderGroupPanels(':'function channelView(';
 const s=code.slice(code.indexOf(start),code.indexOf(' function groupBrowse('));
 const mock=`
 const root=document.querySelector('#root'), controller=new AbortController();
 const make=(t,x='',c='')=>{const n=document.createElement(t);n.textContent=x;n.className=c;return n;};
 const panel=(...nodes)=>{const n=make('section','','panel');n.append(...nodes);return n;};
 const intro=(_a,b)=>make('h2',b);
 const page=(name,params={})=>name+'.html?'+new URLSearchParams(params);
 const link=(x,h,c='button')=>{const n=make('a',x,c);n.href=h;return n;};
 const button=(x,fn)=>{const n=make('button',x,'action');n.onclick=fn;return n;};
 const insideFilter=p=>p.get('inside')??'',norm=s=>s.toLowerCase(),addArtwork=()=>{};
 const queueLink=(kind,c)=>link('Open in Player 2',page('queue',{source:kind,group:c.id}));
 const movies=Array.from({length:10},(_,i)=>({id:String(i+1),title:'Sample title '+(i+1),year:'2026',genres:['Adventure'],runtime:'23m'}));
 channelView({movies,channels:[{id:'fictional',name:'Fictional channel',items:movies.map(v=>v.id),own:true},{id:'other',name:'Other sample',items:['1']}]});
 `;
 // Keep the test on its real fixture URL so a back/refresh cannot fall into a missing group route.
 const q=mock.replace("const page=(name,params={})=>name+'.html?'+new URLSearchParams(params);","const page=(name,params={})=>(name==='channels'?location.pathname:name+'.html')+'?'+new URLSearchParams(params);");
 fs.writeFileSync('visual/dist/'+label+'.html','<!doctype html><meta name="viewport" content="width=device-width"><title>'+label+' focus</title><style>:root{--surface:#fff;--ink:#162849;--muted:#4b5a74;--line:#d8e2f2;--radius:1rem}body{font:16px system-ui; margin:.75rem;color:var(--ink)}.button{display:inline-block}.panel{border:1px solid var(--line);border-radius:var(--radius)}'+playlistCss+channelsCss+'</style><button id="begin">Start keyboard check</button><main id="root"></main><script>'+s+'\n'+q+'</script>');
}
```
