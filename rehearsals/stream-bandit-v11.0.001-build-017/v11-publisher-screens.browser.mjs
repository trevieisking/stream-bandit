import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {makeFixtureAdapter,seedFixture} from './browser-publisher-adapter.mjs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright-core');
const {PGlite}=await import(process.env.PGLITE_MODULE??'@electric-sql/pglite');
const origin='https://v11-publishing-screens.test';
const page=k=>origin+'/stream-bandit-'+k+'-v11.0.001-build-017-test.html';
const b=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-background-networking']});
try{
 for(const width of [320,390,1366]){
  const db=new PGlite();let contexts=[];
  const out=[],errors=[],external=[];
  try{
   for(const f of ['publisher.sql','entry-points.sql','editor-details.sql','catalogue-links.sql'])await db.exec(await readFile(new URL(f,import.meta.url),'utf8'));
   await seedFixture(db);
   const adapter=makeFixtureAdapter(db,origin);
   let raceOn=false,arrivals=0,release,lostMediaResponse=false;
   const arrived=new Promise(r=>release=r);
   async function client(session){
    const c=await b.newContext({viewport:{width,height:900},serviceWorkers:'block'});contexts.push(c);
    if(session)await c.addCookies([{name:'v11_fixture_session',value:session,url:origin,httpOnly:true,secure:true,sameSite:'Strict'}]);
    await c.route('**/*',async route=>{
     const req=route.request(),url=new URL(req.url());
     if(url.origin!==origin){external.push(url.href);return route.abort()}
     if(url.pathname.startsWith('/__v11_rehearsal_publish/')){
      const body=req.postData();
      if(raceOn&&req.method()==='POST'&&arrivals<2){if(++arrivals===2)release();await arrived;}
      const result=await adapter({url:url.href,method:req.method(),headers:await req.allHeaders(),body});
      if(body)out.push({lane:url.pathname.split('/').at(-1),body:JSON.parse(body),status:result.status});
      if(raceOn&&body&&url.pathname.endsWith('/media')&&result.status===200&&!lostMediaResponse){
       lostMediaResponse=true;
       return route.fulfill({status:503,body:'Fictional lost response after the commit.'});
      }
      return route.fulfill(result);
     }
     if(url.pathname==='/favicon.ico')return route.fulfill({status:404,body:''});
     if(!/^\/stream-bandit-(?:[a-z-]+-)?v11\.0\.001-build-017(?:-[a-z]+)?\.(?:html|css|js)$/.test(url.pathname)){external.push(url.pathname);return route.abort();}
     const body=await readFile(url.pathname.slice(1));
     return route.fulfill({body,contentType:url.pathname.endsWith('.js')?'text/javascript':url.pathname.endsWith('.css')?'text/css':'text/html'});
    });
    const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(6500);
    await p.goto(page('settings'));
    await Promise.all([p.waitForEvent('load'),p.getByLabel('Fictional Watch viewer').selectOption('media-owner')]);
    return {c,p};
   }
   const {p:media}=await client('fixture-library-operator');
   const {p:review}=await client('fixture-review-operator');
   const {p:denied}=await client(null);
   await Promise.all([media.goto(page('media-library')),review.goto(page('review-queue')),denied.goto(page('media-library'))]);
   await denied.getByText('Verified publishing is locked or unavailable.',{exact:true}).waitFor();
   assert.equal(await denied.getByRole('button',{name:'Publish to Test Library',exact:true}).count(),0);
   const mediaPanel=media.getByRole('region',{name:'Verified Media Library intake'});
   const queue=review.getByRole('region',{name:'Verified review items'});
   const first=queue.locator('article').first(), second=queue.locator('article').last();
   const total=async()=>(await db.query('select count(*)::int n from sb_v11_publish_rehearsal.catalogue')).rows[0].n;
   await first.getByRole('button',{name:'Approve Only',exact:true}).click();
   await first.getByText('Approved only. No Library entry was created.',{exact:true}).waitFor();
   assert.equal(await total(),0);
   raceOn=true;
   await Promise.all([
    mediaPanel.getByRole('button',{name:'Publish to Test Library',exact:true}).click(),
    first.getByRole('button',{name:'Approve and Publish',exact:true}).click()
   ]);
   const resultText=/(Published one catalogue entry|Reused the existing catalogue entry)\. Record 1\./;
   await mediaPanel.getByText('No confirmed result. Retry uses the same publishing request.',{exact:true}).waitFor();
   await mediaPanel.getByRole('button',{name:'Publish to Test Library',exact:true}).click();
   await mediaPanel.getByText(resultText).waitFor();
   await first.getByText(resultText).waitFor();
   assert.equal(arrivals,2);
   assert.equal(await total(),1);
   assert.equal((await db.query('select count(*)::int n from sb_v11_publish_rehearsal.publication_receipt')).rows[0].n,1);
   assert.equal((await db.query("select count(*)::int n from sb_v11_publish_rehearsal.review_item where catalogue_id=1 and review_state='published'")).rows[0].n,1);
   await second.getByRole('button',{name:'Approve and Publish',exact:true}).click();
   await second.getByText('Possible duplicate. Nothing was published.',{exact:true}).waitFor();
   assert.equal(await total(),1);
   assert.equal(out.filter(x=>x.status===200).length,5);
   const mediaRequests=out.filter(x=>x.lane==='media');assert.equal(mediaRequests.length,2);
   assert.equal(mediaRequests[0].body.request,mediaRequests[1].body.request);
   assert.ok(out.every(x=>!Object.hasOwn(x.body,'actor')&&!Object.hasOwn(x.body,'source')));
   await media.reload();await mediaPanel.getByText('in catalogue · 2026',{exact:true}).waitFor();
   await review.reload();await first.getByText('published · 2026',{exact:true}).waitFor();
   assert.ok(await media.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert.ok(await review.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await denied.goto(page('search')+'?q=Ocean');await denied.getByText('No results match those filters.',{exact:true}).waitFor();
   assert.deepEqual([...errors,...external],[]);
   console.log('PASS '+width+'px: owner and reviewer browser buttons reach one service, unauthorised fixture cookie blocked, Approve Only does not publish, two simultaneous browser requests reuse exact row, lost response replay, conflicting source requires review, persisted result survives reload.');
  }finally{await Promise.all(contexts.map(c=>c.close()));await db.close();}
 }
}finally{await b.close()}
