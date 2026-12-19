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
   await p.goto(page('watch'));
   const quick=p.getByRole('searchbox',{name:'Search Stream Bandit',exact:true});
   await quick.fill('blue hour');await quick.press('Enter');
   await p.getByRole('heading',{name:'Global Search',exact:true,level:2}).waitFor();
   const input=p.getByRole('searchbox',{name:'What are you looking for?',exact:true});
   const chip=name=>p.getByRole('group',{name:'Result types'}).getByRole('button',{name,exact:true});
   assert.equal(await input.inputValue(),'blue hour');
   await chip('Titles').click();
   assert.ok(await chip('Titles').evaluate(el=>el===document.activeElement));
   await p.getByText('1 result',{exact:true}).waitFor();
   await p.getByRole('link',{name:'The Blue Hour',exact:true}).click();
   await p.getByRole('heading',{name:'The Blue Hour',exact:true,level:2}).waitFor();
   await p.getByRole('link',{name:'Back to Search'}).click();
   assert.equal(await input.inputValue(),'blue hour');
   assert.equal(await chip('Titles').getAttribute('aria-pressed'),'true');
   await input.fill('contrast');await chip('Pages').click();
   const access=p.getByRole('link',{name:'Accessibility',exact:true});
   await access.click();
   await p.getByRole('heading',{name:'Accessibility',exact:true,level:2}).waitFor();
   assert.equal(new URL(p.url()).searchParams.get('tab'),'accessibility');
   await p.getByRole('slider',{name:'Text size',exact:true}).fill('128');
   await p.getByRole('button',{name:'Save readability',exact:true}).click();
   await p.getByText('Readability saved in this browser.',{exact:true}).waitFor();
   await p.goto(page('search')+'?q=drama&type=genre');
   await p.getByRole('link',{name:'Drama',exact:true}).click();
   await p.getByRole('heading',{name:'Drama titles',exact:true}).waitFor();
   await p.goto(page('search')+'?q=social');
   await p.getByText('No results match those filters.',{exact:true}).waitFor();
   assert.equal(await p.getByRole('link',{name:'Social',exact:true}).count(),0);
   await p.goto(page('search')+'?q=Weekend+screening&type=playlist');
   await p.getByRole('link',{name:'Weekend screening',exact:true}).waitFor();
   await p.getByRole('link',{name:'Weekend screening',exact:true}).click();
   const listURL=p.url();
   await p.getByLabel('Playlist name',{exact:true}).fill('Private evening screening');
   await p.getByLabel('Visibility',{exact:true}).selectOption('private');
   await p.getByRole('button',{name:'Save playlist changes',exact:true}).click();
   await p.getByText('Playlist updated.',{exact:true}).waitFor();
   const tab=await c.newPage();tab.on('pageerror',e=>errors.push(e.message));
   await tab.goto(page('search')+'?q=Private+evening&type=playlist');
   await tab.getByRole('link',{name:'Private evening screening',exact:true}).waitFor();
   await p.goto(page('settings'));
   await Promise.all([p.waitForEvent('load'),p.getByLabel('Fictional Watch viewer').selectOption('film-fan-b')]);
   await tab.getByRole('heading',{name:'Global Search',exact:true,level:2}).waitFor();
   assert.equal(await tab.getByRole('searchbox',{name:'What are you looking for?',exact:true}).inputValue(),'');
   assert.equal(await tab.getByRole('link',{name:'Private evening screening',exact:true}).count(),0);
   await p.goto(page('search')+'?q=Private+evening&type=playlist');
   await p.getByText('0 results',{exact:true}).waitFor();
   await p.goto(listURL);
   await p.getByText('Playlist unavailable.',{exact:true}).waitFor();
   await p.goto(page('search')+'?q=spotlight&type=channel');
   await p.getByRole('link',{name:'Stream Bandit Spotlight',exact:true}).waitFor();
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await p.goto(page('library')+'?q=tram');
   await p.getByRole('link',{name:'The Last Tram',exact:true}).waitFor();
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert.deepEqual([...errors,...external],[]);await tab.close();
   console.log('PASS '+width+'px: header, category filters, exact routes, Details return, private playlist scope and account switch, non-Social inventory, max-text reflow and independent Library search.');
  }finally{await c.close();}
 }
}finally{await b.close();}
