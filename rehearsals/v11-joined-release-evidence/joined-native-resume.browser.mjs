import assert from 'node:assert/strict';
import {launchJoinedFixture} from './joined-preview.mjs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright-core');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-background-networking']});
try{
 for(const width of [320,390,1366]){
  const host=await launchJoinedFixture({visualDir:process.env.V11_VISUAL_DIR,accountDir:process.env.V11_ACCOUNT_DIR,
   writesDir:process.env.V11_WRITES_DIR,pgliteModule:process.env.PGLITE_MODULE,connectVisualSaves:true,connectPlayerResume:true});
  const ctx=await browser.newContext({viewport:{width,height:820},serviceWorkers:'block'});
  const outside=[],errors=[];
  const playerURL=host.origin+'/watch-check/stream-bandit-player-v11.0.001-build-018-test.html?id=blue-hour';
  const open=async p=>{await p.goto(playerURL);await p.getByText('Sample position loaded.',{exact:true}).waitFor();};
  const position=p=>p.locator('video').evaluate(v=>v.currentTime);
  const near=async(p,n)=>assert.ok(Math.abs((await position(p))-n)<.22);
  const perform=async(p,action,status)=>{
   const [r]=await Promise.all([p.waitForResponse(x=>new URL(x.url()).pathname==='/api/account/action'),action()]);
   assert.equal(r.status(),status);return r;
  };
  const seekPause=(p,n)=>p.locator('video').evaluate(async(v,n)=>{
   await v.play();
   await new Promise(resolve=>{v.addEventListener('seeked',resolve,{once:true});v.currentTime=n;});
   v.pause();
  },n);
  try{
   await ctx.route('**/*',r=>{
    if(new URL(r.request().url()).origin===host.origin)return r.continue();
    outside.push(new URL(r.request().url()).origin);return r.abort();
   });
   const library=await ctx.newPage(), first=await ctx.newPage(), old=await ctx.newPage();
   for(const p of [library,first,old]){p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.message));}
   await library.goto(host.origin+'/library');
   const sign=()=>library.getByRole('button',{name:'Use sample sign-in'}).click();
   await sign();await library.getByText('Generated preview title · 0:01',{exact:true}).waitFor();
   await open(first);await open(old);await near(first,1.25);
   await perform(first,()=>seekPause(first,4.15),200);
   await first.getByText('Sample position saved.',{exact:true}).waitFor();
   await perform(old,()=>seekPause(old,2.2),409);
   await old.getByText('Position changed in another tab. Reload to resume.',{exact:true}).waitFor();
   await open(first);await near(first,4.15);
   await first.goto(host.origin+'/watch-check/stream-bandit-watch-v11.0.001-build-018-test.html');
   await first.getByRole('region',{name:'Continue watching'}).getByRole('link',{name:'Resume from 0:04'}).click();
   await first.getByText('Sample position loaded.',{exact:true}).waitFor();
   await near(first,4.15);
   const reset=()=>first.getByRole('button',{name:'Start from beginning'}).click();
   await perform(first,reset,200);await near(first,0);
   await first.getByText('Sample position saved.',{exact:true}).waitFor();
   await open(first);await near(first,0);
   await perform(first,()=>first.locator('video').evaluate(async v=>{await v.play();v.currentTime=v.duration-.18;}),200);
   await first.getByText('Sample marked watched.',{exact:true}).waitFor();
   await open(first);await near(first,0);
   await open(old);
   const logout=library.waitForResponse(r=>new URL(r.url()).pathname==='/auth/v1/logout');
   await library.getByRole('button',{name:'Sign out of this test'}).click();await logout;
   await sign();await library.getByText('No unfinished titles in this private catalogue.').waitFor();
   await perform(old,()=>seekPause(old,3),403);
   await old.getByText('Your fictional sign-in ended. Position not saved.',{exact:true}).waitFor();
   assert.deepEqual(await host.fixtureSentinel(),{seconds:17,counts:[1,1,1]});
   assert.deepEqual([...outside,...errors],[]);
   console.log('PASS '+width+'px: actual Player pause/refresh/Continue Watching/restart/finished, stale tab and prior sign-in denied, other fixture untouched.');
  }finally{await ctx.close();await host.close();}
 }
}finally{await browser.close();}
