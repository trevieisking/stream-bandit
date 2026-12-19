import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright-core');
const origin='https://stream-bandit-v11-fixture.test';
const suffix='-v11.0.001-build-011-test.html';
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
    if(!/^\/stream-bandit-(?:[a-z-]+-)?v11\.0\.001-build-011(?:-[a-z]+)?\.(?:html|css|js)$/.test(u.pathname)){external.push(u.pathname);return r.abort();}
    const body=await readFile(u.pathname.slice(1));
    return r.fulfill({body,contentType:u.pathname.endsWith('.js')?'text/javascript':u.pathname.endsWith('.css')?'text/css':'text/html'});
   });
   await p.goto(page('settings'));
   await p.getByLabel('Sample palette',{exact:true}).selectOption('orchard');
   await p.getByText('Sample colour saved.',{exact:true}).waitFor();
   await p.getByRole('link',{name:'Accessibility settings'}).click();
   await p.getByRole('heading',{name:'Reading and motion',exact:true}).waitFor();
   const size=()=>p.getByRole('slider',{name:'Text size',exact:true});
   const contrast=()=>p.getByRole('slider',{name:'Contrast strength',exact:true});
   const motion=()=>p.getByRole('checkbox',{name:'Reduce interface motion',exact:true});
   const reminder=()=>p.getByRole('slider',{name:'Preferred player boost reminder',exact:true});
   const dom=pg=>pg.evaluate(()=>({font:getComputedStyle(document.documentElement).fontSize,
    contrast:document.documentElement.dataset.comfortContrast,
    motion:document.documentElement.dataset.reduceMotion,
    accent:document.documentElement.style.getPropertyValue('--accent'),
    rail:getComputedStyle(document.querySelector('#rail')).transitionDuration,
    border:getComputedStyle(document.querySelector('.panel,.filters,.card')).borderTopColor,
    fits:document.documentElement.scrollWidth<=innerWidth}));
   const tab=await c.newPage();tab.on('pageerror',e=>errors.push(e.message));await tab.goto(page('library'));
   await tab.locator('.filters').waitFor();
   const original=await dom(tab);
   await size().focus();await p.keyboard.press('End');
   assert.equal(await size().getAttribute('aria-valuetext'),'128 percent');
   await contrast().fill('2');await motion().check();await reminder().fill('350');
   assert.equal((await dom(p)).font,'16px');
   await p.getByRole('button',{name:'Apply preview',exact:true}).click();
   await p.getByText('Preview applied on this page only. Save to keep it.',{exact:true}).waitFor();
   assert.equal((await dom(p)).font,'20.48px');assert.equal((await dom(p)).rail,'0s');
   assert.equal((await dom(tab)).font,'16px');assert.equal((await dom(tab)).contrast,'0');
   await p.reload();assert.equal(await size().inputValue(),'100');
   await size().fill('128');await contrast().fill('2');await motion().check();await reminder().fill('350');
   await p.getByRole('button',{name:'Save readability',exact:true}).click();
   await p.getByText('Readability saved in this browser.',{exact:true}).waitFor();
   await tab.waitForFunction(()=>document.documentElement.dataset.comfortContrast==='2');
   const saved=await dom(tab);
   assert.equal(saved.font,'20.48px');assert.equal(saved.motion,'true');assert.notEqual(saved.border,original.border);assert.ok(saved.fits);
   assert.equal(saved.accent,'#22603e');
   for(const url of [page('watch'),page('details')+'?id=blue-hour',page('collections'),page('studio')]){
    await p.goto(url);await p.locator('#content .panel,#content .card').first().waitFor();
    const v=await dom(p);assert.equal(v.font,'20.48px');assert.equal(v.contrast,'2');assert.equal(v.accent,'#22603e');assert.ok(v.fits,url+' overflows at '+width+'px');
   }
   await p.goto(page('queue'));await p.getByText('Preferred boost reminder: 350%. Playback settings are unchanged.',{exact:true}).waitFor();
   assert.equal(await p.getByLabel('Audio boost',{exact:true}).inputValue(),'1');
   assert.equal(await p.getByLabel('Queue sample video').evaluate(v=>v.volume),1);
   await p.goto(page('player')+'?id=blue-hour');await p.getByText('Preferred boost reminder: 350%. Playback settings are unchanged.',{exact:true}).waitFor();
   assert.equal(await p.getByLabel('Fictional sample video').evaluate(v=>v.volume),1);
   await p.goto(page('settings')+'?tab=accessibility');await p.getByRole('heading',{name:'Reading and motion',exact:true}).waitFor();
   assert.equal(await size().inputValue(),'128');
   await p.getByRole('button',{name:'Reset comfort',exact:true}).click();
   await p.getByText('Comfort reset. Your colour palette and playback are unchanged.',{exact:true}).waitFor();
   await tab.waitForFunction(()=>document.documentElement.dataset.comfortContrast==='0');
   const reset=await dom(tab);assert.equal(reset.font,'16px');assert.equal(reset.accent,'#22603e');
   await p.emulateMedia({reducedMotion:'reduce'});
   assert.equal((await dom(p)).rail,'0s');
   assert.deepEqual([...errors,...external],[]);await tab.close();
   console.log('PASS '+width+'px: keyboard slider, preview kept local, save/reset across tabs, max text reflow, stronger borders, saved reduced motion + system reduced motion, colours kept, audio not changed.');
  }finally{await c.close();}
 }
}finally{await b.close();}
