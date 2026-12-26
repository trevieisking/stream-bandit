import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';
const runtimes=Object.fromEntries(await Promise.all(['studio','playlist','group','library'].map(async k=>[k,JSON.parse(await readFile(new URL('./runtime-'+k+'.json',import.meta.url),'utf8'))])));
for(const [key,v] of Object.entries(runtimes)){assert.equal(createHash('sha256').update(v.script).digest('hex'),v.sha);assert.equal("'sha256-"+createHash('sha256').update(v.script).digest('base64')+"'",v.csp);assert.doesNotMatch(v.script,/sb_secret_|serviceKey|service_role|trevieisking|gmail\.com|Scream 7|Pearl Harbor|Doctor Strange/i);console.log('Exact current source runtime',key,v.sha);}
const id=n=>n.repeat(8)+'-'+n.repeat(4)+'-4111-8111-'+n.repeat(12),ids=['1','2','3'].map(id),p=id('4'),group=id('5'),block=id('6'),stamp='a'.repeat(64);
const player='/stream-bandit-player-v11.0.001-build-018-test.html',visitor='/stream-bandit-site-preview-v11.0.001-build-018-test.html';
const headers={font:124,contrast:2,motion:true,sound:350};
const fixture=(route,kind)=>`<script>
const route=${JSON.stringify(route)},kind=${JSON.stringify(kind)},p=${JSON.stringify(p)},blockId=${JSON.stringify(block)},groupId=${JSON.stringify(group)},stamp=${JSON.stringify(stamp)},ids=${JSON.stringify(ids)},prefs=${JSON.stringify(headers)};
const items=ids.map((id,i)=>({id,title:'Fictional title '+String.fromCharCode(65+i),privateUpload:route!=='library'&&i===1}));
const media={blockId,type:'draft-'+kind,id:groupId,title:'Fictional private group',items};let activeId=null;
const fixtureMode=()=>sessionStorage.getItem('fixture-mode')||'normal';
const fixtureState={clock:{},attempts:{},calls:[],blocked:false,attached:{},checks:0,comfortReads:0,volumes:[],grantCounts:{},external:[]};window.fixtureState=fixtureState;
function response(scope){const bid=scope==='studio'?blockId:groupId;return {ok:true,draftId:groupId,revision:2,id:groupId,kind,stamp,groupType:'draft-'+kind,expectedCount:3,blocks:[{blockId:bid,items}],queue:items,unchecked:0};}
const withdrawn=()=>fixtureMode()==='withdraw'&&fixtureState.grantCounts[1]>0;
window.fetch=async function(u,o={}){let v;try{v=JSON.parse(o.body)}catch{};const path=new URL(u,location.href).pathname;
 if(path.endsWith('/accessibility-preferences')){fixtureState.comfortReads++;return Response.json({ok:true,revision:1,preferences:prefs});}
 if(path.endsWith('/private-studio-sites')&&route==='studio'){
 if(v.pageId!==p)return Response.json({ok:false},{status:403});
 if(v.action==='page-view'){fixtureState.checks++;return Response.json({ok:true,page:{id:p,title:'Fictional saved page',revision:withdrawn()?3:2,mode:'video',forms:[],blocks:[{id:blockId,type:'draft-'+kind,sourceId:groupId}],media:[media]}});}
 if(v.action==='playback-check'&&v.blockId===blockId&&v.revision===2)return Response.json(response('studio'));
 }
 if((path.endsWith('/private-mixed-playlist-draft')&&route==='playlist'||path.endsWith('/private-creator-groups')&&route==='group')&&['playback-check','playback-scope'].includes(v?.action)){
  if(route==='playlist'&&(v.draftId!==groupId||v.revision!==2)||route==='group'&&(v.id!==groupId||v.stamp!==stamp||v.kind!==kind)||JSON.stringify(v.order)!==JSON.stringify(ids))return Response.json({ok:false},{status:403});
  if(v.action==='playback-scope')fixtureState.checks++;return Response.json(withdrawn()?{...response(route),unchecked:1}:response(route));
 }
 if(path.endsWith('/sb-v11-library-read')&&route==='library')return Response.json({ok:true,items,next:null});
 if(path.endsWith('/sb-v11-owner-upload')||path.endsWith('/sb-v11-title-playback')){
 const item=items.find(m=>m.id===v?.id);if(!item||item.privateUpload!==path.endsWith('/sb-v11-owner-upload'))return Response.json({ok:false},{status:403});
 fixtureState.calls.push({action:v.action,id:item.id,privateUpload:item.privateUpload});const n=items.indexOf(item)+1;
 if(v.action==='info')return Response.json({ok:true,id:item.id,title:item.title,duration:3,rehearsal:false,privateUpload:item.privateUpload});
 if(v.action==='play'){if(fixtureMode()==='deny'&&item.id===items[1].id)return Response.json({ok:false},{status:403});activeId=item.id;const count=fixtureState.grantCounts[n]=(fixtureState.grantCounts[n]||0)+1;return Response.json({ok:true,id:item.id,title:item.title,duration:3,rehearsal:false,privateUpload:item.privateUpload,stream:'https://stream.mux.com/fixture-'+n+'.m3u8?token=a.b.'+count,expires:Math.floor(Date.now()/1000)+((fixtureMode()==='renew'&&n===1&&count===1)?22:120)});}
 }
 return Response.json({ok:false},{status:404});};
const nativePlay=HTMLMediaElement.prototype.play;
HTMLMediaElement.prototype.play=function(){const n=items.findIndex(x=>x.id===activeId)+1;fixtureState.attempts[n]=(fixtureState.attempts[n]||0)+1;fixtureState.volumes.push(this.volume);if(fixtureMode()==='block'&&n===2&&!fixtureState.blocked){fixtureState.blocked=true;return Promise.reject(new DOMException('Fixture autoplay policy','NotAllowedError'));}return nativePlay.call(this).catch(e=>{fixtureState.nativePlayError={name:e.name,message:e.message,src:this.currentSrc,readyState:this.readyState,networkState:this.networkState,mediaError:this.error?.code};throw e;});};
class FixtureHls{static version='1.7.5';static isSupported(){return true;}static DefaultConfig={loader:class{}};static Events={MEDIA_ATTACHED:'attached',MANIFEST_PARSED:'manifest',ERROR:'error'};
constructor(){this.handlers={};this.levels=[];}on(e,fn){this.handlers[e]=fn;}attachMedia(media){this.media=media;this.handlers.attached?.();}
loadSource(url){const n=Number(new URL(url).pathname.match(/fixture-([123])/)?.[1]);if(!n||activeId!==items[n-1].id)throw Error('fictional source mismatch');const m=this.media;
fixtureState.attached[n]=(fixtureState.attached[n]||0)+1;
m.addEventListener('timeupdate',()=>{if(m.currentTime>=.25)fixtureState.clock[n]=Math.max(fixtureState.clock[n]||0,m.currentTime);});
m.addEventListener('loadedmetadata',()=>{this.handlers.manifest?.();},{once:true});m.src='/'+['a','b','c'][n-1]+'.webm';m.load();this.handlers.manifest?.();}
destroy(){this.handlers={};}}
window.Hls=FixtureHls;
</script>`;
const films=new Map(await Promise.all(['a','b','c'].map(async n=>['/'+n+'.webm',await readFile(new URL('./'+n+'.webm',import.meta.url))])));
const srv=createServer((req,res)=>{
 const u=new URL(req.url,'http://127.0.0.1'),path=u.pathname;
 if(path===player){const source=u.searchParams.get('source'),route=source==='studio-group'?'studio':source==='private-playlist-draft'?'playlist':source==='private-creator-group'?'group':'library',kind=u.searchParams.get('kind')??(route==='playlist'?'playlist':u.searchParams.get('studioBlock')===block?'channel':'channel');const effectiveKind=route==='studio'?(u.searchParams.get('studioPage')===p?'channel':'channel'):kind;
 // Studio fixture type is selected by its exact block ID, with no extra player query keys.
 const selectedKind=route==='studio'?(u.searchParams.get('studioBlock')===id('7')?'playlist':u.searchParams.get('studioBlock')===id('8')?'collection':'channel'):effectiveKind;
 const actualFixture=fixture(route,selectedKind).replace('blockId='+JSON.stringify(block),'blockId='+JSON.stringify(u.searchParams.get('studioBlock')??block));
 res.setHeader('Content-Type','text/html');res.end('<!doctype html><html><head><meta charset="utf-8">'+actualFixture+'</head><body data-view="player"><aside id="rail"></aside><header><button id="menu" type="button">Menu</button><a id="v11-account-link">Account</a></header><button id="scrim" hidden>Close navigation</button><main id="content" hidden></main><div id="v11-player-config" data-auth-project="https://fixture.invalid" data-auth-key="sb_publishable_fixture"></div><script src="/runtime-'+route+'.js"></script></body></html>');}
 else if(path===visitor||/stream-bandit-(playlists|channels|collections|queue)-v11/.test(path)){res.setHeader('Content-Type','text/html');res.end('<main>Exact fictional return target</main>');}
 else if(/^\/runtime-(studio|playlist|group|library)\.js$/.test(path)){res.setHeader('Content-Type','text/javascript');res.end(runtimes[path.slice(9,-3)].script);}
 else if(films.has(path)){const data=films.get(path);res.setHeader('Content-Type','video/webm');res.setHeader('Accept-Ranges','bytes');const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'');if(range){const start=Number(range[1]),end=Math.min(data.length-1,range[2]?Number(range[2]):data.length-1);if(start>=data.length){res.writeHead(416);res.end();return;}res.statusCode=206;res.setHeader('Content-Range',`bytes ${start}-${end}/${data.length}`);res.setHeader('Content-Length',end-start+1);res.end(data.subarray(start,end+1));}else{res.setHeader('Content-Length',data.length);res.end(data);}}
 else{res.statusCode=404;res.end();}
});
await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));const local='http://127.0.0.1:'+srv.address().port;
const browser=await chromium.launch({headless:true,args:['--autoplay-policy=no-user-gesture-required']});
function params(route,kind){const q={id:ids[0],list:ids.join(','),play:'1'};if(route==='studio')return {...q,source:'studio-group',studioPage:p,studioBlock:kind==='playlist'?id('7'):kind==='collection'?id('8'):block,studioRevision:'2'};if(route==='playlist')return {...q,source:'private-playlist-draft',draft:group,legacy:'none',draftRevision:'2'};if(route==='group')return {...q,source:'private-creator-group',kind,group,stamp};return {...q,source:'library'};}
async function run(route,kind,mode,fn){
 const ctx=await browser.newContext();const external=[],errors=[];
 await ctx.route('**/*',route=>{if(new URL(route.request().url()).origin===local)return route.continue();external.push(new URL(route.request().url()).origin);return route.abort();});
 await ctx.addInitScript(({mode})=>{sessionStorage.setItem('fixture-mode',mode);sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));},{mode});
 const page=await ctx.newPage();page.on('pageerror',e=>errors.push(String(e)));
 try{await page.goto(local+player+'?'+new URLSearchParams(params(route,kind)));await fn(page,route,kind);assert.deepEqual(external,[]);assert.deepEqual(errors,[]);console.log('PASS',route,kind,mode);}
 catch(e){console.error('fixture',route,kind,mode,'URL',page.url(),'body',(await page.locator('body').innerText()).slice(0,2000),'state',await page.evaluate(()=>window.fixtureState),'errors',errors,'external',external);throw e;}finally{await ctx.close();}
}
const clock=(page,n)=>page.waitForFunction(n=>(window.fixtureState.clock[n]||0)>.6,n,{timeout:15000});
async function exactBack(page,route,kind){const link=page.getByRole('link',{name:/Back to (saved page|private playlist|private group|original queue)/i});assert.equal(await link.count(),1);const t=new URL(await link.getAttribute('href'),local+player);
 if(route==='studio'){assert.equal(t.pathname,visitor);assert.equal(t.searchParams.get('mode'),'account-pages');assert.equal(t.searchParams.get('page'),p);}
 else if(route==='playlist'){assert.match(t.pathname,/stream-bandit-playlists-/);assert.equal(t.searchParams.get('privateDraft'),group);}
 else if(route==='group'){assert.match(t.pathname,new RegExp('stream-bandit-'+(kind==='channel'?'channels':'collections')+'-'));assert.equal(t.searchParams.get('privateGroup'),group);}
 else {assert.match(t.pathname,/stream-bandit-queue-/);assert.equal(t.searchParams.get('source'),'library');assert.equal(t.searchParams.get('list'),ids.join(','));}
}
async function final(page,r,k){await page.getByText('End of queue. Playback stopped.',{exact:true}).waitFor({timeout:15000});assert.equal(new URL(page.url()).searchParams.get('id'),ids[2]);assert.equal(await page.locator('video').evaluate(v=>v.paused),true);const state=await page.evaluate(()=>window.fixtureState);assert.ok(state.comfortReads>=1);assert.ok(state.volumes.every(v=>v===1));assert.deepEqual(state.attached,{1:1,2:1,3:1});await exactBack(page,r,k);}
try{
 for(const [r,k] of [['studio','channel'],['studio','collection'],['studio','playlist'],['playlist','playlist'],['group','channel'],['group','collection'],['library','playlist']])await run(r,k,'normal',async(page,r,k)=>{await clock(page,1);await clock(page,2);await clock(page,3);await final(page,r,k);});
 await run('studio','playlist','block',async(page,r,k)=>{await clock(page,1);await page.getByText('Press Play to continue this title.',{exact:true}).waitFor({timeout:15000});assert.equal(new URL(page.url()).searchParams.get('id'),ids[1]);const state=await page.evaluate(()=>window.fixtureState);assert.equal(state.attempts[2],1);assert.equal(state.clock[2]??0,0);await page.locator('#singlePlay').click();await clock(page,2);await clock(page,3);await final(page,r,k);});
 await run('playlist','playlist','deny',async(page,r,k)=>{await clock(page,1);await page.getByText('This Stream Bandit account is not authorized for this private title.',{exact:true}).waitFor({timeout:15000});assert.equal(new URL(page.url()).searchParams.get('id'),ids[1]);const d=await page.evaluate(()=>window.fixtureState);assert.equal(d.clock[2]??0,0);assert.ok(!d.calls.some(x=>x.id===ids[2]));await exactBack(page,r,k);});
 await run('group','channel','renew',async(page,r,k)=>{await clock(page,1);await page.waitForFunction(()=>window.fixtureState.grantCounts[1]===2,null,{timeout:5000});await clock(page,2);await clock(page,3);await final(page,r,k);const d=await page.evaluate(()=>window.fixtureState);assert.equal(d.grantCounts[1],2);assert.equal(d.attached[1],1);});
 await run('studio','channel','withdraw',async(page,r,k)=>{await page.getByText('The saved group or its access changed. Return to the saved page.',{exact:true}).waitFor({timeout:15000});const d=await page.evaluate(()=>window.fixtureState);assert.equal(d.grantCounts[1],1);assert.equal(d.attached[1]??0,0);assert.ok(!d.calls.some(x=>x.id===ids[1]));await exactBack(page,r,k);});
}finally{await browser.close();await new Promise(ok=>srv.close(ok));}
