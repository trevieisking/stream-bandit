import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright-core');
const fixture=await readFile(new URL('clean.mp4',import.meta.url));
const build=process.env.V11_DIR;
const origin='https://v11-clean.test';
const url=origin+'/stream-bandit-player-v11.0.001-build-018-test.html?id=blue-hour';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-background-networking']});
try {
 const context=await browser.newContext({viewport:{width:1366,height:900},serviceWorkers:'block'});
 const unexpected=[],errors=[];
 await context.route('**/*',async r=>{
   const u=new URL(r.request().url());
   if(u.origin!==origin){unexpected.push(u.origin);return r.abort();}
   if(u.pathname==='/favicon.ico')return r.fulfill({status:404,body:''});
   if(u.pathname.endsWith('-clip.js'))return r.fulfill({body:'window.StreamBanditV11TestClip='+JSON.stringify('data:video/mp4;base64,'+fixture.toString('base64'))+';',contentType:'text/javascript'});
   if(!/^\/stream-bandit-(?:[a-z-]+-)?v11\.0\.001-build-018(?:-[a-z]+)?\.(?:html|css|js)$/.test(u.pathname)){unexpected.push(u.pathname);return r.abort();}
   const type=u.pathname.endsWith('.js')?'text/javascript':u.pathname.endsWith('.css')?'text/css':'text/html';
   return r.fulfill({body:await readFile(resolve(build,u.pathname.slice(1))),contentType:type});
 });
 const page=await context.newPage();
 page.on('pageerror',e=>errors.push(e.message));
 assert.equal(context.pages().length,1);
 assert.deepEqual((await context.storageState()).origins,[]);
 await page.goto(url);
 const video=page.locator('video');
 await page.waitForFunction(()=>document.querySelector('video')?.readyState>=2);
 await video.evaluate(v=>{
   window.trace=[];
   for(const event of ['playing','waiting','stalled','seeking','seeked','pause','ended','error'])v.addEventListener(event,()=>window.trace.push({event,t:v.currentTime,at:performance.now()}));
   v.muted=true;
   return v.play();
 });
 await page.waitForFunction(()=>document.querySelector('video').currentTime>=60,{},{timeout:70000});
 const uninterrupted=await page.evaluate(()=>window.trace.slice());
 assert.equal(uninterrupted.filter(x=>['waiting','stalled','pause','error'].includes(x.event)).length,0,JSON.stringify(uninterrupted));
 const play=await video.evaluate(v=>{const a=v.played;return {elapsed:v.currentTime,duration:v.duration,width:v.videoWidth,ranges:Array.from({length:a.length},(_,i)=>[a.start(i),a.end(i)])};});
 assert(play.duration>=92 && play.width>0 && play.ranges.length===1 && play.ranges[0][0]===0);
 console.log(JSON.stringify({phase:'continuous',...play,events:uninterrupted.map(x=>x.event)}));
 await video.evaluate(v=>v.pause());
 await video.evaluate(v=>{v.currentTime=78;});
 await page.waitForFunction(()=>{const v=document.querySelector('video');return v.paused&&!v.seeking&&Math.abs(v.currentTime-78)<.1;});
 await video.evaluate(v=>v.play());
 await page.waitForFunction(()=>document.querySelector('video').currentTime>=79);
 await video.evaluate(v=>{v.currentTime=v.duration-2;});
 await page.waitForFunction(()=>document.querySelector('video').ended,{},{timeout:6000});
 assert.deepEqual(unexpected,[]);
 assert.deepEqual(errors,[]);
 console.log(JSON.stringify({phase:'controls',pausedSeek:78,resumed:true,nearEndSeek:true,ended:true,tabs:context.pages().length,externalRequests:0,pageErrors:0}));
} finally {await browser.close();}
