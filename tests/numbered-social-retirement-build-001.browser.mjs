import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {fileURLToPath, pathToFileURL} from 'node:url';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE);
const filename='stream-bandit-social-retirement-v7-13-102-build-001-test.html';
const artifact=fileURLToPath(new URL('../'+filename,import.meta.url));
const html=await readFile(artifact,'utf8'), fake='https://sb-numbered.test/'+filename, local=pathToFileURL(artifact).href;
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-background-networking','--enable-bfcache'],ignoreDefaultArgs:['--disable-back-forward-cache']});
try {
 for(const [mode,width] of [['served',320],['served',390],['served',1366],['offline-file',1366]]){
  const url=mode==='served'?fake:local;
  const ctx=await browser.newContext({viewport:{width,height:860},serviceWorkers:'block'});
  const errors=[];const external=[];
  try{
   await ctx.route(/^https?:/,r=>{
    const u=new URL(r.request().url());
    if(mode==='served'&&u.origin==='https://sb-numbered.test'&&u.pathname==='/'+filename)return r.fulfill({contentType:'text/html',body:html});
    if(mode==='served'&&u.origin==='https://sb-numbered.test'&&u.pathname==='/favicon.ico')return r.fulfill({status:404,body:''});
    external.push(u.href);return r.abort();
   });
   const c=await ctx.newPage(),watch=await ctx.newPage(),old=await ctx.newPage(),fresh=await ctx.newPage();
   for(const p of [c,watch,old,fresh]){p.setDefaultTimeout(6000);p.on('pageerror',e=>errors.push(e.message));}
   await c.goto(url);
   await c.getByRole('button',{name:'Reset test',exact:true}).click();
   await watch.goto(url+'?case=watch');
   await old.bringToFront();await old.goto(url+'?case=003');
   await old.getByRole('heading',{name:'Fictional Social page'}).waitFor();
   await old.getByRole('img',{name:'Fictional Social photo'}).waitFor();
   await fresh.goto(url+'?case=002');
   await fresh.getByRole('heading',{name:'Baseline: no separate Feed 002 page file'}).waitFor();
   await c.bringToFront();await c.getByRole('button',{name:'Simulate Social retirement'}).click();
   await old.bringToFront();await old.getByRole('heading',{name:'Social is no longer available here'}).waitFor();
   assert.equal(await old.getByRole('img',{name:'Fictional Social photo'}).count(),0);
   for(const item of ['001','002','003','groups','friends','profile']){
    await fresh.goto(url+'?case='+item);
    await fresh.getByRole('heading',{name:'Social is no longer available here'}).waitFor();
    assert.equal(await fresh.getByRole('img',{name:'Fictional Social photo'}).count(),0);
   }
   for(const item of ['002','003']){
    await old.goto(url+'?case='+item);await old.reload();
    await old.getByRole('heading',{name:'Social is no longer available here'}).waitFor();
    await old.getByRole('link',{name:'Return to Stream Bandit',exact:true}).click();
    await old.getByRole('heading',{name:'Watch',exact:true}).waitFor();
    await old.goBack({waitUntil:'commit'});
    await old.getByRole('heading',{name:'Social is no longer available here'}).waitFor();
   }
   await watch.getByRole('button',{name:'Open sample Library'}).click();
   await watch.getByText('Sample Library available',{exact:true}).waitFor();
   await watch.getByText('Fictional Stream Bandit session active',{exact:true}).waitFor();
   assert.ok(await c.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
   console.log('PASS '+mode+' '+width+'px: existing and new Social tabs, both old Feed cases, Back, reload, sample Watch, no live requests.');
  }finally{await ctx.close();}
 }
}finally{await browser.close();}
