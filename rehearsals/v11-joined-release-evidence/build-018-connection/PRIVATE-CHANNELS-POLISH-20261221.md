# V11 Channels uses the approved Playlists layout

Verified private snapshot 72 with its one-account audience, source `51689bca0c21d699a7e934bca494fb4e41697500`, deployment `appgdep_6b29abfdf2dc81918dc805cb88a6c57f`, rollback snapshot 71 `1c89c0f113b98d10791efb582011e92622c635cf`. Trev passed My Channel on snapshot 71 and clarified this change is for the separate Channels page.

Channels adopts the same main panel, compact right-hand picker (above at phone widths), early Player 2 action, title filter and numbered poster rows as the approved Playlists page. The channel-specific cover, avatar and own/official/shared status remain. The picker retains the exact selected channel, Details keeps the filter on return, and Player 2 gets the same channel ID with no filter or order change. My Channel, Playlists and all 21 other connected pages are unchanged.

Four fixture groups passed for list switching, thumbnails/metadata path, unchanged queue target, empty lists and private route/CSP. Responsive CSS is shared byte-for-byte with the previously browser-checked playlist layout; this Channels view has not been reviewed in a signed-in browser. No real records or public settings changed.

Reproduce from snapshot 71 with baseline/dist and a candidate; run build.mjs then CANDIDATE=/path/to/dist/server node --test channels.test.mjs.

### build.mjs
```js
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {Script} from 'node:vm';
const dir=resolve(process.argv[2]),file=n=>dir+'/'+n;
const {playlistScript}=await import(pathToFileURL(file('playlist-polish.mjs')));
const {groupBrowseScript}=await import(pathToFileURL(file('group-title-filter.mjs')));
function swap(s,a,b){if(s.split(a).length!==2)throw Error(a);return s.replace(a,()=>b);}
const i=playlistScript.indexOf('function playlistView('),j=playlistScript.indexOf(' function groupBrowse(',i);
if(i<0||j<0)throw Error('Missing approved playlist component');
let component=playlistScript.slice(i,j);
component=component.replaceAll('playlistView','channelView').replaceAll('data.playlists','data.channels').replaceAll("'playlists'","'channels'").replaceAll('Browse playlists','Browse channels').replaceAll('Choose playlist','Choose channel').replaceAll('Untitled playlist','Untitled channel').replaceAll('No playlists yet','No channels yet').replaceAll('Your available playlists','Your available channels').replaceAll('Your playlist','Your channel').replaceAll('Shared playlist','Shared channel').replaceAll('This playlist','This channel').replaceAll('this playlist','this channel').replaceAll('Playlist titles','Channel titles');
component=swap(component,"lists.length===1?'playlist':'channels'","lists.length===1?'channel':'channels'");
component=swap(component,"intro('Group Play','Playlists','Pick a playlist to browse its titles or open the full queue.')","intro('Group Play','Channels','Pick a channel to browse its titles or open the full queue.')");
component=swap(component,"chosen.public?'Public playlist'","chosen.official?'Official channel'");
component=swap(component,"addArtwork(heroArt,chosen.artwork);",`addArtwork(heroArt,chosen.artwork,false);
  const avatar=make('span',name.slice(0,1),'v11-channels-avatar');addArtwork(avatar,chosen.avatar);avatar.style.position='absolute';heroArt.append(avatar);`);
component=swap(component,"make('div','','v11-playlist-cover')","make('div','','v11-playlist-cover v11-channels-cover')");
let a=swap(groupBrowseScript," function groupBrowse(data,kind){",component+"\n function groupBrowse(data,kind){");
a=swap(a,"channels:data=>groupBrowse(data,'channels')","channels:channelView");new Script(a);
const css='.v11-playlist-cover.v11-channels-cover{position:relative}.v11-channels-avatar{display:grid;place-items:center;position:absolute;bottom:.32rem;left:.32rem;width:2rem;height:2rem;z-index:1;border:2px solid #fff;border-radius:50%;overflow:hidden;background:#253769;color:white;font-size:1rem;font-weight:750}';
const hash="'sha256-"+createHash('sha256').update(a).digest('base64')+"'";
fs.writeFileSync(file('channels-polish.mjs'),`export const channelsScript=${JSON.stringify(a)};\nexport const channelsHash=${JSON.stringify(hash)};\nexport const channelsCss=${JSON.stringify(css)};\n`);
let c=fs.readFileSync(file('connected018.mjs'),'utf8');
c=swap(c,"import {playlistScript","import {channelsScript,channelsHash,channelsCss} from './channels-polish.mjs';\nimport {playlistScript");
c=swap(c,"['channels','collections'].includes(browseScope)?groupBrowseScript:","browseScope==='channels'?channelsScript:browseScope==='collections'?groupBrowseScript:");
c=swap(c,"['channels','collections'].includes(browseScope)?groupBrowseHash:","browseScope==='channels'?channelsHash:browseScope==='collections'?groupBrowseHash:");
c=swap(c,"browseScope==='playlists'?page.replace('</style>',()=>playlistCss+'</style>'):","['playlists','channels'].includes(browseScope)?page.replace('</style>',()=>playlistCss+(browseScope==='channels'?channelsCss:'')+'</style>'):");
fs.writeFileSync(file('connected018.mjs'),c);
```

### channels.test.mjs
```js
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {runInNewContext,Script} from 'node:vm';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const dir=resolve(process.env.CANDIDATE),imp=(root,name)=>import(pathToFileURL(root+'/'+name));
const {channelsScript,channelsCss}=await imp(dir,'channels-polish.mjs');
const {playlistCss}=await imp(dir,'playlist-polish.mjs');new Script(channelsScript);
const {default:before}=await imp(resolve('baseline/dist/server'),'index.js'),{default:after}=await imp(dir,'index.js');
const {default:assets}=await imp(dir,'preview018-assets.mjs');
const base='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/';
const ids=['11111111-1111-1111-1111-111111111111','22222222-2222-2222-2222-222222222222'];
const groups=[{id:'33333333-3333-3333-3333-333333333333',name:'Friday favourites',own:true,description:'Screening picks',items:[ids[1],ids[0]]},{id:'44444444-4444-4444-4444-444444444444',name:'Afternoon',items:[ids[0]]}];
function make(tag,textContent='',className=''){return {tag,textContent,className,children:[],style:{},attrs:{},value:'',handlers:{},append(...x){this.children.push(...x)},replaceChildren(...x){this.children=x},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,fn){this.handlers[k]=fn},focus(){this.focused=true;}}}
const walk=n=>[n,...n.children.flatMap(walk)],panel=(...x)=>{const n=make('section');n.append(...x);return n;};
const page=(name,p={})=>'stream-bandit-'+name+'-v11.0.001-build-018-test.html?'+new URLSearchParams(p);
function fixture(inside='',data={channels:groups,movies:[{id:ids[0],title:'Morning train',genres:['Drama'],year:'2026',runtime:'1h 30m'},{id:ids[1],title:'After the rain',genres:['Family'],year:'2025',runtime:'22m'}]}){
 const root=make('main'),location={search:'?'+new URLSearchParams({id:groups[0].id,inside})};
 const history={replaceState(_a,_b,href){location.search=new URL(href,base).search;}};
 const script=channelsScript.slice(channelsScript.indexOf('function channelView('),channelsScript.indexOf(' function groupBrowse('))+'\n;channelView(data);';
 const link=(label,href,cls)=>Object.assign(make('a',label,cls??'button'),{href});
 runInNewContext(script,{root,history,location,URLSearchParams,data,make,panel,page,link,norm:s=>s.toLowerCase(),insideFilter:p=>p.get('inside')??'',intro:(_x,t)=>make('h2',t),
 button:(txt,fn)=>Object.assign(make('button',txt),{click:fn}),addArtwork:()=>{},queueLink:(k,p)=>link('Open in Player 2',page('queue',{source:k,group:p.id}))});
 return {root,location};
}
test('main channel appears first and its compact picker can switch by native select',()=>{
 const f=fixture(),grid=f.root.children[1];assert.equal(grid.children[0].className,'v11-playlist-main');assert.equal(grid.children[1].tag,'aside');
 const nodes=walk(grid);assert(nodes.some(x=>x.textContent==='Friday favourites'&&x.tag==='h3'));
 const select=nodes.find(x=>x.tag==='select');assert.equal(select.children.length,2);assert.equal(select.value,groups[0].id);
 select.value=groups[1].id;select.handlers.change();assert(walk(grid).some(x=>x.textContent==='Afternoon'&&x.tag==='h3'));
 assert(walk(grid).some(x=>x.textContent==='Morning train'));assert(!walk(grid).some(x=>x.textContent==='After the rain'));
});
test('title rows retain order, filter, metadata and full Player 2 target above the fold',()=>{
 const f=fixture('family'),nodes=walk(f.root),hero=nodes.find(x=>x.className==='v11-playlist-hero');
 assert(walk(hero).some(x=>x.textContent==='Open in Player 2'&&x.href.endsWith('source=channels&group='+groups[0].id)));
 const matches=nodes.filter(x=>x.className==='v11-playlist-track');assert.equal(matches.length,1);
 assert(matches[0].href.includes(ids[1]));assert(matches[0].href.endsWith('inside=family'));assert(walk(matches[0]).some(x=>x.textContent==='22m'));
 nodes.find(x=>x.textContent==='Clear').click();const newRows=walk(f.root).filter(x=>x.className==='v11-playlist-track');
 assert(newRows[0].href.includes(ids[1]));assert(newRows[1].href.includes(ids[0]));
 assert(!new URLSearchParams(f.location.search).has('inside'));
});
test('empty channels show a helpful state and do not show a queue button',()=>{
 const f=fixture('',{channels:[],movies:[]});
 assert(walk(f.root).some(x=>x.textContent==='No channels yet'));assert(!walk(f.root).some(x=>x.textContent==='Open in Player 2'));
});
test('only Channels changes; guest, CSP and all 21 other connected routes retain exact contents',async()=>{
 const req=(name,owner=true)=>new Request(base+name,{headers:owner?{'oai-authenticated-user-id':'fictional'}:{}});
 const name='stream-bandit-channels-v11.0.001-build-018-test.html';
 assert.equal((await after.fetch(req(name,false))).status,401);
 const r=await after.fetch(req(name));const html=await r.text();assert(html.includes(channelsScript));assert(html.includes(playlistCss));assert(html.includes(channelsCss));assert(playlistCss.includes('grid-row:1'));
 for(const [,js] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))assert(r.headers.get('content-security-policy').includes("'sha256-"+createHash('sha256').update(js).digest('base64')+"'"));
 let count=0;for(const n of Object.keys(assets).filter(n=>n.endsWith('.html')&&n!==name)){
  const a=await before.fetch(req(n)),b=await after.fetch(req(n));assert.equal(a.status,b.status,n);assert.equal(a.headers.get('content-security-policy'),b.headers.get('content-security-policy'),n);assert.equal(await a.text(),await b.text(),n);count++;
 }
 assert.equal(count,21);
});
```
