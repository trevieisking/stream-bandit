import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright-core');
const origin='https://stream-bandit-v11-fixture.test';
const suffix='-v11.0.001-build-014-test.html';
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
    if(!/^\/stream-bandit-(?:[a-z-]+-)?v11\.0\.001-build-014(?:-[a-z]+)?\.(?:html|css|js)$/.test(u.pathname)){external.push(u.pathname);return r.abort();}
    const body=await readFile(u.pathname.slice(1));
    return r.fulfill({body,contentType:u.pathname.endsWith('.js')?'text/javascript':u.pathname.endsWith('.css')?'text/css':'text/html'});
   });
   const media=page('media-library');
   await p.goto(media);await p.getByRole('heading',{name:'Media Library is locked',exact:true}).waitFor();
   assert.equal(await p.locator('#mediaDetails').count(),0);
   async function viewer(id){
    await p.goto(page('settings'));
    await Promise.all([p.waitForEvent('load'),p.getByLabel('Fictional Watch viewer').selectOption(id)]);
   }
   await viewer('media-owner');await p.goto(media);
   const button=n=>p.getByRole('button',{name:n,exact:true});
   const stats=()=>p.locator('#mediaStats');
   assert.equal(await stats().textContent(),'1 test record · 1 published');
   async function link(url){
    await p.getByLabel('Existing sample video link').fill(url);
    await button('Find or link source').click();
   }
   await link('https://player.mux.com/sample-harbour');
   await p.getByText('Source found. Editing the existing entry.',{exact:true}).waitFor();
   assert.equal(await stats().textContent(),'1 test record · 1 published');
   const original=p.url();
   await p.getByLabel('Director',{exact:true}).fill('Fictional Director');
   await p.getByRole('textbox',{name:'Genres',exact:true}).fill('Documentary, Coastal');
   await p.getByLabel('Channel',{exact:true}).selectOption('shorts');
   await button('Save details').click();await p.getByText('Details saved to the same entry.',{exact:true}).waitFor();
   await button('Apply saved destinations').click();await p.getByText('Destinations applied to the same entry.',{exact:true}).waitFor();
   assert.match(await p.locator('#mediaLinks').innerText(),/Sample Shorts.*Sample Evening Playlist.*Sample Weekend Collection/);
   await link('https://stream.mux.com/sample-harbour.m3u8');
   await p.getByText('Source found. Editing the existing entry.',{exact:true}).waitFor();
   assert.equal(p.url(),original);
   assert.equal(await p.getByLabel('Director',{exact:true}).inputValue(),'Fictional Director');
   assert.equal(await stats().textContent(),'1 test record · 1 published');
   await link('https://stream.mux.com/sample-different.m3u8');
   await p.getByText('Sample source linked to a draft.',{exact:true}).waitFor();
   await p.getByLabel('Title',{exact:true}).fill('Harbour Documentary');
   await p.getByLabel('Release year',{exact:true}).fill('2026');
   await button('Save details').click();await p.getByText('Details saved to the same entry.',{exact:true}).waitFor();
   await p.getByText('Review and publish',{exact:true}).click();
   await button('Publish test entry').click();
   await p.getByText('Possible duplicate. No second entry was published.',{exact:true}).waitFor();
   assert.equal(await stats().textContent(),'2 test records · 1 published');
   await p.getByRole('link',{name:'Review Harbour Documentary',exact:true}).waitFor();
   await button('Start sample Mux upload').click();
   await p.getByText('Sample upload is processing. No entry is published.',{exact:true}).waitFor();
   const upload=p.url();
   await p.getByLabel('Title',{exact:true}).fill('Fictional Studio Clip');
   await p.getByLabel('Release year',{exact:true}).fill('2026');
   await p.getByLabel('Playlist',{exact:true}).selectOption('evening');
   await p.getByLabel('Collection',{exact:true}).selectOption('weekend');
   await button('Save details').click();await p.getByText('Details saved to the same entry.',{exact:true}).waitFor();
   await p.getByText('Review and publish',{exact:true}).click();assert.ok(await button('Publish test entry').isDisabled());
   await button('Simulate upload failure').click();await p.getByText('Sample upload failed. The draft is still here.',{exact:true}).waitFor();
   await button('Retry this sample upload').click();await p.getByText('Sample upload retried on the same entry.',{exact:true}).waitFor();
   assert.equal(p.url(),upload);
   await button('Mark sample upload ready').click();await p.getByText('Sample media ready. Review before publishing.',{exact:true}).waitFor();
   assert.equal(await stats().textContent(),'3 test records · 1 published');
   await p.getByText('Review and publish',{exact:true}).click();await button('Publish test entry').click();
   await p.getByText('Test entry published once. Nothing went live.',{exact:true}).waitFor();
   assert.equal(await stats().textContent(),'3 test records · 2 published');
   assert.match(await p.locator('#mediaLinks').innerText(),/Sample Evening Playlist.*Sample Weekend Collection/);
   await p.reload();await stats().waitFor();
   assert.equal(await stats().textContent(),'3 test records · 2 published');
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   const tab=await c.newPage();tab.on('pageerror',e=>errors.push(e.message));await tab.goto(upload);
   await tab.getByLabel('Title',{exact:true}).waitFor();
   await viewer('film-fan-a');
   await tab.getByRole('heading',{name:'Media Library is locked',exact:true}).waitFor();
   assert.equal(await tab.locator('#mediaDetails').count(),0);
   await p.goto(page('library'));await p.getByRole('searchbox',{name:'Search titles',exact:true}).waitFor();
   assert.equal(await p.getByText('Fictional Studio Clip',{exact:true}).count(),0);
   assert.deepEqual([...errors,...external],[]);await tab.close();
   console.log('PASS '+width+'px: same-source repeat opens original, one full editor, destination apply, different source review, simulated failure/retry and ready/publish split, role switch lock and unchanged viewer Library.');
  }finally{await c.close();}
 }
}finally{await b.close();}
