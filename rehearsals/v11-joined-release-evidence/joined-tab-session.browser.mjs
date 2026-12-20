import assert from 'node:assert/strict';
import {launchJoinedFixture} from './joined-preview.mjs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright-core');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-background-networking']});
const watchPath='/watch-check/stream-bandit-watch-v11.0.001-build-018-test.html';
const playerPath='/watch-check/stream-bandit-player-v11.0.001-build-018-test.html?id=blue-hour';
const guard={connectVisualSaves:true,connectPlayerResume:true,guardTabs:true};
try{
 for(const width of [320,390,1366]){
  const host=await launchJoinedFixture({visualDir:process.env.V11_VISUAL_DIR,accountDir:process.env.V11_ACCOUNT_DIR,
   writesDir:process.env.V11_WRITES_DIR,pgliteModule:process.env.PGLITE_MODULE,...guard});
  const ctx=await browser.newContext({viewport:{width,height:820},serviceWorkers:'block'});
  const separate=await browser.newContext({serviceWorkers:'block'});
  const foreign=[],errors=[];
  try{
   for(const c of [ctx,separate])await c.route('**/*',r=>{
    if(new URL(r.request().url()).origin===host.origin)return r.continue();
    foreign.push(new URL(r.request().url()).origin);return r.abort();
   });
   const account=await ctx.newPage(), retained=await ctx.newPage(), watch=await ctx.newPage(), player=await ctx.newPage(), other=await separate.newPage();
   for(const p of [account,retained,watch,player,other]){p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.message));}
   const sign=async(p)=>{
    await p.goto(host.origin+'/library');
    await p.getByRole('button',{name:'Use sample sign-in'}).click();
    await p.getByText('Generated preview title · 0:01',{exact:true}).waitFor();
   };
   await sign(other);
   await sign(retained);
   await sign(account);
   // Both tabs share the same newest cookie now; let the companion Library
   // sign-in become the single matching tab for the retained Watch and Player.
   await watch.goto(host.origin+watchPath);
   await watch.getByRole('link',{name:'Resume from 0:01'}).waitFor();
   await player.goto(host.origin+playerPath);
   await player.getByText('Sample position loaded.',{exact:true}).waitFor();
   await player.locator('video').evaluate(v=>v.play());
   const logout=account.waitForResponse(r=>new URL(r.url()).pathname==='/auth/v1/logout');
   await account.getByRole('button',{name:'Sign out of this test'}).click();
   assert.equal((await logout).status(),204);
   for(const page of [watch,player,retained])await page.getByText(/Your sample access ended/).waitFor();
   assert.equal(await watch.getByRole('link',{name:'Resume from 0:01'}).count(),0);
   assert.equal(await player.locator('video').count(),0);
   assert.equal(await retained.locator('#items article').count(),0);
   assert.ok(await other.getByText('Generated preview title · 0:01',{exact:true}).isVisible());
   await sign(account);
   await watch.goto(host.origin+watchPath);
   await watch.getByRole('link',{name:'Resume from 0:01'}).waitFor();
   await player.goto(host.origin+playerPath);
   await player.getByText('Sample position loaded.',{exact:true}).waitFor();
   host.revoke();
   // Browser focus events are emitted explicitly so headless foreground policy
   // cannot turn the revalidation assertion into a timing assumption.
   for(const page of [watch,player,account]){
    await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
    await page.getByText(/Your sample access ended/).waitFor();
   }
   assert.equal(await player.locator('video').count(),0);
   await watch.goto(host.origin);
   await watch.goBack();
   assert.equal(await watch.getByRole('link',{name:'Resume from 0:01'}).count(),0);
   await other.evaluate(()=>window.dispatchEvent(new Event('offline')));
   await other.getByText('You’re offline. Sign in again when connected.',{exact:true}).waitFor();
   assert.equal(await other.locator('#items article').count(),0);
   assert.deepEqual([...errors,...foreign],[]);
   console.log('PASS '+width+'px: confirmed logout clears same-browser Library/Watch/Player; separate browser unaffected, suspension checked on return, Back and offline do not restore protected display.');
  }finally{await ctx.close();await separate.close();await host.close();}
 }
}finally{await browser.close();}
