import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright-core');
const origin='https://stream-bandit-v11-fixture.test';
const suffix='-v11.0.001-build-009-test.html';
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
    if(!/^\/stream-bandit-(?:[a-z-]+-)?v11\.0\.001-build-009(?:-[a-z]+)?\.(?:html|css|js)$/.test(u.pathname)){external.push(u.pathname);return r.abort();}
    const body=await readFile(u.pathname.slice(1));
    return r.fulfill({body,contentType:u.pathname.endsWith('.js')?'text/javascript':u.pathname.endsWith('.css')?'text/css':'text/html'});
   });
   const open=page('playlists');
   await p.goto(open);
   await p.getByRole('link',{name:'New playlist',exact:true}).click();
   assert.equal(await p.getByText('Playlist unavailable.',{exact:true}).count(),0);
   await p.getByLabel('Playlist name',{exact:true}).fill('Local shorts');
   await p.getByLabel('Description',{exact:true}).fill('A rehearsal queue, not live.');
   await p.getByLabel('Artwork',{exact:true}).selectOption('rose');
   await p.getByRole('button',{name:'Create playlist',exact:true}).click();
   await p.getByText('Playlist created.',{exact:true}).waitFor();
   await p.getByText('No playable titles in this playlist yet.',{exact:true}).waitFor();
   const listURL=p.url();
   await p.getByLabel('Title to add',{exact:true}).selectOption('paper-moons');
   await p.getByRole('button',{name:'Add title',exact:true}).click();
   await p.getByText('Title added.',{exact:true}).waitFor();
   await p.getByLabel('Title to add',{exact:true}).selectOption('after-the-rain');
   await p.getByRole('button',{name:'Add title',exact:true}).click();
   await p.getByText('Title added.',{exact:true}).waitFor();
   assert.equal(await p.locator('#attachChoice option[value="paper-moons"]').count(),0);
   await p.getByLabel('Playlist name',{exact:true}).fill('Local screening');
   await p.getByLabel('Visibility',{exact:true}).selectOption('public');
   await p.getByRole('button',{name:'Save playlist changes',exact:true}).click();
   await p.getByText('Playlist updated.',{exact:true}).waitFor();
   await p.reload();
   await p.getByRole('heading',{name:'Local screening',exact:true}).waitFor();
   assert.equal(await p.getByLabel('Artwork',{exact:true}).inputValue(),'rose');
   assert.deepEqual(await p.locator('#playlistTitles li').allTextContents(),['Paper Moons','After the Rain']);
   await p.getByRole('link',{name:'Play All',exact:true}).click();
   await p.locator('#queueItems button').first().waitFor();
   assert.deepEqual(await p.locator('#queueItems button').allTextContents(),['1. Paper Moons','2. After the Rain']);
   const queueURL=p.url();
   const playTab=await c.newPage();playTab.on('pageerror',e=>errors.push(e.message));await playTab.goto(queueURL);
   await playTab.getByLabel('Queue sample video').waitFor();
   await p.goto(listURL);
   await p.getByLabel('Title to remove',{exact:true}).selectOption('paper-moons');
   await p.getByRole('button',{name:'Remove title',exact:true}).click();
   await p.getByText('Title removed.',{exact:true}).waitFor();
   await playTab.getByRole('heading',{name:'After the Rain',exact:true}).waitFor();
   assert.deepEqual(await playTab.locator('#queueItems button').allTextContents(),['1. After the Rain']);
   async function viewer(id){
    await p.goto(page('settings'));
    await Promise.all([p.waitForEvent('load'),p.getByLabel('Fictional Watch viewer').selectOption(id)]);
   }
   await viewer('film-fan-b');
   await p.goto(listURL);
   await p.getByRole('heading',{name:'Local screening',exact:true}).waitFor();
   assert.equal(await p.locator('#playlistEditor,#attachTitle,#confirmListDelete').count(),0);
   await p.getByLabel('Search playlists',{exact:true}).fill('not present');
   await p.getByText('No matching playlists.',{exact:true}).waitFor();
   await viewer('film-fan-a');await p.goto(listURL);
   await p.getByLabel('Visibility',{exact:true}).selectOption('private');
   await p.getByRole('button',{name:'Save playlist changes',exact:true}).click();
   await p.getByText('Playlist updated.',{exact:true}).waitFor();
   await viewer('film-fan-b');
   await playTab.getByRole('heading',{name:'Playlist unavailable',exact:true}).waitFor();
   assert.equal(await playTab.locator('video').count(),0);
   await p.goto(queueURL+'&list=blue-hour');
   await p.getByRole('heading',{name:'Playlist unavailable',exact:true}).waitFor();
   await p.goto(listURL);await p.getByText('Playlist unavailable.',{exact:true}).waitFor();
   await viewer('film-fan-a');await p.goto(listURL);
   await p.getByText('Delete playlist',{exact:true}).click();
   await p.getByRole('button',{name:'Confirm delete playlist',exact:true}).click();
   await p.getByText('Playlist deleted.',{exact:true}).waitFor();
   await p.goto(queueURL);await p.getByRole('heading',{name:'Playlist unavailable',exact:true}).waitFor();
   await p.goto(page('library')+'?q=After+the+Rain');
   await p.getByRole('link',{name:'After the Rain',exact:true}).waitFor();
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert.deepEqual([...errors,...external],[]);
   await playTab.close();
   console.log('PASS '+width+'px: create, publish visibility flag, rename, cover, add/remove, duplicate prevention, ordered Play All, live tab refresh, read-only viewer, private/delete lock and catalogue preserved.');
  }finally{await c.close();}
 }
}finally{await b.close();}
