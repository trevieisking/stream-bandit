import assert from 'node:assert/strict';
import {startBrowserMuxIntake} from './browser-mux-intake.mjs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright-core');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-background-networking']});
try{
 for(const width of [390,1366]){
  const host=await startBrowserMuxIntake({clipFile:process.env.V11_MUX_CLIP,playerDir:process.env.V11_PLAYER_DIR,
   hlsFile:process.env.V11_HLS_FILE,pgliteModule:process.env.PGLITE_MODULE});
  const ctx=await browser.newContext({viewport:{width,height:800},serviceWorkers:'block'});
  const fresh=await browser.newContext({serviceWorkers:'block'});
  try{
   const outside=[],errors=[];
   for(const c of [ctx,fresh])await c.route('**/*',r=>{
    if(new URL(r.request().url()).origin===host.origin)return r.continue();
    outside.push(new URL(r.request().url()).origin);return r.abort();
   });
   const p=await ctx.newPage(),peer=await ctx.newPage(),unknown=await fresh.newPage();
   for(const pg of [p,peer,unknown]){pg.on('pageerror',e=>errors.push(e.message));pg.setDefaultTimeout(8000);await pg.goto(host.origin);}
   const button=(page,name)=>page.getByRole('button',{name,exact:true});
   const result=(page,text)=>page.getByRole('status').getByText(text,{exact:true}).waitFor();
   const send=page=>button(page,'Upload generated sample').click();
   const play=page=>button(page,'Check and play sample').click();
   await send(unknown);await result(unknown,'Fictional owner sign-in required.');
   assert.deepEqual(host.counts(),{create:0,transfer:0,sign:0,external:0});
   await button(p,'Use fictional owner sign-in').click();await result(p,'Fictional owner signed in.');
   await play(p);await result(p,'No approved sample is ready.');
   const observed=page=>Promise.all([
    page.waitForResponse(r=>new URL(r.url()).pathname==='/transfer'),send(page)
   ]).then(([r])=>r);
   const submissions=await Promise.all([observed(p),observed(peer)]);
   assert.deepEqual(submissions.map(r=>r.status()).sort(),[202,409]);
   for(const r of submissions)assert.doesNotMatch(await r.text(),/storage\.googleapis|FixtureUpload|FixtureAsset|Signature/);
   assert.deepEqual(host.counts(),{create:1,transfer:1,sign:0,external:0});
   await play(p);await result(p,'Still processing.');
   host.advance('preparing');await play(p);await result(p,'Still processing.');
   host.advance('public');await play(p);await result(p,'No approved sample is ready.');
   assert.equal(host.counts().sign,0);
   host.advance('ready');
   const [decoded]=await Promise.all([
    p.waitForResponse(r=>new URL(r.url()).pathname==='/sample/index.m3u8'&&r.ok()),play(p)
   ]);
   await result(p,'Playing the uploaded sample.');
   await p.waitForFunction(()=>{const v=document.querySelector('video');return v.videoWidth>0&&v.currentTime>.1;});
   assert.equal((await fresh.request.get(decoded.url())).status(),403);
   await button(p,'Sign out').click();await result(p,'Signed out.');
   assert.equal((await ctx.request.get(decoded.url())).status(),403);
   await play(p);await result(p,'Fictional owner sign-in required.');
   assert.equal(await p.locator('video').evaluate(v=>v.paused&&!v.hasAttribute('src')&&!v.srcObject),true);
   assert.deepEqual(host.counts(),{create:1,transfer:1,sign:1,external:0});
   assert.deepEqual([...outside,...errors],[]);
   console.log('PASS '+width+'px: one durable upload from two tabs, byte-matched transferred clip, processing/prepare, public asset denied, same generated clip decoded, another browser and sign-out denied.');
  }finally{await ctx.close();await fresh.close();await host.close();}
 }
}finally{await browser.close();}
