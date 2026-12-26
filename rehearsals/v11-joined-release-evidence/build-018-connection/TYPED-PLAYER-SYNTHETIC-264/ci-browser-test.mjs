import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';
const runtime=await readFile(new URL('./player-runtime.js',import.meta.url),'utf8');
assert.equal(createHash('sha256').update(runtime).digest('hex'),'cf46f7427cdd21490b4fb068dff7ef6f50967c6403945423f6ac73e6219117af');
assert.doesNotMatch(runtime,/sb_secret_|serviceKey|service_role|trevieisking|gmail\.com|Scream 7|Pearl Harbor|Doctor Strange/i);
const id=n=>n.repeat(8)+'-'+n.repeat(4)+'-4111-8111-'+n.repeat(12),ids=['1'].map(id),p=id('4'),block=id('6'),group=ids[0];
const items=ids.map((id,i)=>({id,title:'Fictional title '+String.fromCharCode(65+i),privateUpload:true}));
const player='/stream-bandit-player-v11.0.001-build-018-test.html',visitor='/stream-bandit-site-preview-v11.0.001-build-018-test.html';
const fixture=`<script>
const p=${JSON.stringify(p)},blockId=${JSON.stringify(block)},groupId=${JSON.stringify(group)},items=${JSON.stringify(items)};
const media={blockId,type:'draft-video',id:groupId,title:items[0].title,items};let activeId=null;
const fixtureMode=()=>sessionStorage.getItem('fixture-mode')||'normal';
const fixtureState={clock:{},attempts:{},calls:[],blocked:false,reads:0,attached:0};window.fixtureState=fixtureState;
window.fetch=async function(u,o={}){let v;try{v=JSON.parse(o.body)}catch{};const path=new URL(u,location.href).pathname;
 if(path.endsWith('/accessibility-preferences'))return Response.json({ok:true,revision:1,preferences:{font:100,contrast:0,motion:false,sound:100}});
 if(path.endsWith('/private-studio-sites')){
 if(v.action==='page-view'){fixtureState.reads++;if(fixtureMode()==='before'&&fixtureState.reads>=3||fixtureMode()==='after'&&fixtureState.calls.some(c=>c.action==='play')||fixtureMode()==='renew'&&fixtureState.attached>0)return Response.json({ok:false},{status:409});return Response.json({ok:true,page:{id:p,title:'Fictional saved page',revision:2,mode:'video',forms:[],blocks:[{id:blockId,type:'draft-video',sourceId:groupId}],media:[media]}});}
 if(v.action==='playback-check'&&v.pageId===p&&v.blockId===blockId&&v.revision===2)return Response.json({ok:true,groupType:'draft-video',expectedCount:1,blocks:[{blockId,items}],queue:items,unchecked:0});
 }
 if(path.endsWith('/sb-v11-title-playback')||path.endsWith('/sb-v11-media-source-read'))throw Error('unexpected fallback');
 if(path.endsWith('/sb-v11-owner-upload')){
 const item=items.find(m=>m.id===v?.id);if(!item||item.privateUpload!==path.endsWith('/sb-v11-owner-upload'))return Response.json({ok:false},{status:403});
 fixtureState.calls.push({action:v.action,id:item.id,privateUpload:item.privateUpload});
 if(v.action==='info')return Response.json({ok:true,id:item.id,title:item.title,duration:3,rehearsal:false,privateUpload:item.privateUpload});
 if(v.action==='play'){if(fixtureMode()==='deny')return Response.json({ok:false},{status:403});activeId=item.id;return Response.json({ok:true,id:item.id,title:item.title,duration:3,rehearsal:false,privateUpload:item.privateUpload,stream:'https://stream.mux.com/fixture-'+(items.indexOf(item)+1)+'.m3u8?token=a.b.c',expires:Math.floor(Date.now()/1000)+(fixtureMode()==='renew'?22:120)});}
 }
 return Response.json({ok:false},{status:404});};
const nativePlay=HTMLMediaElement.prototype.play;
HTMLMediaElement.prototype.play=function(){const n=items.findIndex(x=>x.id===activeId)+1;fixtureState.attempts[n]=(fixtureState.attempts[n]||0)+1;if(fixtureMode()==='block'&&n===1&&!fixtureState.blocked){fixtureState.blocked=true;return Promise.reject(new DOMException('Fixture autoplay policy','NotAllowedError'));}return nativePlay.call(this).catch(e=>{fixtureState.nativePlayError={name:e.name,message:e.message,src:this.currentSrc,readyState:this.readyState,networkState:this.networkState,mediaError:this.error?.code};throw e;});};
class FixtureHls{static version='1.7.5';static isSupported(){return true;}static DefaultConfig={loader:class{}};static Events={MEDIA_ATTACHED:'attached',MANIFEST_PARSED:'manifest',ERROR:'error'};
constructor(){this.handlers={};this.levels=[];}on(e,fn){this.handlers[e]=fn;}attachMedia(media){this.media=media;this.handlers.attached?.();}
loadSource(url){const n=Number(new URL(url).pathname.match(/fixture-([123])/)?.[1]);if(!n||activeId!==items[n-1].id)throw Error('fictional source mismatch');fixtureState.attached++;const m=this.media;
m.addEventListener('timeupdate',()=>{if(m.currentTime>=.25)fixtureState.clock[n]=Math.max(fixtureState.clock[n]||0,m.currentTime);});
m.addEventListener('loadedmetadata',()=>{this.handlers.manifest?.();},{once:true});m.src='/'+['a','b','c'][n-1]+'.webm';m.load();this.handlers.manifest?.();}
destroy(){this.handlers={};}}
window.Hls=FixtureHls;
</script>`;
const pageHtml='<!doctype html><html><head><meta charset="utf-8">'+fixture+'</head><body data-view="player"><aside id="rail"></aside><header><button id="menu" type="button">Menu</button><a id="v11-account-link">Account</a></header><button id="scrim" hidden>Close navigation</button><main id="content" hidden></main><div id="v11-player-config" data-auth-project="https://fixture.invalid" data-auth-key="sb_publishable_fixture"></div><script src="/player-runtime.js"></script></body></html>';
const films=new Map(await Promise.all(['a','b','c'].map(async n=>['/'+n+'.webm',await readFile(new URL('./'+n+'.webm',import.meta.url))])));
const srv=createServer((req,res)=>{
 const path=new URL(req.url,'http://127.0.0.1').pathname;
 if(path===player){res.setHeader('Content-Type','text/html');res.end(pageHtml);}
 else if(path===visitor){res.setHeader('Content-Type','text/html');res.end('<main>Exact fictional saved page</main>');}
 else if(path==='/player-runtime.js'){res.setHeader('Content-Type','text/javascript');res.end(runtime);}
 else if(films.has(path)){const data=films.get(path);res.setHeader('Content-Type','video/webm');res.setHeader('Accept-Ranges','bytes');const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'');if(range){const start=Number(range[1]),end=Math.min(data.length-1,range[2]?Number(range[2]):data.length-1);if(start>=data.length){res.writeHead(416);res.end();return;}res.statusCode=206;res.setHeader('Content-Range',`bytes ${start}-${end}/${data.length}`);res.setHeader('Content-Length',end-start+1);res.end(data.subarray(start,end+1));}else{res.setHeader('Content-Length',data.length);res.end(data);}}
 else{res.statusCode=404;res.end();}
});
await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));
const local='http://127.0.0.1:'+srv.address().port,params=new URLSearchParams({source:'studio-video',id:ids[0],studioPage:p,studioBlock:block,studioRevision:'2',play:'1'}),url=local+player+'?'+params;
const browser=await chromium.launch({headless:true,args:['--autoplay-policy=no-user-gesture-required']});
async function run(mode,fn){
 const ctx=await browser.newContext();const external=[],errors=[];
 await ctx.route('**/*',route=>{if(new URL(route.request().url()).origin===local)return route.continue();external.push(new URL(route.request().url()).origin);return route.abort();});
 await ctx.addInitScript(({mode})=>{sessionStorage.setItem('fixture-mode',mode);sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));},{mode});
 const page=await ctx.newPage();page.on('pageerror',e=>errors.push(String(e)));
 try{await page.goto(url);await fn(page);assert.deepEqual(external,[]);assert.deepEqual(errors,[]);}catch(e){console.error('fixture',mode,'URL',page.url(),'body',(await page.locator('body').innerText()).slice(0,1800),'state',await page.evaluate(()=>window.fixtureState),'page errors',errors,'network',external);throw e;}finally{await ctx.close();}
}
async function clock(page,n){await page.waitForFunction(n=>(window.fixtureState.clock[n]||0)>.6,n,{timeout:15000});}
async function exactBack(page){const link=page.getByRole('link',{name:'Back to saved page',exact:false});assert.equal(await link.count(),1);const t=new URL(await link.getAttribute('href'),local+player);assert.equal(t.pathname,visitor);assert.equal(t.searchParams.get('mode'),'account-pages');assert.equal(t.searchParams.get('page'),p);}

try{
 await run('normal',async page=>{await clock(page,1);await page.getByText('Playback complete.',{exact:true}).waitFor({timeout:15000});assert.equal(await page.locator('video').evaluate(v=>v.paused),true);assert.equal(await page.getByRole('heading',{name:'Up next',exact:true}).count(),0);await exactBack(page);const state=await page.evaluate(()=>window.fixtureState);assert.equal(state.calls.filter(c=>c.action==='play').length,1);assert.equal(state.attached,1);console.log('PASS decoded private single clock, stop, no queue, exact Back');});
 await run('block',async page=>{await page.getByText('Press Play to continue this title.',{exact:true}).waitFor({timeout:15000});const state=await page.evaluate(()=>window.fixtureState);assert.equal(state.attempts[1],1);assert.equal(state.clock[1]??0,0);await page.locator('#singlePlay').click();await clock(page,1);await page.getByText('Playback complete.',{exact:true}).waitFor({timeout:15000});await exactBack(page);console.log('PASS autoplay refusal stays on same video and explicit Play advances clock');});
 await run('before',async page=>{await page.getByText('The saved video placement or access changed. Return to the saved page.',{exact:true}).waitFor({timeout:15000});const state=await page.evaluate(()=>window.fixtureState);assert.equal(state.calls.filter(c=>c.action==='play').length,0);assert.equal(state.attached,0);await exactBack(page);console.log('PASS stale scope before grant never calls play');});
 await run('after',async page=>{await page.getByText('The saved video placement or access changed. Return to the saved page.',{exact:true}).waitFor({timeout:15000});const state=await page.evaluate(()=>window.fixtureState);assert.equal(state.calls.filter(c=>c.action==='play').length,1);assert.equal(state.attached,0);await exactBack(page);console.log('PASS stale placement after grant never attaches signed media');});
 await run('renew',async page=>{await clock(page,1);await page.getByText('The saved video placement or access changed. Return to the saved page.',{exact:true}).waitFor({timeout:15000});const state=await page.evaluate(()=>window.fixtureState);assert.equal(state.calls.filter(c=>c.action==='play').length,1);assert.equal(state.attached,1);assert.equal(await page.locator('video').evaluate(v=>v.paused),true);await exactBack(page);console.log('PASS renewal detects lost exact placement and stops without another grant');});
 await run('deny',async page=>{await page.getByText('This Stream Bandit account is not authorized for this private title.',{exact:true}).waitFor({timeout:15000});const state=await page.evaluate(()=>window.fixtureState);assert.equal(state.attached,0);await exactBack(page);console.log('PASS denied grant never attaches media or falls back');});
}finally{await browser.close();await new Promise(ok=>srv.close(ok));}
