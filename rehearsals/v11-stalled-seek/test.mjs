const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright-core");
import http from 'node:http';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const dir=new URL('.',import.meta.url);
const server=http.createServer(async (req,res)=>{
  const {pathname,searchParams}=new URL(req.url,'http://localhost');
  const path=pathname === '/' ? '/index.html' : pathname;
  const stall = mode === 'slow' && path==='/hi/10.ts' || mode==='both' && /^\/(hi|lo)\/10\.ts$/.test(path);
  if(stall) await new Promise(r=>setTimeout(r,path.startsWith('/hi')?2400:4100));
  if(res.destroyed)return;
  try {
    const contents=await readFile(new URL('.'+path,dir));
    const ext=path.split('.').pop();
    res.writeHead(200,{'Content-Type':({html:'text/html',js:'text/javascript',m3u8:'application/vnd.apple.mpegurl',ts:'video/mp2t'})[ext],'Cache-Control':'no-store'});
    res.end(contents);
  }catch{res.writeHead(404).end();}
});
let mode;
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port+'/';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
try {
 const results=[];
 for(const width of [1366,390,320]) {
   async function run(label,m,baseline,paused=false,second=0,target=20.25) {
     mode=m;
     const page=await browser.newPage({viewport:{width,height:844}});
     try {
       await page.goto(base+(baseline?'?baseline':''));
       await page.waitForFunction(()=>window.measure);
       const x=await page.evaluate(p=>window.measure(...p),[target,paused,second]);
       const fallback=x.logs.filter(l=>l[0]==='fallback');
       const out={width,label,ms:x.ms,fallbacks:fallback.length,auto:x.auto,paused:x.paused,lowBuffer:x.logs.some(x=>x[0]==='FRAG_BUFFERED'&&x[2]===0&&x[3]===10)};
       results.push(out);
       console.log(JSON.stringify(out));
       assert.equal(x.paused,paused);
       assert.equal(x.auto,true);
       return out;
     } finally{await page.close();}
   }
   const baseSlow=await run('baseline slow','slow',true);
   const fixSlow=await run('candidate slow','slow',false);
   assert.equal(fixSlow.fallbacks,1);
   assert(fixSlow.lowBuffer);
   assert(fixSlow.ms+750<baseSlow.ms);
   assert.equal((await run('normal seek','normal',false)).fallbacks,0);
   assert.equal((await run('second seek cancels first','slow',false,false,12.25)).fallbacks,0);
   assert.equal((await run('paused seek stays paused','slow',false,true)).fallbacks,0);
   assert.equal((await run('both slow: bounded fallback','both',false)).fallbacks,1);
 }
}finally{await browser.close();server.closeAllConnections();server.close();}
