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
   await p.goto(page('settings'));
   await p.getByRole('link',{name:'Accessibility settings',exact:true}).click();
   await p.getByRole('heading',{name:'Accessibility',exact:true,level:2}).waitFor();
   assert.equal(new URL(p.url()).pathname,new URL(page('settings')).pathname);
   assert.equal(await p.getByRole('navigation',{name:'Settings sections'}).getByRole('link',{name:'Accessibility settings'}).getAttribute('aria-current'),'page');
   await p.getByRole('slider',{name:'Text size',exact:true}).fill('128');
   await p.getByRole('button',{name:'Save readability',exact:true}).click();
   await p.getByText('Readability saved in this browser.',{exact:true}).waitFor();
   await p.goto(page('genres'));
   const button=n=>p.getByRole('button',{name:n,exact:true});
   const picker=p.getByRole('region',{name:'Genre picker'});
   assert.equal(await button('Retired sample genre').count(),0);
   await button('Short films').click();
   await p.getByText('0 titles shown',{exact:true}).waitFor();
   await p.getByLabel('Search genres',{exact:true}).fill('dram');
   await button('Drama').click();
   assert.equal(await button('Drama').getAttribute('aria-pressed'),'true');
   assert.ok(await button('Drama').evaluate(e=>e===document.activeElement));
   await p.getByLabel('Sort titles',{exact:true}).selectOption('title');
   assert.deepEqual(await p.locator('[data-title-card] h3').allTextContents(),['The Blue Hour','The Last Tram']);
   await p.getByLabel('Search titles in this genre').fill('tram');
   await p.getByText('1 title shown',{exact:true}).waitFor();
   await p.getByRole('link',{name:'The Last Tram',exact:true}).click();
   await p.getByRole('heading',{name:'The Last Tram',exact:true,level:2}).waitFor();
   await p.getByRole('link',{name:'Back to Genres'}).click();
   assert.equal(await p.getByLabel('Search titles in this genre').inputValue(),'tram');
   assert.equal(await p.getByLabel('Search genres',{exact:true}).inputValue(),'dram');
   assert.equal(await p.getByLabel('Sort titles',{exact:true}).inputValue(),'title');
   assert.equal(await button('Drama').getAttribute('aria-pressed'),'true');
   await p.getByLabel('Genre name',{exact:true}).fill('Test screenings');
   await button('Create managed genre').click();
   await p.getByText('Managed genre added.',{exact:true}).waitFor();
   await button('Test screenings').waitFor();
   await p.getByLabel('Sort genres',{exact:true}).selectOption('managed');
   assert.deepEqual((await p.locator('#genreChoices button strong').allTextContents()).slice(0,4),['All genres','Documentary','Short films','Test screenings']);
   await p.getByLabel('Managed genre to delete',{exact:true}).selectOption('documentary');
   await p.getByLabel('Type the genre name to confirm deletion',{exact:true}).fill('Not Documentary');
   await button('Delete genre label').click();
   await p.getByText('Type the exact genre name to confirm.',{exact:true}).waitFor();
   await p.getByLabel('Type the genre name to confirm deletion',{exact:true}).fill('Documentary');
   await button('Delete genre label').click();
   await p.getByText('Managed label deleted. No titles were changed.',{exact:true}).waitFor();
   await button('Documentary').click();
   await p.getByRole('link',{name:'After the Rain',exact:true}).waitFor();
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await p.goto(page('settings'));
   await Promise.all([p.waitForEvent('load'),p.getByLabel('Fictional Watch viewer').selectOption('film-fan-b')]);
   await p.goto(page('genres'),{waitUntil:'load'});
   await button('Drama').waitFor();assert.equal(await p.locator('#genreNew,#genreRemove').count(),0);
   assert.deepEqual([...errors,...external],[]);
   console.log('PASS '+width+'px: Accessibility in Settings, maximum text, facets/counts/sorting, persistent details-return filters, managed-label deletion safety and read-only ordinary viewer.');
  }finally{await c.close();}
 }
}finally{await b.close();}
