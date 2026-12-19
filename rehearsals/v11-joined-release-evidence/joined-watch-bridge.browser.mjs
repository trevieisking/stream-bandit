import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {launchJoinedFixture} from './joined-preview.mjs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright-core');
const executablePath=process.env.CHROMIUM_EXECUTABLE;
const browser=await chromium.launch({executablePath,args:['--no-sandbox','--disable-background-networking']});
const source='stream-bandit-watch-v11.0.001-build-018-test.html';
try{
 for(const width of [320,390,1366]){
  const host=await launchJoinedFixture({visualDir:process.env.V11_VISUAL_DIR,accountDir:process.env.V11_ACCOUNT_DIR,
   writesDir:process.env.V11_WRITES_DIR,pgliteModule:process.env.PGLITE_MODULE,connectVisualSaves:true});
  const ctx=await browser.newContext({viewport:{width,height:820},serviceWorkers:'block'});
  const outside=[],errors=[];
  try{
   await ctx.route('**/*',r=>{
    if(new URL(r.request().url()).origin===host.origin)return r.continue();
    outside.push(new URL(r.request().url()).origin);return r.abort();
   });
   const library=await ctx.newPage(), watch=await ctx.newPage();
   for(const p of [library,watch]){p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.message));}
   const card=watch.locator('[data-title-card="blue-hour"]');
   const other=watch.locator('[data-title-card="after-the-rain"]');
   const like=card.getByRole('button',{name:'Like',exact:true});
   await watch.goto(host.origin);
   await watch.getByRole('link',{name:'Open Watch with sample account saves'}).click();
   await like.click();
   await card.getByText('Sign in to the fictional Library to save this title.',{exact:true}).waitFor();
   assert.equal(await like.getAttribute('aria-pressed'),'false');
   await library.goto(host.origin+'/library');
   const sign=()=>library.getByRole('button',{name:'Use sample sign-in'}).click();
   await sign();await library.getByText('Generated preview title · 0:42',{exact:true}).waitFor();
   await watch.reload();await card.waitFor();
   const toggle=async(label,waitStatus,wanted)=>{
    const result=watch.waitForResponse(r=>new URL(r.url()).pathname==='/api/account/action');
    const button=card.getByRole('button',{name:label,exact:true});
    await button.click();assert.equal((await result).status(),wanted);
    await card.getByText(waitStatus,{exact:true}).waitFor();
    return button;
   };
   for(const [label,shelf] of [['Like','Likes'],['Favourite','Favourites'],['Watchlist','Watchlist']]){
    const b=await toggle(label,'Added to '+label+'.',200);
    assert.equal(await b.getAttribute('aria-pressed'),'true');
    await library.getByRole('button',{name:shelf,exact:true}).click();
    await library.locator('#account-list').getByText('Generated preview title',{exact:true}).waitFor();
    await watch.reload();await card.waitFor();
    assert.equal(await b.getAttribute('aria-pressed'),'true');
    await toggle(label,'Removed from '+label+'.',200);
    assert.equal(await b.getAttribute('aria-pressed'),'false');
    await library.getByRole('button',{name:shelf,exact:true}).click();
    await library.getByText('No matching entries in this private catalogue.',{exact:true}).waitFor();
   }
   await toggle('Like','Added to Like.',200);
   await card.getByText('1 like · your sample account',{exact:true}).waitFor();
   assert.ok(await watch.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await other.getByRole('button',{name:'Like',exact:true}).click();
   await other.getByText('1 like · test total',{exact:true}).waitFor();
   const logout=library.waitForResponse(r=>new URL(r.url()).pathname==='/auth/v1/logout');
   await library.getByRole('button',{name:'Sign out of this test'}).click();await logout;
   await toggle('Like','Your fictional sign-in ended. Nothing was saved.',401);
   assert.equal(await like.getAttribute('aria-pressed'),'false');
   await sign();await library.getByText('Generated preview title · 0:42',{exact:true}).waitFor();
   await library.getByRole('button',{name:'Likes',exact:true}).click();
   await library.locator('#account-list').getByText('Generated preview title',{exact:true}).waitFor();
   const bytes=await (await watch.request.get(host.origin+'/ui/'+source)).body();
   assert.deepEqual(bytes,await readFile(join(process.env.V11_VISUAL_DIR,source)));
   assert.deepEqual([...errors,...outside],[]);
   console.log('PASS '+width+'px: actual V11 Watch buttons and count, persisted in sample Library, other cards stay local, signed-out mutation denied, exact baseline retained.');
  }finally{await ctx.close();await host.close();}
 }
}finally{await browser.close();}
