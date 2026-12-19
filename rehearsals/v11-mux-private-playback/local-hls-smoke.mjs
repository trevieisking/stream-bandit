import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright-core');
const build=process.env.V11_BUILD_DIR;
if(!build)throw Error('Set V11_BUILD_DIR to the exact Build 018 checkout directory.');
const home='https://v11-provider-smoke.test';
const manifest=home+'/sample/index.m3u8';
const launch=home+'/stream-bandit-player-v11.0.001-build-018-test.html?id=blue-hour';
const bridge=`
const v=document.querySelector('video');
const label=document.createElement('p');label.textContent='Generated HLS smoke fixture';
v.before(label);v.pause();v.removeAttribute('src');v.load();
const hls=new Hls({startLevel:0,maxBufferLength:8,maxMaxBufferLength:12,backBufferLength:5,capLevelToPlayerSize:true});
const failures=[];window.fixtureHlsFailures=failures;
hls.on(Hls.Events.ERROR,(_evt,e)=>{if(e.fatal)failures.push(e.type+':'+e.details);});
hls.attachMedia(v);hls.loadSource(${JSON.stringify(manifest)});
window.addEventListener('pagehide',()=>hls.destroy(),{once:true});
`;
const read=name=>readFile(resolve(build,name));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-background-networking']});
try{
 for(const width of [390,1366]){
 const c=await browser.newContext({viewport:{width,height:800},serviceWorkers:'block'});
 const errors=[],muxHits=[],unexpected=[];
 try{
  await c.route('**/*',async route=>{
   const req=route.request(),u=new URL(req.url());
   if(u.origin!==home){
    if(u.protocol==='https:'&&(u.hostname==='stream.mux.com'||u.hostname.endsWith('.edgemv.mux.com')||u.hostname.endsWith('.mux.com')&&u.pathname.endsWith('.m3u8'))&&req.method()==='GET'){
     muxHits.push(u.hostname);return route.continue();
    }
    unexpected.push(u.hostname);return route.abort();
   }
   if(/^\/sample\/(?:index\.m3u8|index[0-9]+\.ts)$/.test(u.pathname)){
    muxHits.push(u.pathname);
    return route.fulfill({contentType:u.pathname.endsWith('.ts')?'video/mp2t':'application/vnd.apple.mpegurl',body:await readFile(new URL('.'+u.pathname,import.meta.url))});
   }
   if(u.pathname==='/hls.min.js')return route.fulfill({contentType:'text/javascript',body:await readFile(new URL('./node_modules/hls.js/dist/hls.min.js',import.meta.url))});
   if(u.pathname==='/mux-public-demo.js')return route.fulfill({contentType:'text/javascript',body:bridge});
   if(u.pathname==='/favicon.ico')return route.fulfill({status:404,body:''});
   if(!/^\/stream-bandit-(?:[a-z-]+-)?v11\.0\.001-build-018(?:-[a-z]+)?\.(?:html|css|js)$/.test(u.pathname))return route.abort();
   let body=await read(u.pathname.slice(1));
   if(u.pathname.endsWith('018-test.html')){
     body=body.toString().replace("connect-src 'none'","connect-src 'self'").replace("media-src 'self' data:","media-src 'self' data: blob:").replace("</head>",'<script defer src="/hls.min.js"></script><script defer src="/mux-public-demo.js"></script></head>');
   }
   return route.fulfill({body,contentType:u.pathname.endsWith('.js')?'text/javascript':u.pathname.endsWith('.css')?'text/css':'text/html'});
  });
  const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('requestfailed',r=>errors.push(new URL(r.url()).hostname+':'+r.failure()?.errorText));p.setDefaultTimeout(15000);
  await p.goto(launch);
  const video=p.locator('video');await video.waitFor();
  await video.evaluate(v=>{v.muted=true;void v.play().catch(()=>{});});
  await p.waitForFunction(()=>document.querySelector('video')?.currentTime>1.1||window.fixtureHlsFailures?.length,{},{timeout:15000});
  const state=await video.evaluate(v=>({time:v.currentTime,duration:v.duration,width:v.videoWidth,failures:window.fixtureHlsFailures}));
  assert.deepEqual(state.failures,[],JSON.stringify({state,muxHits,errors,unexpected}));
  assert.ok(state.time>1&&state.duration>1.1&&state.width>0);
  await video.evaluate(v=>{v.currentTime=5;});
  await p.waitForFunction(()=>document.querySelector('video')?.currentTime>5.15,{},{timeout:10000});
  await video.evaluate(v=>v.pause());assert.ok(muxHits.length>=3);
  assert.deepEqual([...errors,...unexpected],[]);
  console.log('PASS '+width+'px: V11 player video element decoded and advanced '+state.time.toFixed(2)+'s on generated HLS and recovered a seek to 5s. No live provider connection.');
 }finally{await c.close();}
 }
}finally{await browser.close();}
