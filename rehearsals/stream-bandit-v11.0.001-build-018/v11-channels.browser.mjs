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
   const hub=page('channels');
   await p.goto(hub);
   await p.getByRole('heading',{name:'Viewer A channel',exact:true}).waitFor();
   await p.getByRole('link',{name:'Stream Bandit Spotlight',exact:true}).click();
   await p.getByText('Official · read only',{exact:true}).waitFor();
   assert.equal(await p.getByRole('button',{name:'Save channel changes',exact:true}).count(),0);
   await p.getByRole('link',{name:'Play All',exact:true}).click();
   await p.locator('#queueItems button').first().waitFor();
   assert.deepEqual(await p.locator('#queueItems button').allTextContents(),['1. Parallel Lines']);
   await p.getByRole('link',{name:'Back to channel'}).click();
   await p.getByLabel('Channel name',{exact:true}).fill('Harbour shorts');
   await p.getByLabel('Description',{exact:true}).fill('Local screening channel');
   await p.getByLabel('Banner artwork',{exact:true}).selectOption('rose');
   await p.getByRole('button',{name:'Create channel',exact:true}).click();
   await p.getByText('Channel created.',{exact:true}).waitFor();
   const first=p.url();
   assert.equal(await p.locator('.channel-banner').getAttribute('data-cover'),'rose');
   await p.getByLabel('Title to assign',{exact:true}).selectOption('paper-moons');
   await p.getByRole('button',{name:'Assign title',exact:true}).click();
   await p.getByText('Title assigned.',{exact:true}).waitFor();
   assert.equal(await p.locator('#channelAttach option[value="after-the-rain"]').count(),0);
   await p.getByText('Delete channel',{exact:true}).click();
   await p.getByRole('button',{name:'Confirm delete channel',exact:true}).click();
   await p.getByText('Remove assigned titles before deleting this channel.',{exact:true}).waitFor();
   await p.getByRole('link',{name:'Play All',exact:true}).click();
   const firstQueue=p.url();
   const tab=await c.newPage();tab.on('pageerror',e=>errors.push(e.message));
   await tab.goto(firstQueue);await tab.getByLabel('Queue sample video').waitFor();
   await p.goto(first);
   await p.getByRole('link',{name:'New extra channel',exact:true}).click();
   await p.getByLabel('Channel name',{exact:true}).fill('Second screening');
   await p.getByRole('button',{name:'Create channel',exact:true}).click();
   await p.getByText('Channel created.',{exact:true}).waitFor();
   const second=p.url();
   await p.getByLabel('Title to assign',{exact:true}).selectOption('paper-moons');
   await p.getByRole('button',{name:'Assign title',exact:true}).click();
   await p.getByText('Title assigned.',{exact:true}).waitFor();
   await tab.getByRole('heading',{name:'Queue is empty',exact:true}).waitFor();
   assert.equal(await tab.locator('video').count(),0);
   await p.getByLabel('Channel name',{exact:true}).fill('Second screening renamed');
   await p.getByRole('button',{name:'Save channel changes',exact:true}).click();
   await p.getByText('Channel updated.',{exact:true}).waitFor();
   await p.reload();await p.getByRole('heading',{name:'Second screening renamed',exact:true}).waitFor();
   await p.getByRole('link',{name:'Play All',exact:true}).click();
   const secondQueue=p.url();
   await p.locator('#queueItems button').first().waitFor();
   assert.deepEqual(await p.locator('#queueItems button').allTextContents(),['1. Paper Moons']);
   await tab.goto(secondQueue);await tab.getByLabel('Queue sample video').waitFor();
   await p.goto(page('settings'));
   await Promise.all([p.waitForEvent('load'),p.getByLabel('Fictional Watch viewer').selectOption('film-fan-b')]);
   await tab.getByRole('heading',{name:'Channel unavailable',exact:true}).waitFor();
   assert.equal(await tab.locator('video').count(),0);
   await p.goto(second);await p.getByText('Channel unavailable.',{exact:true}).waitFor();
   assert.equal(await p.locator('#channelEditor').count(),0);
   await p.goto(secondQueue+'&playlist=weekend-screening');
   await p.getByRole('heading',{name:'Queue unavailable',exact:true}).waitFor();
   await p.goto(hub);await p.getByRole('heading',{name:'Viewer B channel',exact:true}).waitFor();
   await p.getByLabel('Search channels',{exact:true}).fill('spotlight');
   assert.deepEqual(await p.locator('#channelList a').allTextContents(),['Stream Bandit Spotlight']);
   await p.goto(page('settings'));
   await Promise.all([p.waitForEvent('load'),p.getByLabel('Fictional Watch viewer').selectOption('film-fan-a')]);
   await p.goto(second);
   await p.getByRole('button',{name:'Remove title from channel',exact:true}).click();
   await p.getByText('Title removed from this channel.',{exact:true}).waitFor();
   await p.getByText('Delete channel',{exact:true}).click();await p.getByRole('button',{name:'Confirm delete channel',exact:true}).click();
   await p.getByText('Channel deleted.',{exact:true}).waitFor();
   await p.goto(secondQueue);await p.getByRole('heading',{name:'Channel unavailable',exact:true}).waitFor();
   await p.goto(page('library')+'?q=Paper+Moons');await p.getByRole('link',{name:'Paper Moons',exact:true}).waitFor();
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert.deepEqual([...errors,...external],[]);await tab.close();
   console.log('PASS '+width+'px: profile and official channels, create/edit art, owned-title assignment, single extra-channel rules, ordered Player 2 handoff, open queue refresh, protected viewer switch, delete guard, Library intact.');
  }finally{await c.close();}
 }
}finally{await b.close();}
