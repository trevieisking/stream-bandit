import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {launchJoinedFixture} from './joined-preview.mjs';
const visualDir=process.env.V11_VISUAL_DIR,accountDir=process.env.V11_ACCOUNT_DIR;
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright-core');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-background-networking']});
try{
 for(const width of [320,390,1366]){
  const host=await launchJoinedFixture({visualDir,accountDir});
  const ctx=await browser.newContext({viewport:{width,height:820},serviceWorkers:'block'});
  try{
   const foreign=[], errors=[];
   await ctx.route('**/*',r=>{
    if(new URL(r.request().url()).origin===host.origin)return r.continue();
    foreign.push(r.request().url());return r.abort();
   });
   const tab=await ctx.newPage();tab.setDefaultTimeout(5000);
   tab.on('pageerror',e=>errors.push(e.message));
   await tab.goto(host.origin);
   await tab.getByRole('link',{name:'Open V11 Watch'}).click();
   await tab.getByRole('heading',{name:'The Blue Hour',exact:true,level:2}).waitFor();
   const path=new URL(tab.url()).pathname;
   assert.ok(path.startsWith('/ui/'));
   const bytes=await (await tab.request.get(tab.url())).body();
   assert.deepEqual(bytes,await readFile(join(visualDir,path.slice(4))));
   await tab.goBack();
   await tab.getByRole('link',{name:'Open fictional Library'}).click();
   assert.equal(await tab.getByRole('textbox').count(),0);
   assert.equal((await tab.request.get(host.origin+'/api/library')).status(),401);
   const signIn=()=>tab.getByRole('button',{name:'Use sample sign-in'}).click();
   await signIn();
   await tab.getByRole('heading',{name:'Generated preview title'}).waitFor();
   await tab.getByText('Generated preview title · 0:42',{exact:true}).waitFor();
   await tab.getByRole('button',{name:'Likes',exact:true}).click();
   await tab.locator('#account-list').getByText('Generated preview title',{exact:true}).waitFor();
   assert.ok(await tab.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert.equal((await tab.request.post(host.origin+'/api/account/action')).status(),405);
   for(const path of ['/app.mjs','/ui/entry-points.sql','/ui/v11-watch.browser.mjs','/lease','/checkout','/signup']){
    assert.equal((await tab.request.get(host.origin+path)).status(),404,path);
   }
   const signedOut=tab.waitForResponse(r=>new URL(r.url()).pathname==='/auth/v1/logout');
   await tab.getByRole('button',{name:'Sign out of this test'}).click();
   assert.equal((await signedOut).status(),204);
   assert.equal(await tab.locator('#items article').count(),0);
   await signIn();await tab.getByRole('heading',{name:'Generated preview title'}).waitFor();
   host.revoke();
   await tab.getByRole('button',{name:'Watchlist',exact:true}).click();
   await tab.getByText('Your access to this test ended.',{exact:true}).waitFor();
   assert.equal(await tab.locator('#items article').count(),0);
   await tab.goBack();await tab.goForward();
   assert.equal(await tab.locator('#items article').count(),0);
   assert.ok(await tab.getByRole('button',{name:'Use sample sign-in'}).isVisible());
   assert.deepEqual([...foreign,...errors],[]);
   console.log('PASS '+width+'px: exact Watch bytes, fictional Library/Continue/Likes, sign-out, revoked access, Back/Forward, no external requests, writes or sensitive files.');
  }finally{await ctx.close();await host.close();}
 }
}finally{await browser.close();}
