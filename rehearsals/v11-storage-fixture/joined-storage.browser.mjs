import assert from 'node:assert/strict';
import {readFile,writeFile,unlink} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {randomUUID} from 'node:crypto';
import {stitchStorage} from './stitch-storage.mjs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright-core');
const root=resolve(process.env.V11_PACKAGE_DIR??'.'),joined=resolve(root,'joined'),sample=resolve(joined,'joined-logo-generated-'+randomUUID()+'.mjs');
const original=await readFile(resolve(joined,'joined-preview.mjs'),'utf8');
await writeFile(sample,stitchStorage(original,new URL('./storage-route.mjs',import.meta.url).href,new URL('./logo-panel-snippet.mjs',import.meta.url).href),{flag:'wx'});
const {launchJoinedFixture}=await import(pathToFileURL(sample).href);
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-background-networking']});
 for(const width of [320,390,1366]){
  const h=await launchJoinedFixture({visualDir:resolve(root,'visual'),accountDir:resolve(root,'account'),
   playbackDir:resolve(root,'playback'),hlsFile:resolve(root,'vendor/dist/hls.min.js'),
   writesDir:resolve(root,'writes'),pgliteModule:process.env.PGLITE_MODULE,connectVisualSaves:true,connectPlayerResume:true,guardTabs:true});
  const user=await browser.newContext({viewport:{width,height:850},serviceWorkers:'block'}),guest=await browser.newContext({serviceWorkers:'block'});
  try{
   const errors=[],external=[];
   for(const c of [user,guest])await c.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin===h.origin||u.protocol==='blob:')return r.continue();external.push(u.origin);return r.abort();});
   const p=await user.newPage(), no=await guest.newPage(), player=await user.newPage();
   for(const pg of [p,no,player]){pg.setDefaultTimeout(7000);pg.on('pageerror',e=>errors.push(e.message));}
   const button=(name)=>p.getByRole('button',{name,exact:true});
   const storage=p.locator('#fixture-logo-status'), img=p.locator('#fixture-logo-preview');
   await no.goto(h.origin+'/library');assert.equal(await no.getByRole('heading',{name:'Generated logo test'}).isVisible(),false);
   assert.equal((await no.request.get(h.origin+'/fixture-storage/header-logo')).status(),401);
   await p.goto(h.origin+'/library');await button('Use sample sign-in').click();
   await p.getByRole('heading',{name:'Your titles',exact:true}).waitFor();
   await button('Read sample logo').click();await storage.getByText('Storage disconnected.',{exact:true}).waitFor();
   assert.equal(await img.isVisible(),false);
   assert.equal(await h.connectStorage(),'ready');
   await button('Save sample logo').click();await storage.getByText('Generated logo loaded.',{exact:true}).waitFor();
   await p.waitForFunction(()=>document.querySelector('#fixture-logo-preview')?.naturalWidth===16);
   const url=await img.getAttribute('src');assert.match(url,/^blob:/);
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   await player.goto(h.origin+'/playback');
   await player.getByRole('button',{name:'Play',exact:true}).click();
   await player.waitForFunction(()=>document.querySelector('video')?.currentTime>.12);
   h.disconnectStorage();await p.bringToFront();await button('Read sample logo').click();
   await storage.getByText('Storage disconnected.',{exact:true}).waitFor();
   assert.equal(await img.getAttribute('src'),null);
   await p.getByRole('heading',{name:'Your titles',exact:true}).waitFor();
   assert.equal(await p.evaluate(x=>fetch(x).then(()=>false,()=>true),url),true);
   assert.equal(await h.connectStorage(),'ready');await button('Read sample logo').click();
   await p.waitForFunction(()=>document.querySelector('#fixture-logo-preview')?.naturalWidth===16);
   await button('Sign out of this test').click();
   await button('Use sample sign-in').waitFor();assert.equal(await img.getAttribute('src'),null);
   assert.equal((await p.request.get(h.origin+'/fixture-storage/header-logo')).status(),401);
   assert.equal(await p.getByRole('heading',{name:'Your titles',exact:true}).isVisible(),false);
   assert.deepEqual(external,[]);assert.deepEqual(errors,[]);
   console.log('PASS '+width+'px: Library, generated playback, private logo save/read, disconnect and sign-out clear image');
  }finally{await user.close();await guest.close();await h.close();}
 }
}finally{await browser?.close();await unlink(sample);}
