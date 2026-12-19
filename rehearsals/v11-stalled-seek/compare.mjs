const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright-core");
import http from 'node:http';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const dir=new URL('.',import.meta.url);
const server=http.createServer(async (req,res)=>{
  const {pathname,searchParams}=new URL(req.url,'http://localhost');
  const path=pathname === '/' ? '/index.html' : pathname;
  if (/^\/(hi|lo)\/10\.ts$/.test(path)) touched.push(path);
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
let mode,touched;
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port+'/';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});

const modes=['normal','slow','both'];
try {
  for(const modeName of modes) {
    for(const [player,quality] of [['hls','auto'],['mux','auto'],['mux','low'],['mux','auto'],['hls','auto']]) {
      mode=modeName; touched=[];
      const page=await browser.newPage({viewport:{width:1366,height:844}});
      await page.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
      try {
        await page.goto(base+'mux-comparison.html?player='+player+'&quality='+quality);
        await page.waitForFunction(()=>window.test);
        const ms=await page.evaluate(()=>window.test(20.25));
        console.log(JSON.stringify({player,quality,mode,ms,chunks:touched}));
      } catch(e) {
        process.exitCode=1;
        console.log(JSON.stringify({player,quality,mode,error:e.message,chunks:touched}));
      } finally {await page.close();}
    }
  }
}finally{await browser.close();server.closeAllConnections();server.close();}
