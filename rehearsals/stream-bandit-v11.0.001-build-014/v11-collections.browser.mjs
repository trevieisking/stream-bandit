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
   const hub=page('collections');
   await p.goto(hub);
   await p.getByRole('heading',{name:'Staff selection',exact:true}).waitFor();
   await p.getByText('Read and play only · Removal locked',{exact:true}).waitFor();
   assert.equal(await p.locator('#confirmCollectionRemove').count(),0);
   await p.getByLabel('Collection name').fill('Fictional evening');
   await p.getByLabel('Description',{exact:true}).fill('An evening from my titles and Main Library');
   await p.getByLabel('Artwork',{exact:true}).selectOption('rose');
   await p.getByRole('button',{name:'Create collection',exact:true}).click();
   await p.getByText('Collection created.',{exact:true}).waitFor();
   const collectionURL=p.url();
   assert.equal(await p.locator('.channel-banner').getAttribute('data-cover'),'rose');
   assert.equal(await p.locator('#colAttach option[value="after-the-rain"]').count(),0);
   await p.getByLabel('Title to add',{exact:true}).selectOption('paper-moons');
   await p.getByRole('button',{name:'Add title to collection',exact:true}).click();
   await p.getByText('Title added to collection.',{exact:true}).waitFor();
   await p.getByLabel('Title to add',{exact:true}).selectOption('parallel-lines');
   await p.getByRole('button',{name:'Add title to collection',exact:true}).click();
   await p.getByText('Title added to collection.',{exact:true}).waitFor();
   assert.equal(await p.locator('#colAttach option[value="parallel-lines"]').count(),0);
   await p.getByLabel('Collection name').fill('Evening double bill');
   await p.getByRole('button',{name:'Save collection changes',exact:true}).click();
   await p.getByText('Collection updated.',{exact:true}).waitFor();
   await p.reload();await p.getByRole('heading',{name:'Evening double bill',exact:true}).waitFor();
   assert.deepEqual(await p.locator('#collectionTitles li').allTextContents(),['Paper Moons','Parallel Lines']);
   await p.getByRole('link',{name:'Play All',exact:true}).click();
   const oldQueue=p.url();
   await p.locator('#queueItems button').first().waitFor();
   assert.deepEqual(await p.locator('#queueItems button').allTextContents(),['1. Paper Moons','2. Parallel Lines']);
   const tab=await c.newPage();tab.on('pageerror',e=>errors.push(e.message));await tab.goto(oldQueue);
   await tab.getByLabel('Queue sample video').waitFor();
   await p.getByRole('link',{name:'Back to collection'}).click();
   assert.equal(p.url(),collectionURL);
   await p.getByLabel('Title to remove',{exact:true}).selectOption('paper-moons');
   await p.getByRole('button',{name:'Remove title from collection',exact:true}).click();
   await p.getByText('Title removed from collection.',{exact:true}).waitFor();
   await tab.getByRole('heading',{name:'Parallel Lines',exact:true}).waitFor();
   assert.deepEqual(await tab.locator('#queueItems button').allTextContents(),['1. Parallel Lines']);
   async function viewer(id){
    await p.goto(page('settings'));
    await Promise.all([p.waitForEvent('load'),p.getByLabel('Fictional Watch viewer').selectOption(id)]);
   }
   await viewer('film-fan-b');
   await p.goto(collectionURL);
   await p.getByRole('heading',{name:'Evening double bill',exact:true}).waitFor();
   assert.equal(await p.locator('#collectionEditor,#collectionAttach,#confirmCollectionRemove').count(),0);
   await p.getByRole('link',{name:'Shoreline collection',exact:true}).click();
   await p.getByRole('heading',{name:'Shoreline collection',exact:true}).waitFor();
   assert.equal(await p.locator('#collectionEditor').count(),1);
   assert.equal(await p.locator('#confirmCollectionRemove').count(),0);
   await p.getByLabel('Collection name').fill('Shoreline edit allowed');
   await p.getByRole('button',{name:'Save collection changes',exact:true}).click();
   await p.getByText('Collection updated.',{exact:true}).waitFor();
   await p.getByLabel('Search collections').fill('not present');
   await p.getByText('No matching collections.',{exact:true}).waitFor();
   await viewer('film-fan-a');await p.goto(collectionURL);
   await p.getByText('Remove collection',{exact:true}).click();await p.getByRole('button',{name:'Confirm remove collection',exact:true}).click();
   await p.getByText('Collection removed.',{exact:true}).waitFor();
   await tab.getByRole('heading',{name:'Collection unavailable',exact:true}).waitFor();
   assert.equal(await tab.locator('video').count(),0);
   await p.goto(oldQueue+'&list=blue-hour');await p.getByRole('heading',{name:'Collection unavailable',exact:true}).waitFor();
   await p.goto(page('library')+'?q=Parallel+Lines');await p.getByRole('link',{name:'Parallel Lines',exact:true}).waitFor();
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert.deepEqual([...errors,...external],[]);await tab.close();
   console.log('PASS '+width+'px: restricted attachment, ordered Play All, separate edit/delete permissions, revision refresh, removed queue denied and Library titles retained.');
  }finally{await c.close();}
 }
}finally{await b.close();}
