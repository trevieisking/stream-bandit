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
   await button('Play').click();await button('Pause').waitFor();await button('Pause').click();
   await p.getByLabel('Volume',{exact:true}).fill('0');
   assert.equal(await video.evaluate(v=>v.volume),0);
   await p.getByLabel('Audio boost',{exact:true}).selectOption('1.5');
   await p.getByText('Audio boost set to 150%.').waitFor();
   await button('Back 10 seconds').click();
   assert.equal(await video.evaluate(v=>v.currentTime),0);
   await button('Next').click();
   await p.getByRole('heading',{name:'The Last Tram',exact:true,level:3}).waitFor();
   assert.ok(await button('Next').isDisabled());
   assert.ok((await p.getByRole('link',{name:'Title details',exact:true}).getAttribute('href')).endsWith('?id=last-tram'));
   await p.reload();
   await p.getByRole('heading',{name:'The Last Tram',exact:true,level:3}).waitFor();
   await list.first().click();
   await p.getByRole('heading',{name:'The Blue Hour',exact:true,level:3}).waitFor();
   await p.waitForFunction(()=>document.querySelector('video').readyState>=1);
   await button('Play').click();await button('Pause').waitFor();
   await video.evaluate(v=>{v.currentTime=v.duration-.18});
   await p.getByRole('heading',{name:'The Last Tram',exact:true,level:3}).waitFor();
   await p.waitForFunction(()=>document.querySelector('video').readyState>=1&&!document.querySelector('video').paused);
   await video.evaluate(v=>{v.currentTime=v.duration-.18});
   await p.getByText('End of queue.',{exact:true}).waitFor();
   assert.equal(await video.evaluate(v=>v.ended),true);
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await p.goto(page('queue')+'?list=unknown');
   await p.getByRole('heading',{name:'Queue is empty',exact:true}).waitFor();
   await p.goto(page('player')+'?id=blue-hour');
   await p.getByLabel('Fictional sample video').waitFor();
   assert.deepEqual([...errors,...external],[]);
   console.log('PASS '+width+'px: filtered Play All order, blue controls, navigation and reload, mute, boost control, real sample end to next, final stop, invalid queue, Player 1 intact.');
  }finally{await c.close();}
 }
}finally{await b.close();}
