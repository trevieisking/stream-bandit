import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';
const studioGroupPlayer=(await readFile(new URL('./player-runtime.js',import.meta.url),'utf8')).replace("const kinds=['draft-channel','draft-collection'];","const kinds=['draft-channel','draft-collection','draft-playlist'];").replace("if(d?.ok!==true||!kinds.includes(d.groupType)||","if(d?.ok!==true||!kinds.includes(d.groupType)||d.groupType==='draft-playlist'&&scope.ids.length>50||");
assert.equal(createHash('sha256').update(studioGroupPlayer).digest('hex'),'f6596c48f7630e78a85559a73f4ab57178c0b597a6f197cf8035168395174e18');
const parser=studioGroupPlayer.slice(studioGroupPlayer.indexOf('function parseStudioGroupParams('),studioGroupPlayer.indexOf('\nfunction exactStudioGroupQueue('));
await writeFile(new URL('./studio-group-player018.mjs',import.meta.url),'export const studioGroupPlayer='+JSON.stringify(studioGroupPlayer)+';\nexport '+parser+'\n');
const {privatePlaylistPlayer}=await import('./private-playlist-player018.mjs');
assert.equal(createHash('sha256').update(privatePlaylistPlayer).digest('hex'),'0fef228978f4a0554308e38e417b57bd600adca4494911c2195947b81619ffe7');
const {privateCreatorGroupPlayer:runtime}=await import('./private-creator-group-player018.mjs');
assert.equal(createHash('sha256').update(runtime).digest('hex'),'d03b52a29c6a8dd5694418016bbc7e079c2321c8d4c2c90b34fc6fa153571420');
assert.doesNotMatch(runtime,/sb_secret_|serviceKey|service_role|trevieisking|gmail\.com|Scream 7|Pearl Harbor|Doctor Strange/i);
const id=n=>n.repeat(8)+'-'+n.repeat(4)+'-4111-8111-'+n.repeat(12),ids=['1','2','3'].map(id),p=id('4'),block=id('6'),group=id('5');
const items=ids.map((id,i)=>({id,title:'Fictional title '+String.fromCharCode(65+i),privateUpload:i===1}));
const player='/stream-bandit-player-v11.0.001-build-018-test.html',visitor='/stream-bandit-channels-v11.0.001-build-018-test.html',collection='/stream-bandit-collections-v11.0.001-build-018-test.html';
const fixture=`<script>
const p=${JSON.stringify(p)},blockId=${JSON.stringify(block)},groupId=${JSON.stringify(group)},items=${JSON.stringify(items)};
let activeId=null;
const fixtureMode=()=>sessionStorage.getItem('fixture-mode')||'normal',groupKind=()=>sessionStorage.getItem('fixture-kind')||'channel',stamp='a'.repeat(64);
const fixtureState={clock:{},attempts:{},calls:[],blocked:false};window.fixtureState=fixtureState;
window.fetch=async function(u,o={}){let v;try{v=JSON.parse(o.body)}catch{};const path=new URL(u,location.href).pathname;
 if(path.endsWith('/private-creator-groups')){
 const exact=v.id===groupId&&v.kind===groupKind()&&v.stamp===stamp&&v.expectedName===null&&JSON.stringify(v.order)===JSON.stringify(items.map(m=>m.id));
 if(!exact)return Response.json({ok:false},{status:403});
 if(v.action==='playback-check'||v.action==='playback-scope'){
 const drift=fixtureMode()==='drift'&&v.action==='playback-scope'&&activeId===items[1].id;
 return Response.json({ok:true,id:groupId,kind:groupKind(),stamp:drift?'b'.repeat(64):stamp,groupType:'draft-'+groupKind(),expectedCount:3,blocks:[{blockId:groupId,items}],queue:items,unchecked:0});
 }
 }
 if(path.endsWith('/sb-v11-owner-upload')||path.endsWith('/sb-v11-title-playback')){
 const item=items.find(m=>m.id===v?.id);if(!item||item.privateUpload!==path.endsWith('/sb-v11-owner-upload'))return Response.json({ok:false},{status:403});
 fixtureState.calls.push({action:v.action,id:item.id,privateUpload:item.privateUpload});
 if(v.action==='info')return Response.json({ok:true,id:item.id,title:item.title,duration:3,rehearsal:false,privateUpload:item.privateUpload});
 if(v.action==='play'){if(fixtureMode()==='deny'&&item.id===items[1].id)return Response.json({ok:false},{status:403});activeId=item.id;return Response.json({ok:true,id:item.id,title:item.title,duration:3,rehearsal:false,privateUpload:item.privateUpload,stream:'https://stream.mux.com/fixture-'+(items.indexOf(item)+1)+'.m3u8?token=a.b.c',expires:Math.floor(Date.now()/1000)+120});}
 }
 return Response.json({ok:false},{status:404});};
const nativePlay=HTMLMediaElement.prototype.play;
HTMLMediaElement.prototype.play=function(){const n=items.findIndex(x=>x.id===activeId)+1;fixtureState.attempts[n]=(fixtureState.attempts[n]||0)+1;if(fixtureMode()==='block'&&n===2&&!fixtureState.blocked){fixtureState.blocked=true;return Promise.reject(new DOMException('Fixture autoplay policy','NotAllowedError'));}return nativePlay.call(this).catch(e=>{fixtureState.nativePlayError={name:e.name,message:e.message,src:this.currentSrc,readyState:this.readyState,networkState:this.networkState,mediaError:this.error?.code};throw e;});};
class FixtureHls{static version='1.7.5';static isSupported(){return true;}static DefaultConfig={loader:class{}};static Events={MEDIA_ATTACHED:'attached',MANIFEST_PARSED:'manifest',ERROR:'error'};
constructor(){this.handlers={};this.levels=[];}on(e,fn){this.handlers[e]=fn;}attachMedia(media){this.media=media;this.handlers.attached?.();}
loadSource(url){const n=Number(new URL(url).pathname.match(/fixture-([123])/)?.[1]);if(!n||activeId!==items[n-1].id)throw Error('fictional source mismatch');const m=this.media;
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
 else if(path===visitor||path===collection){res.setHeader('Content-Type','text/html');res.end('<main>Exact fictional saved page</main>');}
 else if(path==='/player-runtime.js'){res.setHeader('Content-Type','text/javascript');res.end(runtime);}
 else if(films.has(path)){const data=films.get(path);res.setHeader('Content-Type','video/webm');res.setHeader('Accept-Ranges','bytes');const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'');if(range){const start=Number(range[1]),end=Math.min(data.length-1,range[2]?Number(range[2]):data.length-1);if(start>=data.length){res.writeHead(416);res.end();return;}res.statusCode=206;res.setHeader('Content-Range',`bytes ${start}-${end}/${data.length}`);res.setHeader('Content-Length',end-start+1);res.end(data.subarray(start,end+1));}else{res.setHeader('Content-Length',data.length);res.end(data);}}
 else{res.statusCode=404;res.end();}
});
await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));
const local='http://127.0.0.1:'+srv.address().port,params=new URLSearchParams({source:'private-creator-group',id:ids[0],group,kind:'channel',stamp:'a'.repeat(64),list:ids.join(','),play:'1'}),url=local+player+'?'+params;
const browser=await chromium.launch({headless:true,args:['--autoplay-policy=no-user-gesture-required']});
async function run(mode,fn,type='channel'){
 const ctx=await browser.newContext();const external=[],errors=[];
 await ctx.route('**/*',route=>{if(new URL(route.request().url()).origin===local)return route.continue();external.push(new URL(route.request().url()).origin);return route.abort();});
 await ctx.addInitScript(({mode,type})=>{sessionStorage.setItem('fixture-mode',mode);sessionStorage.setItem('fixture-kind',type);sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));},{mode,type});
 const page=await ctx.newPage();page.on('pageerror',e=>errors.push(String(e)));
 try{await page.goto(type==='collection'?url.replace('kind=channel','kind=collection'):url);await fn(page);assert.deepEqual(external,[]);assert.deepEqual(errors,[]);}catch(e){console.error('fixture',mode,'URL',page.url(),'body',(await page.locator('body').innerText()).slice(0,1800),'state',await page.evaluate(()=>window.fixtureState),'video',await page.locator('video').evaluate(v=>({src:v.currentSrc,ready:v.readyState,network:v.networkState,error:v.error?.message,paused:v.paused,duration:v.duration,position:v.currentTime})).catch(()=>null),'page errors',errors,'external requests',external);throw e;}finally{await ctx.close();}
}
async function clock(page,n){await page.waitForFunction(n=>(window.fixtureState.clock[n]||0)>.6,n,{timeout:15000});}
async function exactBack(page){const link=page.getByRole('link',{name:'Back to private group',exact:false});assert.equal(await link.count(),1);const t=new URL(await link.getAttribute('href'),local+player);assert.equal(t.pathname,new URL(page.url()).searchParams.get('kind')==='collection'?collection:visitor);assert.equal(t.searchParams.get('privateGroup'),group);}
try{
 await run('normal',async page=>{await clock(page,1);await clock(page,2);await clock(page,3);await page.getByText('End of queue. Playback stopped.',{exact:true}).waitFor({timeout:15000});assert.equal(new URL(page.url()).searchParams.get('id'),ids[2]);assert.equal(await page.locator('video').evaluate(v=>v.paused),true);await exactBack(page);console.log('PASS private channel decoded silent A→B→C, stopped final title, exact private group Back');});
 await run('block',async page=>{await clock(page,1);await page.getByText('Press Play to continue this title.',{exact:true}).waitFor({timeout:15000});assert.equal(new URL(page.url()).searchParams.get('id'),ids[1]);await page.waitForTimeout(500);const state=await page.evaluate(()=>window.fixtureState);assert.equal(state.attempts[2],1);assert.equal(state.clock[2]??0,0);await page.locator('#singlePlay').click();await clock(page,2);await clock(page,3);await page.getByText('End of queue. Playback stopped.',{exact:true}).waitFor({timeout:15000});await exactBack(page);console.log('PASS private channel blocked automatic B start remains on B; manual Play advances real clock and final stop');});
 await run('deny',async page=>{await clock(page,1);await page.getByText('This Stream Bandit account is not authorized for this private title.',{exact:true}).waitFor({timeout:15000});assert.equal(new URL(page.url()).searchParams.get('id'),ids[1]);const d=await page.evaluate(()=>window.fixtureState);assert.equal(d.clock[2]??0,0);assert.ok(!d.calls.some(x=>x.id===ids[2]));await exactBack(page);console.log('PASS private channel denied B remains on exact B, no C or fallback, exact Back');});
 await run('normal',async page=>{await clock(page,1);await clock(page,2);await clock(page,3);await page.getByText('End of queue. Playback stopped.',{exact:true}).waitFor({timeout:15000});await exactBack(page);console.log('PASS private collection decoded full queue and exact Back');},'collection');
 await run('drift',async page=>{await clock(page,1);await page.getByText('The private group or its access changed. Return to the private group.',{exact:true}).waitFor({timeout:15000});assert.equal(new URL(page.url()).searchParams.get('id'),ids[1]);const d=await page.evaluate(()=>window.fixtureState);assert.equal(d.clock[2]??0,0);assert.ok(!d.calls.some(x=>x.id===ids[2]));await exactBack(page);console.log('PASS changed private group after grant refused before B attaches');});
}finally{await browser.close();await new Promise(ok=>srv.close(ok));}
