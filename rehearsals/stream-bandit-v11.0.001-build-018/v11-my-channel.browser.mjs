import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright-core');
const origin='https://stream-bandit-v11-fixture.test';
const suffix='-v11.0.001-build-018-test.html';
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
    if(!/^\/stream-bandit-(?:[a-z-]+-)?v11\.0\.001-build-018(?:-[a-z]+)?\.(?:html|css|js)$/.test(u.pathname)){external.push(u.pathname);return r.abort();}
    const body=await readFile(u.pathname.slice(1));
    return r.fulfill({body,contentType:u.pathname.endsWith('.js')?'text/javascript':u.pathname.endsWith('.css')?'text/css':'text/html'});
   });
   const mine=page('my-channel');
   await p.goto(mine);
   await p.getByRole('heading',{name:'Viewer A channel',exact:true}).waitFor();
   await p.getByText('Fictional studio trailer · In review',{exact:true}).waitFor();
   assert.equal(await p.getByText('Fictional shoreline clip · Draft',{exact:true}).count(),0);
   assert.deepEqual(await p.locator('#myVideoList li').allTextContents(),['The Blue Hour','Paper Moons','The Last Tram']);
   await p.getByLabel('Channel name',{exact:true}).fill('Tide cinema');
   await p.getByLabel('About your channel').fill('An owner profile rehearsal');
   await p.getByLabel('Banner artwork').selectOption('rose');
   await p.getByLabel('Avatar artwork').selectOption('orchard');
   await p.getByRole('button',{name:'Save profile channel',exact:true}).click();
   await p.getByText('Profile channel saved.',{exact:true}).waitFor();
   await p.reload();
   await p.getByRole('heading',{name:'Tide cinema',exact:true}).waitFor();
   assert.equal(await p.locator('.channel-banner').getAttribute('data-cover'),'rose');
   await p.getByText('Clear custom name and About',{exact:true}).click();
   await p.getByRole('button',{name:'Confirm clear channel name and About',exact:true}).click();
   await p.getByText('This channel still owns videos. The name and About were not cleared.',{exact:true}).waitFor();
   await p.getByLabel('Search your videos').fill('animation');
   assert.deepEqual(await p.locator('#myVideoList li').allTextContents(),['Paper Moons']);
   await p.getByRole('link',{name:'Play All shown videos',exact:true}).click();
   await p.locator('#queueItems button').first().waitFor();
   assert.deepEqual(await p.locator('#queueItems button').allTextContents(),['1. Paper Moons']);
   assert.equal(await p.getByText('Tide cinema',{exact:true}).count(),1);
   const privateQueue=p.url(),tab=await c.newPage();tab.on('pageerror',e=>errors.push(e.message));
   await tab.goto(privateQueue);await tab.getByLabel('Queue sample video').waitFor();
   await p.getByRole('link',{name:'Back to channel'}).click();
   assert.equal(await p.getByLabel('Search your videos').inputValue(),'animation');
   await p.goto(page('channels'));
   await p.getByRole('heading',{name:'Tide cinema',exact:true}).waitFor();
   async function viewer(id){
    await p.goto(page('settings'));
    await Promise.all([p.waitForEvent('load'),p.getByLabel('Fictional Watch viewer').selectOption(id)]);
   }
   await viewer('film-fan-b');
   await tab.getByRole('heading',{name:'Channel unavailable',exact:true}).waitFor();
   assert.equal(await tab.locator('video').count(),0);
   await p.goto(mine);
   await p.getByRole('heading',{name:'Viewer B channel',exact:true}).waitFor();
   assert.equal(await p.locator('#myChannelEditor').count(),0);
   assert.deepEqual(await p.locator('#myVideoList li').allTextContents(),['After the Rain']);
   assert.equal(await p.getByText('Fictional studio trailer · In review',{exact:true}).count(),0);
   await p.goto(privateQueue+'&list=blue-hour');await p.getByRole('heading',{name:'Channel unavailable',exact:true}).waitFor();
   await viewer('film-fan-c');await p.goto(mine);
   await p.getByLabel('Channel name',{exact:true}).fill('Empty rehearsal channel');
   await p.getByLabel('About your channel').fill('A name and About that can be cleared');
   await p.getByLabel('Avatar artwork').selectOption('rose');
   await p.getByRole('button',{name:'Save profile channel',exact:true}).click();
   await p.getByText('Profile channel saved.',{exact:true}).waitFor();
   assert.equal(await p.getByRole('link',{name:'Play All shown videos',exact:true}).count(),0);
   await p.getByText('Clear custom name and About',{exact:true}).click();
   await p.getByRole('button',{name:'Confirm clear channel name and About',exact:true}).click();
   await p.getByText('Custom name and About cleared.',{exact:true}).waitFor();
   await p.getByRole('heading',{name:'Viewer C channel',exact:true}).waitFor();
   assert.equal(await p.getByLabel('Avatar artwork').inputValue(),'rose');
   await viewer('signed-out');await p.goto(mine);
   await p.getByText('Choose a fictional viewer in Appearance to open your channel.',{exact:true}).waitFor();
   assert.equal(await p.locator('#myVideoList,#myChannelEditor').count(),0);
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert.deepEqual([...errors,...external],[]);await tab.close();
   console.log('PASS '+width+'px: owner video/submission isolation, profile save, artwork, clear guard and successful empty clear, filtered Play All/back, open tab revocation and sign-out.');
  }finally{await c.close();}
 }
}finally{await b.close();}
