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
   await p.goto(page('watch'));
   const quick=p.getByRole('searchbox',{name:'Search Stream Bandit',exact:true});
   await quick.fill('paper');
   const matches=p.getByRole('list',{name:'Quick title matches'});
   const hit=matches.getByRole('link',{name:/Paper Moons/});
   await hit.waitFor();
   await hit.getByText('Animation · 2024 · U · 76 min',{exact:true}).waitFor();
   await p.waitForFunction(()=>document.querySelector('#quickSearchResults img').naturalWidth>0);
   assert.equal(await hit.locator('img').evaluate(img=>img.complete&&img.naturalWidth===120),true);
   if(width===390)await p.screenshot({path:'/tmp/v11-013-quick-search.png'});
   await quick.press('ArrowDown');assert.ok(await hit.evaluate(el=>el===document.activeElement));
   await p.keyboard.press('Escape');
   assert.ok(await quick.evaluate(el=>el===document.activeElement));assert.equal(await matches.isVisible(),false);
   await quick.fill('no match here');
   await p.getByText('No matching titles in this preview',{exact:true}).waitFor();
   await quick.fill('paper');
   await quick.press('ArrowDown');await p.keyboard.press('Enter');
   await p.getByRole('heading',{name:'Paper Moons',level:2,exact:true}).waitFor();
   await p.getByRole('link',{name:'Back to Search'}).click();
   assert.equal(await p.getByRole('searchbox',{name:'What are you looking for?'}).inputValue(),'paper');
   await p.goto(page('about'));
   await p.getByRole('heading',{name:'About Stream Bandit',level:2,exact:true}).waitFor();
   assert.equal(await p.locator('[data-about-form]').count(),9);
   await p.getByRole('link',{name:'Open Library',exact:true}).click();
   await p.getByRole('searchbox',{name:'Search titles',exact:true}).waitFor();
   await p.goBack();
   await p.getByRole('link',{name:'Accessibility settings',exact:true}).click();
   assert.equal(new URL(p.url()).searchParams.get('tab'),'accessibility');
   await p.getByRole('slider',{name:'Text size',exact:true}).fill('128');
   await p.getByRole('button',{name:'Save readability',exact:true}).click();
   await p.getByText('Readability saved in this browser.',{exact:true}).waitFor();
   await p.goto(page('about'));
   const report=p.getByRole('button',{name:'Report a playback problem',exact:true});
   await report.click();
   const draft=p.getByRole('dialog',{name:'Report a playback problem',exact:true});
   await draft.waitFor();
   const topic=draft.getByLabel('Title or page address',{exact:true});
   assert.ok(await topic.evaluate(el=>el===document.activeElement));
   await topic.fill('Fictional clip & picture');
   await draft.getByRole('textbox',{name:/What happened/}).fill('Fictional report at 00:03.');
   await draft.getByRole('button',{name:'Prepare email draft'}).click();
   await draft.getByText('Draft ready. Nothing has been sent.',{exact:true}).waitFor();
   const link=draft.getByRole('link',{name:'Open email app',exact:true});
   const mail=new URL(await link.getAttribute('href'));
   assert.equal(mail.pathname,'info@chatterfriendsstreambandit.co.uk');
   assert.equal(mail.searchParams.get('subject'),'Stream Bandit playback problem - Fictional clip & picture');
   assert.match(mail.searchParams.get('body'),/Fictional report at 00:03/);
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await p.keyboard.press('Escape');
   assert.equal(await draft.isVisible(),false);assert.ok(await report.evaluate(el=>el===document.activeElement));
   await p.getByRole('button',{name:'Contact support',exact:true}).click();
   const second=p.getByRole('dialog',{name:'Contact support',exact:true});
   assert.equal(await second.getByLabel('Reason for getting in touch',{exact:true}).inputValue(),'');
   assert.equal(await second.getByRole('link',{name:'Open email app',exact:true}).count(),0);
   await second.getByRole('button',{name:'Close draft',exact:true}).click();
   await p.getByRole('button',{name:'Copy email address',exact:true}).click();
   await p.getByText(/Email address copied|Select and copy the address above/).waitFor();
   await p.goto(page('settings'));
   await Promise.all([p.waitForEvent('load'),p.getByLabel('Fictional Watch viewer').selectOption('signed-out')]);
   await p.goto(page('about'));
   await p.getByText('Choose a fictional viewer in Settings to open this rehearsal.').waitFor();
   assert.equal(await p.locator('[data-about-form]').count(),0);
   assert.deepEqual([...errors,...external],[]);
   console.log('PASS '+width+'px: during typing thumbnail and genre/metadata, keyboard activation and Escape, About help links, nine draft choices, offline email preview, dialog focus/clear, test signin and max text.');
  }finally{await c.close();}
 }
}finally{await b.close();}
