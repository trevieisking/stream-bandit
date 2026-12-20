import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {startPackageRollback} from './joined-package-rollback.mjs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright-core');
const archiveHash=createHash('sha256').update(await readFile(process.env.V11_PACKAGE_ARCHIVE)).digest('hex');
assert.equal(archiveHash,'290697bf4ac1cbb8d187908d70aa26b7892aa1e9afcebf1b6896bcbf9e1ddddc');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-background-networking']});
const paths={
 watch:'/watch-check/stream-bandit-watch-v11.0.001-build-018-test.html',
 player:'/watch-check/stream-bandit-player-v11.0.001-build-018-test.html?id=blue-hour'
};
try{
 for(const width of [390,1366]){
  const gateway=await startPackageRollback({packageDir:process.env.V11_PACKAGE_DIR,archiveHash,
   legacyDir:process.env.V11_LEGACY_DIR,legacyPins:process.env.V11_LEGACY_PINS,pgliteModule:process.env.PGLITE_MODULE});
  const ctx=await browser.newContext({viewport:{width,height:820},serviceWorkers:'block'});
  const external=[],errors=[];
  const req=(path,options)=>fetch(gateway.origin+path,{redirect:'manual',cache:'no-store',...options});
  async function exactLegacy(){
   for(const [path,expected] of [['/',gateway.legacy.get('/index.html')],...gateway.legacy]){
    const r=await req(path);assert.equal(r.status,200,path);
    assert.match(r.headers.get('cache-control'),/no-store/);
    assert.deepEqual(Buffer.from(await r.arrayBuffer()),expected,path);
   }
  }
  try{
   await ctx.route('**/*',r=>{
    if(new URL(r.request().url()).origin===gateway.origin)return r.continue();
    external.push(new URL(r.request().url()).origin);return r.abort();
   });
   const account=await ctx.newPage(),watch=await ctx.newPage(),player=await ctx.newPage(),hls=await ctx.newPage();
   for(const p of [account,watch,player,hls]){p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.message));}
   await exactLegacy();
   assert.equal((await req('/library')).status,404);
   await gateway.cut();
   for(const [path,dest] of gateway.routes){
    const r=await req(path+'?id=local-old-title');
    assert.equal(r.status,302);
    assert.equal(r.headers.get('location'),dest);
    assert.equal((await req(dest)).status,200);
   }
   for(const path of ['/manic-studio.html','/manic-records.html']){
    assert.deepEqual(Buffer.from(await (await req(path)).arrayBuffer()),gateway.legacy.get(path));
   }
   await account.goto(gateway.origin+'/library');
   const sign=()=>account.getByRole('button',{name:'Use sample sign-in'}).click();
   await sign();await account.getByText('Generated preview title · 0:01',{exact:true}).waitFor();
   await watch.goto(gateway.origin+paths.watch);
   await watch.getByRole('link',{name:'Resume from 0:01'}).waitFor();
   await player.goto(gateway.origin+paths.player);
   await player.getByText('Sample position loaded.',{exact:true}).waitFor();
   await hls.goto(gateway.origin+'/playback');
   await hls.waitForFunction(()=>typeof window.fixtureAdvance==='function');
   await hls.getByRole('button',{name:'Play',exact:true}).click();
   await hls.getByText('Playing',{exact:true}).waitFor();
   await gateway.rollback();
   await exactLegacy();
   for(const path of ['/library','/api/library','/session/check','/playback',paths.watch,paths.player])assert.equal((await req(path)).status,404,path);
   assert.equal((await req('/api/account/action',{method:'POST'})).status,405);
   for(const p of [account,watch,player]){
    await p.evaluate(()=>window.dispatchEvent(new Event('focus')));
    await p.getByText(/Your sample access ended/).waitFor();
   }
   assert.equal(await player.locator('video').count(),0);
   assert.equal(await account.locator('#items article').count(),0);
   await hls.evaluate(()=>window.fixtureAdvance());
   await hls.getByText('Playback interrupted; try again',{exact:true}).waitFor();
   assert.equal(await hls.locator('video').evaluate(v=>v.paused&&!v.hasAttribute('src')&&!v.srcObject),true);
   await watch.goto(gateway.origin);
   const back=await watch.goBack();assert.equal(back.status(),404);
   await gateway.cut();
   assert.equal((await ctx.request.get(gateway.origin+'/session/check')).status(),403);
   await account.goto(gateway.origin+'/library');await sign();
   await account.getByText('Generated preview title · 0:01',{exact:true}).waitFor();
   assert.deepEqual([...external,...errors],[]);
   console.log('PASS '+width+'px: seven V7 documents exact through rollback, four V11 bookmark redirects and Manic continuity, real test UI tabs and writes close, HLS access clears at lease renewal, no session retention on re-cut.');
  }finally{await ctx.close();await gateway.close();}
 }
}finally{await browser.close();}
