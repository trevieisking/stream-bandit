import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {stitchQueue} from './queue-grant-stitch.mjs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright-core');
const source=process.env.QUEUE_SOURCE_DIR??'.';
const media=await readFile(process.env.TEST_CLIP);
const prefix='stream-bandit-v11.0.001-build-018';
const queue='stream-bandit-queue-v11.0.001-build-018-test.html';
const origin='https://queue-grant-fixture.test';
const ids=['blue-hour','last-tram','paper-moons'];
const topics=['The Blue Hour','The Last Tram','Paper Moons'];
const files=new Set([queue,prefix+'.js',prefix+'.css',prefix+'-clip.js',prefix+'-saves.js']);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-background-networking']});
try{
 for(const width of [320,390,1366]){
  for(const way of ['normal','next','ended','late','expired']){
   const c=await browser.newContext({viewport:{width,height:850},serviceWorkers:'block'});
   const page=await c.newPage();page.setDefaultTimeout(7000);
   const granted=[],loaded=[],errors=[],unexpected=[];let denied=false;
   let releaseLate,sawLate;const pendingLate=new Promise(resolve=>{releaseLate=resolve});const lateStarted=new Promise(resolve=>{sawLate=resolve});
   page.on('pageerror',e=>errors.push(e.message));
   try{
    const allowed=new Map();
    await c.route('**/*',async r=>{
     const u=new URL(r.request().url()),name=u.pathname.slice(1);
     const data=x=>r.fulfill({json:x,headers:{'cache-control':'no-store'}});
     if(u.origin!==origin){unexpected.push(u.origin);return r.abort();}
     if(name.startsWith('fixture/queue-grant/')){
      const id=name.split('/').at(-1);assert(ids.includes(id));granted.push(id);
      if(id===ids[1]&&denied)return r.fulfill({status:403,body:'Unavailable'});
      const ticket='generated-fixture-'+granted.length;
      if(way==='late'&&id===ids[1]){sawLate();await pendingLate;}
      allowed.set(ticket,id);return data({title:id,media:'/fixture/media/'+id+'?ticket='+ticket,expiresAt:Date.now()+(way==='expired'&&id===ids[1]?-1:20000)});
     }
     if(name.startsWith('fixture/media/')){
      const id=name.split('/').at(-1);loaded.push(id);
      if(allowed.get(u.searchParams.get('ticket'))!==id||id===ids[1]&&denied)return r.fulfill({status:403,body:'Unavailable'});
      return r.fulfill({body:media,contentType:'video/mp4',headers:{'cache-control':'no-store'}});
     }
     if(name==='favicon.ico')return r.fulfill({status:404,body:''});
     if(!files.has(name)){unexpected.push(name);return r.abort();}
     const raw=await readFile(source+'/'+name,'utf8');
     const body=name===queue?raw.replace("connect-src 'none'","connect-src 'self'"):name===prefix+'.js'?stitchQueue(raw):raw;
     return r.fulfill({body,contentType:name.endsWith('.js')?'text/javascript':name.endsWith('.css')?'text/css':'text/html'});
    });
    await page.goto(origin+'/'+queue+'?list='+ids.join(','));
    const speak=page.locator('#queueStatus'),buttons=page.locator('#queueItems button');
    const video=page.locator('video');
    const waitMedia=id=>page.waitForFunction(t=>{const v=document.querySelector('video');return v?.readyState>=1&&v.currentSrc.includes('/fixture/media/'+t+'?');},id);
    const button=name=>page.getByRole('button',{name,exact:true});
    const blue=await button('Next').evaluate(e=>getComputedStyle(e).backgroundColor);assert.equal(blue,'rgb(24, 81, 173)');
    await waitMedia(ids[0]);assert.deepEqual(granted,[ids[0]]);
    denied=way==='next'||way==='ended';
    if(way==='next'||way==='expired'||way==='late')await button('Next').click();
    else{
     await button('Play').click();
     await page.waitForFunction(()=>!document.querySelector('video').paused);
     await video.evaluate(v=>{v.currentTime=v.duration-.14;});
    }
    if(way==='late'){
     await lateStarted;
     assert.equal(await video.getAttribute('src'),null);
     assert.equal(await button('Play').isDisabled(),true);
     await buttons.nth(2).click();await waitMedia(ids[2]);
     releaseLate();
     await button('Play').click();
     await page.waitForFunction(()=>{const v=document.querySelector('video');return v&&!v.paused&&v.currentTime>.15;});
     assert.deepEqual(granted,ids);
     assert(!loaded.includes(ids[1]));assert.equal(await page.locator('#queueTitle').textContent(),topics[2]);
    }else if(denied||way==='expired'){
     await speak.getByText('This title is unavailable. Choose another title.',{exact:true}).waitFor();
     assert.equal(await video.getAttribute('src'),null);
     assert.deepEqual(await video.evaluate(v=>[v.paused,v.readyState,v.currentTime]),[true,0,0]);
     assert.ok(await button('Play').isDisabled());
     assert.deepEqual(granted,ids.slice(0,2));assert(!loaded.includes(ids[1]));
     await buttons.nth(2).click();await waitMedia(ids[2]);await button('Play').click();
     await page.waitForFunction(()=>!document.querySelector('video').paused);
     assert.deepEqual(granted,ids);
    }else{
     await waitMedia(ids[1]);assert.deepEqual(granted,ids.slice(0,2));assert(loaded.includes(ids[1]));
     assert.equal(await page.locator('#queueTitle').textContent(),topics[1]);
    }
    assert.equal(await button('Next').evaluate(e=>getComputedStyle(e).backgroundColor),blue);
    assert.deepEqual(errors,[]);assert.deepEqual(unexpected,[]);
    console.log('PASS '+width+'px '+way+' · per-title check, correct source, unchanged blue controls');
   }finally{releaseLate();await c.close();}
  }
 }
}finally{await browser.close();}
