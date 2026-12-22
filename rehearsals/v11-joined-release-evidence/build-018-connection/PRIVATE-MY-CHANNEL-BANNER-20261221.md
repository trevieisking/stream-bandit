# V11 My Channel full artwork

Private snapshot 71, one-account audience verified, source `1c89c0f113b98d10791efb582011e92622c635cf`, deployment `appgdep_6b29ab3b6af48191ba1fc705f5a3f49b`; rollback snapshot 70 `029351b3ddbd21f7ca1b56a3daf797031e7f4867`. Trev passed the snapshot 70 Playlists design.

The owner screenshot showed a shallow cover-cropped banner. My Channel now lays out the same authorized image at full width with its natural aspect ratio rather than cover cropping to the 5.5-rem strip. The existing bottom-left avatar remains a separate original-size circular overlay; no file or asset changed. Missing, failed and unapproved artwork retains the fallback. Other Channel pages, Playlists, private authorization and contents unchanged; no data or public change.

Three automated checks passed, and 21 other connected HTML routes were byte-identical. Desktop and 390px visuals in Chromium used fictional art with edge marks to check the full image and avatar. Owner signed-in browser review remains open. Screenshot supplied by user not copied here.

Reproduce from snapshot 70 using baseline/dist and a candidate; run build.mjs then CANDIDATE=/path/to/dist/server node --test channel.test.mjs. For the visual fixture, use a landscape sample and a separate avatar on the existing test asset path.

### full-banner.js
```js
function fullChannelBanner(item){
 const banner=make('div','','channel-banner v11-full-channel-banner');banner.dataset.cover='harbour';
 const image=addArtwork(banner,item.artwork,false);
 if(image){
  image.className='v11-channel-banner-image';image.loading='eager';
  image.style.position='static';image.style.inset='auto';image.style.width='100%';image.style.height='auto';image.style.objectFit='contain';
 }
 const avatar=make('span',(item.name||'S').slice(0,1),'v11-channel-banner-avatar');
 avatar.style.position='absolute';avatar.style.zIndex='1';addArtwork(avatar,item.avatar);
 // The shared image helper sets the image's container to relative. Keep the avatar pinned as before.
 avatar.style.position='absolute';banner.append(avatar);
 return banner;
}
```

### channel.css
```css
.channel-banner.v11-full-channel-banner{position:relative;display:block;overflow:hidden;padding:0;min-height:5.5rem;aspect-ratio:6/1}
.channel-banner.v11-full-channel-banner:has(> .v11-channel-banner-image:not([hidden])){aspect-ratio:auto;min-height:0}
.v11-channel-banner-image{display:block;width:100%;height:auto;aspect-ratio:auto 16/6;object-fit:contain}
.v11-channel-banner-image[hidden]{display:none}
.channel-banner .v11-channel-banner-avatar{position:absolute;inset-inline-start:.6rem;inset-block-end:.6rem}
```

### build.mjs
```js
import fs from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {Script} from 'node:vm';
const dir=resolve(process.argv[2]),file=n=>dir+'/'+n;
const {browseScript}=await import(pathToFileURL(file('account-script.mjs')));
const helper=fs.readFileSync(fileURLToPath(new URL('./full-banner.js',import.meta.url)),'utf8').trim();
const css=fs.readFileSync(fileURLToPath(new URL('./channel.css',import.meta.url)),'utf8').trim();
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
function swap(s,a,b){if(s.split(a).length!==2)throw Error(a);return s.replace(a,()=>b);}
let a=swap(browseScript,"img.src=value;node.append(img);","img.src=value;node.append(img);return img;");
a=swap(a," function myChannel(data){",helper+"\n function myChannel(data){");
a=swap(a,"const info=panel(bannerFor(profile,true),","const info=panel(fullChannelBanner(profile),");
new Script(a);
fs.writeFileSync(file('full-my-channel.mjs'),`export const channelScript=${JSON.stringify(a)};\nexport const channelHash=${JSON.stringify(hash(a))};\nexport const channelCss=${JSON.stringify(css)};\n`);
let c=fs.readFileSync(file('connected018.mjs'),'utf8');
c=swap(c,"import {playlistScript","import {channelScript,channelHash,channelCss} from './full-my-channel.mjs';\nimport {playlistScript");
c=swap(c,"browseScope==='playlists'?playlistScript:","browseScope==='my-channel'?channelScript:browseScope==='playlists'?playlistScript:");
c=swap(c,"browseScope==='playlists'?playlistHash:","browseScope==='my-channel'?channelHash:browseScope==='playlists'?playlistHash:");
c=swap(c,"browseScope==='playlists'?page.replace('</style>',()=>playlistCss+'</style>'):page;","browseScope==='playlists'?page.replace('</style>',()=>playlistCss+'</style>'):browseScope==='my-channel'?page.replace('</style>',()=>channelCss+'</style>'):page;");
fs.writeFileSync(file('connected018.mjs'),c);
```

### channel.test.mjs
```js
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {runInNewContext,Script} from 'node:vm';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const dir=resolve(process.env.CANDIDATE),imp=(root,name)=>import(pathToFileURL(root+'/'+name));
const {channelScript,channelCss}=await imp(dir,'full-my-channel.mjs');new Script(channelScript);
const {default:before}=await imp(resolve('baseline/dist/server'),'index.js'),{default:after}=await imp(dir,'index.js');
const {default:assets}=await imp(dir,'preview018-assets.mjs');
const host='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/',project='https://fixture.supabase.co';
const imagePrefix=project+'/storage/v1/object/public/stream-bandit-images/';
const make=(tag,textContent='',className='')=>({tag,textContent,className,children:[],style:{},dataset:{},handlers:{},append(...x){this.children.push(...x)},addEventListener(k,fn){this.handlers[k]=fn}});
const section=(a,b)=>channelScript.slice(channelScript.indexOf(a),channelScript.indexOf(b,channelScript.indexOf(a)));
const factory=runInNewContext(section('function addArtwork(','function movieLabels(')+section('function fullChannelBanner(','function myChannel(')+';fullChannelBanner',{make,project});
test('banner is natural-ratio and uncropped; same avatar image remains a separate bottom-left overlay',()=>{
 const b=factory({name:'Stream Bandit',artwork:imagePrefix+'banner.png',avatar:imagePrefix+'avatar.png'});
 const [bg,avatar]=b.children;
 assert.match(b.className,/v11-full-channel-banner/);
 assert.equal(bg.src,imagePrefix+'banner.png');assert.equal(bg.loading,'eager');assert.equal(bg.style.height,'auto');assert.equal(bg.style.width,'100%');assert.equal(bg.style.objectFit,'contain');assert.equal(bg.style.position,'static');
 assert.equal(avatar.children[0].src,imagePrefix+'avatar.png');assert.equal(avatar.style.position,'absolute');assert.equal(avatar.children[0].style.objectFit,'cover');
 assert.match(channelCss,/inset-inline-start:.6rem;inset-block-end:.6rem/);
});
test('missing, failed and unsupported banner URLs preserve the fallback without touching the avatar',()=>{
 const b=factory({name:'Stream Bandit',artwork:'https://example.invalid/elsewhere.png',avatar:imagePrefix+'avatar.png'});
 assert.equal(b.children.length,1);assert.equal(b.children[0].children[0].src,imagePrefix+'avatar.png');
 const failed=factory({name:'Stream Bandit',artwork:imagePrefix+'banner.png'});failed.children[0].handlers.error();
 assert.equal(failed.children[0].hidden,true);assert.equal(failed.children[1].textContent,'S');
 assert.match(channelCss,/:has\(> \.v11-channel-banner-image:not\(\[hidden\]\)\)/);
});
test('only protected My Channel changes; exact scripts match CSP',async()=>{
 const req=(name,owner=true)=>new Request(host+name,{headers:owner?{'oai-authenticated-user-id':'fictional'}:{}});
 const name='stream-bandit-my-channel-v11.0.001-build-018-test.html';
 assert.equal((await after.fetch(req(name,false))).status,401);
 const resp=await after.fetch(req(name));const b=await resp.text();assert(b.includes(channelScript));assert(b.includes(channelCss));
 for(const [,js] of b.matchAll(/<script>([\s\S]*?)<\/script>/g))assert(resp.headers.get('content-security-policy').includes("'sha256-"+createHash('sha256').update(js).digest('base64')+"'"));
 let count=0;for(const n of Object.keys(assets).filter(n=>n.endsWith('.html')&&n!==name)){
  const x=await before.fetch(req(n)),y=await after.fetch(req(n));assert.equal(x.status,y.status,n);assert.equal(x.headers.get('content-security-policy'),y.headers.get('content-security-policy'),n);assert.equal(await x.text(),await y.text(),n);count++;
 }assert.equal(count,21);
});
```

### make-visual.mjs
```js
import fs from 'node:fs';
const dir='../v11-private-upload-editor/site/.sites-checkout/dist/server';
const {default:site}=await import(dir+'/index.js');const {channelScript}=await import(dir+'/full-my-channel.mjs');
const response=await site.fetch(new Request('https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/stream-bandit-my-channel-v11.0.001-build-018-test.html',{headers:{'oai-authenticated-user-id':'fixture'}}));
const page=await response.text(), helper=channelScript.slice(channelScript.indexOf('function addArtwork('),channelScript.indexOf('function movieLabels('))+fs.readFileSync('full-banner.js','utf8');
const mock=`
const project=location.origin, root=document.getElementById('content');root.hidden=false;
const make=(tag,text='',cls='')=>{const n=document.createElement(tag);n.textContent=text;n.className=cls;return n;};
const panel=(...x)=>{const n=make('section','','panel');n.append(...x);return n;};
const dir=project+'/storage/v1/object/public/stream-bandit-images/';
const intro=make('section','','intro'),head=make('div');head.append(make('p','Creator / Channel','eyebrow'),make('h2','My Channel'),make('p','Fictional artwork for the layout check'));intro.append(head);
const profile={name:'Stream Bandit sample channel',artwork:dir+'banner.svg',avatar:dir+'avatar.svg'};
const grid=make('div','','queue-grid');grid.append(panel(fullChannelBanner(profile),make('h3',profile.name),make('p','Channel description')),panel(make('h3','Your extra channels'),make('p','Your playlists')));
root.replaceChildren(intro,grid);
`;
fs.writeFileSync('visual/dist/channel.html',page.replace(/<script[\s\S]*?<\/script>/g,'').replace('</body>','<script>'+mock+'\n'+helper+'\n</script></body>'));
```
