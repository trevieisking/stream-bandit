import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright-core');
const origin='https://stream-bandit-v11-fixture.test';
const suffix='-v11.0.001-build-017-test.html';
const page=id=>origin+'/stream-bandit-'+id+suffix;
const b=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-background-networking']});
try{
 for(const width of [320,390,1366]){
  const c=await b.newContext({viewport:{width,height:900},serviceWorkers:'block'}), p=await c.newPage();
  const errors=[],external=[];p.setDefaultTimeout(6000);p.on('pageerror',e=>errors.push(e.message));
  try{
   await c.route('**/*',async r=>{
    const u=new URL(r.request().url());
    if(u.origin!==origin){external.push(u.href);return r.abort();}
    if(u.pathname==='/favicon.ico')return r.fulfill({status:404,body:''});
    if(!/^\/stream-bandit-(?:[a-z-]+-)?v11\.0\.001-build-017(?:-[a-z]+)?\.(?:html|css|js)$/.test(u.pathname)){external.push(u.pathname);return r.abort();}
    const body=await readFile(u.pathname.slice(1));
    return r.fulfill({body,contentType:u.pathname.endsWith('.js')?'text/javascript':u.pathname.endsWith('.css')?'text/css':'text/html'});
   });
   await p.goto(page('library')+'?genre=Drama&sort=az');
   await p.getByRole('link',{name:'Play All shown titles'}).click();
   await p.getByRole('heading',{name:'The Blue Hour',exact:true,level:3}).waitFor();
   const video=p.getByLabel('Queue sample video');
   await p.waitForFunction(()=>document.querySelector('video')?.readyState>=1);
   const button=name=>p.getByRole('button',{name,exact:true});
   const list=p.locator('#queueItems button');
   assert.deepEqual(await list.allTextContents(),['1. The Blue Hour','2. The Last Tram']);
   assert.ok(await button('Previous').isDisabled());
   assert.ok(await button('Next').isEnabled());
   assert.equal(await button('Next').evaluate(x=>getComputedStyle(x).backgroundColor),'rgb(24, 81, 173)');
   await button('Fullscreen').click();
   const fullscreen=await p.waitForFunction(()=>!!document.fullscreenElement||document.querySelector('#queueStatus').textContent.includes('Fullscreen is unavailable')).then(async()=>p.evaluate(()=>Boolean(document.fullscreenElement)));
   if(fullscreen){assert.equal(await p.evaluate(()=>document.fullscreenElement.classList.contains('queue-stage')),true);await p.evaluate(()=>document.exitFullscreen());}
   await button('Play').click();await button('Pause').waitFor();
   await button('Picture-in-picture').click();
   await p.waitForFunction(()=>!!document.pictureInPictureElement||document.querySelector('#queueStatus').textContent.includes('Picture-in-picture is unavailable'));
   const pip=await p.evaluate(()=>Boolean(document.pictureInPictureElement));
   if(pip)await p.evaluate(()=>document.exitPictureInPicture());
   assert.equal(fullscreen,true);assert.equal(pip,true);
   console.log(JSON.stringify({width,fullscreen,pip}));
  }finally{await c.close();}
 }
}finally{await b.close();}
