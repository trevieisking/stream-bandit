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
   await p.getByRole('heading',{name:'The Blue Hour',exact:true,level:2}).waitFor();
   await p.getByRole('region',{name:'Continue watching'}).getByText(/Start watching a title/).waitFor();
   const nav=p.getByRole('button',{name:'Navigation menu'});
   if(width<721){
    assert.equal(await p.locator('#rail').getAttribute('aria-hidden'),'true');
    await nav.click();await p.getByRole('link',{name:'Library',exact:true}).waitFor();await p.keyboard.press('Escape');
    assert.equal(await nav.getAttribute('aria-expanded'),'false');assert.ok(await nav.evaluate(el=>el===document.activeElement));
    await nav.click();
   }else{
    assert.equal(await nav.getAttribute('aria-expanded'),'true');await nav.click();
    assert.equal(await nav.getAttribute('aria-expanded'),'false');await nav.click();
   }
   await p.getByRole('link',{name:'Library',exact:true}).click();
   await p.getByRole('heading',{name:'Library',exact:true}).last().waitFor();
   const input=p.getByRole('searchbox',{name:'Search titles'});await input.fill('parallel');
   await p.getByText('1 title shown',{exact:true}).waitFor();assert.equal(await p.locator('[data-title-card]').count(),1);
   await p.getByRole('button',{name:'Clear filters'}).click();
   await p.getByLabel('Sort',{exact:true}).selectOption('az');assert.match(await p.locator('[data-title-card]').first().innerText(),/After the Rain/);
   await p.getByLabel('Genre',{exact:true}).selectOption('Drama');await p.getByText('2 titles shown',{exact:true}).waitFor();
   const card=p.locator('[data-title-card="blue-hour"]');
   const like=card.getByRole('button',{name:'Like',exact:true});const position=el=>{const b=el.getBoundingClientRect();return [b.x+scrollX,b.y+scrollY,b.width,b.height]};const before=await like.evaluate(position);
   await like.click();await card.getByText('Added to Like.',{exact:true}).waitFor();
   assert.equal(await like.getAttribute('aria-pressed'),'true'); const after=await like.evaluate(position);
   assert.deepEqual(before,after);
   await card.getByRole('button',{name:'Favourite',exact:true}).click();await card.getByText('Added to Favourite.',{exact:true}).waitFor();
   await card.getByRole('button',{name:'Watchlist',exact:true}).click();await card.getByText('Added to Watchlist.',{exact:true}).waitFor();
   await card.getByRole('link',{name:'Details',exact:true}).click();await p.getByRole('heading',{name:'The Blue Hour',exact:true,level:2}).waitFor();
   await p.getByRole('button',{name:'Copy title link'}).click();await p.getByText(/Title link copied|Copy the selected title link/).waitFor();
   await p.goBack({waitUntil:'commit'});await p.getByText('2 titles shown',{exact:true}).waitFor();assert.equal(await p.getByLabel('Genre',{exact:true}).inputValue(),'Drama');
   await p.goto(page('saved')+'?tab=likes');await p.getByRole('link',{name:'The Blue Hour',exact:true}).waitFor();assert.equal(await p.locator('[data-title-card]').count(),1);
   await p.goto(page('player')+'?id=blue-hour');await p.locator('video').waitFor();
   await p.locator('video').evaluate(v=>v.play());await p.waitForFunction(()=>document.querySelector('video').currentTime>.2);
   await p.locator('video').evaluate(v=>v.pause());
   await p.goto(page('saved')+'?tab=history');await p.getByRole('link',{name:'The Blue Hour',exact:true}).waitFor();
   await p.goto(page('settings'));await p.getByLabel('Sample palette').selectOption('orchard');await p.getByText('Sample colour saved.',{exact:true}).waitFor();
   await p.goto(page('watch'));await p.getByRole('heading',{name:'Continue watching'}).waitFor();assert.equal(await p.evaluate(()=>document.documentElement.style.getPropertyValue('--accent')),'#22603e');
   await p.goto(page('retired'));await p.getByRole('heading',{name:'Social is no longer available here',exact:true}).last().waitFor();await p.getByRole('link',{name:'Return to Stream Bandit'}).click();
   await p.getByRole('heading',{name:'The Blue Hour',exact:true,level:2}).waitFor();
   const movie=page('details')+'?id=blue-hour', watch=page('player')+'?id=blue-hour', historyPage=page('saved')+'?tab=history';
   const legacyKey='stream-bandit-progress-v6-73';
   const legacy=JSON.stringify({'paper-moons':{movie_id:'paper-moons',currentTime:110,duration:4560}});
   await p.evaluate(([k,val])=>localStorage.setItem(k,val),[legacyKey,legacy]);
   await p.goto(watch);
   await p.waitForFunction(()=>document.querySelector('video')?.readyState>=1);
   await p.locator('video').evaluate(async v=>{await v.play();v.currentTime=3.25;await new Promise(r=>v.addEventListener('seeked',r,{once:true}));v.pause()});
   await p.goto(page('watch'));
   const cw=p.getByRole('region',{name:'Continue watching'});
   await cw.getByRole('link',{name:'Resume from 0:03'}).waitFor();
   await cw.getByRole('link',{name:'See all'}).click();
   assert.match(p.url(),/tab=continue$/);
   if(width<721) await p.getByRole('button',{name:'Navigation menu'}).click();
   const shortcut=p.locator('#rail').getByRole('link',{name:'Continue Watching',exact:true});
   assert.equal(await shortcut.getAttribute('aria-current'),'page');
   assert.match(await shortcut.getAttribute('href'),/tab=continue$/);
   if(width<721) await p.keyboard.press('Escape');
   await p.getByRole('link',{name:'Resume from 0:03'}).click();
   await p.waitForFunction(()=>Math.abs(document.querySelector('video').currentTime-3.25)<.15);
   await p.goto(historyPage);
   await p.getByRole('link',{name:'The Blue Hour',exact:true}).waitFor();
   assert.equal(await p.getByRole('link',{name:'Paper Moons',exact:true}).count(),0);
   const openHistory=await c.newPage();
   openHistory.on('pageerror',e=>errors.push(e.message));
   await openHistory.goto(historyPage);
   await openHistory.getByRole('link',{name:'The Blue Hour',exact:true}).waitFor();
   const choose=async value=>{
    await p.goto(page('settings'));
    await Promise.all([p.waitForEvent('load'),p.getByLabel('Fictional Watch viewer').selectOption(value)]);
    assert.equal(await p.getByLabel('Fictional Watch viewer').inputValue(),value);
   };
   const total=()=>p.locator('[data-like-total="blue-hour"]');
   const likeButton=()=>p.getByRole('button',{name:'Like',exact:true});
   await p.goto(movie);assert.equal(await total().textContent(),'1 like · test total');
   await choose('signed-out');
   await openHistory.getByText('Use the fictional viewer in Appearance to test saved lists.').waitFor();
   assert.equal(await openHistory.locator('[data-title-card]').count(),0);
   await p.goto(page('watch'));assert.equal(await p.getByRole('heading',{name:'Continue watching'}).count(),0);
   await choose('film-fan-b');
   await p.goto(historyPage);await p.getByText('0 titles in this section.').waitFor();
   assert.equal(await p.locator('[data-title-card]').count(),0);
   await p.goto(watch);await p.waitForFunction(()=>document.querySelector('video')?.readyState>=1);
   assert.equal(await p.locator('video').evaluate(v=>v.currentTime),0);
   await p.goto(movie);assert.equal(await likeButton().getAttribute('aria-pressed'),'false');
   for(const label of ['Favourite','Watchlist'])assert.equal(await p.getByRole('button',{name:label,exact:true}).getAttribute('aria-pressed'),'false');
   assert.equal(await total().textContent(),'1 like · test total');
   await likeButton().click();await p.getByText('Added to Like.',{exact:true}).waitFor();
   await p.reload();assert.equal(await total().textContent(),'2 likes · test total');
   await likeButton().click();await p.getByText('Removed from Like.',{exact:true}).waitFor();
   await p.reload();assert.equal(await total().textContent(),'1 like · test total');
   await choose('film-fan-a');
   await p.goto(watch);await p.waitForFunction(()=>document.querySelector('video').currentTime>=3.2);
   await p.locator('video').evaluate(async v=>{await v.play();v.currentTime=v.duration-.15;});
   await p.waitForFunction(()=>document.querySelector('video').ended);
   await p.goto(page('saved')+'?tab=continue');
   await p.getByText(/Start watching a title/).waitFor();
   assert.equal(await p.getByRole('link',{name:/Resume from/}).count(),0);
   await p.goto(movie);assert.equal(await likeButton().getAttribute('aria-pressed'),'true');
   await likeButton().click();await p.getByText('Removed from Like.',{exact:true}).waitFor();
   await p.reload();assert.equal(await total().textContent(),'0 likes · test total');
   assert.equal(await p.evaluate(k=>localStorage.getItem(k),legacyKey),legacy);
   await openHistory.close();
   await p.goto(page('studio'));await p.getByRole('heading',{name:'Draft settings'}).waitFor();
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
   console.log('PASS '+width+'px: nav, search/genre/sort, fixed-size Save, persisted lists, Details/link/Back, sample playback/history, theme, neutral Social screen, viewer sign-out/switch with an open tab, exact resume on return, unchanged legacy history, and Like totals across reload. No live calls.');
  }finally{await c.close();}
 }
}finally{await b.close();}
