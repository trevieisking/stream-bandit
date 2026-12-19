import assert from 'node:assert/strict';
import {launchJoinedFixture} from './joined-preview.mjs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright-core');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-background-networking']});
const pathname='/api/account/action';
try{
 for(const width of [320,390,1366]){
  const host=await launchJoinedFixture({visualDir:process.env.V11_VISUAL_DIR,accountDir:process.env.V11_ACCOUNT_DIR,
   writesDir:process.env.V11_WRITES_DIR,pgliteModule:process.env.PGLITE_MODULE,
   playbackDir:process.env.V11_PLAYBACK_DIR,hlsFile:process.env.V11_HLS_FILE});
  const ctx=await browser.newContext({viewport:{width,height:820},serviceWorkers:'block'});
  const other=await browser.newContext({serviceWorkers:'block'});
  const foreign=[],errors=[];
  try{
   for(const c of [ctx,other])await c.route('**/*',r=>{
    if(new URL(r.request().url()).origin===host.origin)return r.continue();
    foreign.push(new URL(r.request().url()).origin);return r.abort();
   });
   const library=await ctx.newPage(), saves=await ctx.newPage(), stale=await ctx.newPage(), visitor=await other.newPage();
   for(const p of [library,saves,stale,visitor]){p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.message));}
   const sign=()=>library.getByRole('button',{name:'Use sample sign-in'}).click();
   const open=p=>p.goto(host.origin+'/save-check');
   await visitor.goto(host.origin+'/save-check');
   await visitor.getByText('Sign in to the fictional Library first.',{exact:true}).waitFor();
   assert.ok(await visitor.getByRole('button',{name:'Save position'}).isDisabled());
   await library.goto(host.origin+'/library');await sign();
   await library.getByText('Generated preview title · 0:42',{exact:true}).waitFor();
   await open(saves);await open(stale);
   const write=async(p,name,wanted)=>{
    const [r]=await Promise.all([
     p.waitForResponse(r=>new URL(r.url()).pathname===pathname),
     p.getByRole('button',{name,exact:true}).click()
    ]);
    assert.equal(r.status(),wanted);
   };
   const shelf=async(name,present)=>{
    await library.getByRole('button',{name,exact:true}).click();
    const pane=library.locator('#account-list');
    if(present)await pane.getByText('Generated preview title',{exact:true}).waitFor();
    else await library.getByText('No matching entries in this private catalogue.',{exact:true}).waitFor();
    assert.equal(await pane.getByText('Generated preview title',{exact:true}).count(),present?1:0);
   };
   for(const label of ['Likes','Favourites','Watchlist']){
    await shelf(label,false);
    await write(saves,'Add '+label,200);await shelf(label,true);
    await write(saves,'Add '+label,200);await shelf(label,true);
    await write(saves,'Remove '+label,200);await shelf(label,false);
   }
   await saves.getByLabel('Watch position').fill('67');await write(saves,'Save position',200);
   await stale.getByLabel('Watch position').fill('12');await write(stale,'Save position',409);
   await stale.getByText('Position changed in another tab. Reload this test.',{exact:true}).waitFor();
   assert.equal(await saves.getByLabel('Watch position').inputValue(),'67');
   await stale.reload();assert.equal(await stale.getByLabel('Watch position').inputValue(),'67');
   await stale.getByLabel('Watch position').fill('20');await write(stale,'Save position',200);
   const logout=library.waitForResponse(r=>new URL(r.url()).pathname==='/auth/v1/logout');
   await library.getByRole('button',{name:'Sign out of this test'}).click();assert.equal((await logout).status(),204);
   await write(stale,'Save position',401);
   await sign();await library.getByText('Generated preview title · 0:20',{exact:true}).waitFor();
   await open(saves);await saves.getByRole('button',{name:'Add Likes',exact:true}).waitFor();
   host.revoke();await write(saves,'Add Likes',403);
   assert.deepEqual(await host.fixtureSentinel(),{seconds:17,counts:[1,1,1]});
   assert.deepEqual([...errors,...foreign],[]);
   console.log('PASS '+width+'px: database-backed Likes/Favourites/Watchlist add twice/remove, Continue Watching write/readback, stale saves denied, intentional rewind, sign-out and suspension deny, other viewer unchanged.');
  }finally{await ctx.close();await other.close();await host.close();}
 }
}finally{await browser.close();}
