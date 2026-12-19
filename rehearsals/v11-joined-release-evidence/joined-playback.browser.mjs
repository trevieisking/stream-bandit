import assert from 'node:assert/strict';
import {launchJoinedFixture} from './joined-preview.mjs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright-core');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-background-networking']});
const dead='Playback access is no longer available';
try{
 for(const width of [320,390,1366]){
  const host=await launchJoinedFixture({visualDir:process.env.V11_VISUAL_DIR,accountDir:process.env.V11_ACCOUNT_DIR,
   playbackDir:process.env.V11_PLAYBACK_DIR,hlsFile:process.env.V11_HLS_FILE});
  const ctx=await browser.newContext({viewport:{width,height:820},serviceWorkers:'block'});
  const fresh=await browser.newContext({serviceWorkers:'block'});
  try{
   const foreign=[],errors=[];
   for(const c of [ctx,fresh])await c.route('**/*',r=>{
    if(new URL(r.request().url()).origin===host.origin)return r.continue();
    foreign.push(new URL(r.request().url()).origin);return r.abort();
   });
   const account=await ctx.newPage(), player=await ctx.newPage(), stranger=await fresh.newPage();
   for(const p of [account,player,stranger]){p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.message));}
   const play=async p=>{
    await p.waitForFunction(()=>typeof window.fixtureAdvance==='function');
    await p.getByRole('button',{name:'Play',exact:true}).click();
   };
   const readStatus=(p,s)=>p.getByRole('status').getByText(s,{exact:true}).waitFor();
   await account.goto(host.origin);
   await account.getByRole('link',{name:'Open fictional Library'}).click();
   const entry=account.getByRole('button',{name:'Use sample sign-in'});
   await entry.click();await account.getByText('Generated preview title · 0:42',{exact:true}).waitFor();
   await player.goto(host.origin);await player.getByRole('link',{name:'Open generated playback test'}).click();
   const [manifest]=await Promise.all([
    player.waitForResponse(r=>new URL(r.url()).pathname==='/playback/index.m3u8'&&r.ok()),play(player)
   ]);
   await readStatus(player,'Playing');
   const manifestURL=manifest.url();
   await player.waitForFunction(()=>document.querySelector('video').currentTime>.15);
   assert.equal((await fresh.request.get(manifestURL)).status(),403);
   await stranger.goto(host.origin+'/playback');await play(stranger);await readStatus(stranger,dead);
   await player.getByRole('button',{name:'Jump to four seconds'}).click();
   await player.waitForFunction(()=>document.querySelector('video').currentTime>4.03);
   host.advance();await player.evaluate(()=>window.fixtureAdvance());
   await readStatus(player,'Playing');
   assert.equal((await ctx.request.get(manifestURL)).status(),403);
   assert.ok(await player.locator('video').evaluate(v=>v.currentTime>3.8));
   await player.getByRole('button',{name:'Pause',exact:true}).click();
   host.advance();await player.evaluate(()=>window.fixtureAdvance());
   await readStatus(player,'Link expired; press Play to check access');
   const cleared=()=>player.waitForFunction(()=>{const v=document.querySelector('video');return v?.paused&&!v.hasAttribute('src')&&!v.srcObject;});
   await cleared();
   const logoutResponse=account.waitForResponse(r=>new URL(r.url()).pathname==='/auth/v1/logout');
   await account.getByRole('button',{name:'Sign out of this test'}).click();assert.equal((await logoutResponse).status(),204);
   await play(player);await readStatus(player,dead);await cleared();
   await player.getByRole('link',{name:'Leave player'}).click();
   await player.goBack();await cleared();
   await entry.click();await account.getByText('Generated preview title · 0:42',{exact:true}).waitFor();
   await player.reload();await play(player);await readStatus(player,'Playing');
   host.revoke();host.advance();await player.evaluate(()=>window.fixtureAdvance());
   await readStatus(player,dead);await cleared();
   assert.deepEqual([...errors,...foreign],[]);
   console.log('PASS '+width+'px: joined sign-in, decoded generated clip, signed-style grant bound to fixture viewer, renewal near same position, paused expiry, sign-out, Back, suspension, no outside requests.');
  }finally{await ctx.close();await fresh.close();await host.close();}
 }
}finally{await browser.close();}
