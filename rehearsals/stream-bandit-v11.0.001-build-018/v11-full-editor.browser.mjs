import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {makeFixtureAdapter,seedFixture} from './browser-publisher-adapter.mjs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright-core');
const {PGlite}=await import(process.env.PGLITE_MODULE??'@electric-sql/pglite');
const origin='https://v11-publishing-screens.test';
const page=k=>origin+'/stream-bandit-'+k+'-v11.0.001-build-018-test.html';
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
     if(!/^\/stream-bandit-(?:[a-z-]+-)?v11\.0\.001-build-018(?:-[a-z]+)?\.(?:html|css|js)$/.test(url.pathname)){external.push(url.pathname);return route.abort();}
     const body=await readFile(url.pathname.slice(1));
     return route.fulfill({body,contentType:url.pathname.endsWith('.js')?'text/javascript':url.pathname.endsWith('.css')?'text/css':'text/html'});
    });
    const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(6500);
    await p.goto(page('settings'));
    await Promise.all([p.waitForEvent('load'),p.getByLabel('Fictional Watch viewer').selectOption('media-owner')]);
    return {c,p};
   }
   const {p:media}=await client('fixture-library-operator');
   const {p:stale}=await client('fixture-library-operator');
   const {p:review}=await client('fixture-review-operator');
   await Promise.all([media.goto(page('media-library')),stale.goto(page('media-library')),review.goto(page('review-queue'))]);
   const panel=media.getByRole('region',{name:'Verified Media Library intake'});
   const old=stale.getByRole('region',{name:'Verified Media Library intake'});
   const btn=(root,name)=>root.getByRole('button',{name,exact:true});
   await old.getByLabel('Director',{exact:true}).waitFor();
   await panel.getByLabel('Description',{exact:true}).fill('Fictional longer description for the existing intake.');
   await panel.getByLabel('Director',{exact:true}).fill('Test Director');
   await panel.getByLabel('Cast',{exact:true}).fill('Test Cast');
   await panel.getByLabel('Genres',{exact:true}).fill('Documentary, Drama');
   await panel.getByLabel('Rating',{exact:true}).fill('PG');
   await panel.getByLabel('Runtime',{exact:true}).fill('8 seconds');
   await panel.getByLabel('Poster artwork',{exact:true}).selectOption('rose');
   await panel.getByLabel('Channel',{exact:true}).selectOption('shorts');
   await panel.getByLabel('Playlist',{exact:true}).selectOption('evening');
   await panel.getByLabel('Collection',{exact:true}).selectOption('weekend');
   assert.ok(await btn(panel,'Publish to Test Library').isDisabled());
   await btn(panel,'Save full details').click();
   await panel.getByText('Full details saved. Nothing published.',{exact:true}).waitFor();
   const total=async()=>(await db.query('select count(*)::int n from sb_v11_publish_rehearsal.catalogue')).rows[0].n;
   assert.equal(await total(),0);
   await btn(old,'Publish to Test Library').click();
   await old.getByText('The draft changed or is not ready. Reload before publishing.',{exact:true}).waitFor();
   assert.equal(await total(),0);
   await old.getByLabel('Director',{exact:true}).fill('Stale Director');
   await btn(old,'Save full details').click();
   await old.getByText('This draft changed in another tab. Reload before saving.',{exact:true}).waitFor();
   await media.reload();
   assert.equal(await panel.getByLabel('Director',{exact:true}).inputValue(),'Test Director');
   assert.equal(await panel.getByLabel('Channel',{exact:true}).inputValue(),'shorts');
   await btn(panel,'Publish to Test Library').click();
   await panel.getByText('Published one catalogue entry. Record 1.',{exact:true}).waitFor();
   assert.equal(await total(),1);
   let snapshot=(await db.query('select fields,reviewed_revision from sb_v11_publish_rehearsal.catalogue_details where catalogue_id=1')).rows[0];
   assert.equal(snapshot.reviewed_revision,2);
   assert.equal(snapshot.fields.description,'Fictional longer description for the existing intake.');
   assert.equal(snapshot.fields.director,'Test Director');assert.equal(snapshot.fields.cast,'Test Cast');
   assert.equal(snapshot.fields.rating,'PG');assert.equal(snapshot.fields.runtime,'8 seconds');
   assert.equal(snapshot.fields.genres,'Documentary, Drama');assert.equal(snapshot.fields.poster,'rose');
   assert.deepEqual([snapshot.fields.channel,snapshot.fields.playlist,snapshot.fields.collection],['shorts','evening','weekend']);
   const first=review.getByRole('region',{name:'Verified review items'}).locator('article').first();
   await btn(first,'Approve and Publish').click();
   await first.getByText('Reused the existing catalogue entry. Record 1.',{exact:true}).waitFor();
   assert.equal(await total(),1);
   const after=(await db.query('select fields,reviewed_revision from sb_v11_publish_rehearsal.catalogue_details where catalogue_id=1')).rows[0];
   assert.deepEqual(after,snapshot);
   assert.ok(await media.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert.ok(await review.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert.deepEqual([...errors,...external],[]);
   console.log('PASS '+width+'px: full details and routing choices persist, save does not publish, stale tab cannot save/publish, exact reviewed revision stored, and Review Queue reuse preserves published details.');

  }finally{await Promise.all(contexts.map(c=>c.close()));await db.close();}
 }
}finally{await b.close()}
