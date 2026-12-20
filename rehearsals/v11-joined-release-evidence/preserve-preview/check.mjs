import {strict as a} from 'node:assert';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {composePreview} from './compose.mjs';
const dir=process.argv[2], assets={};
if(!dir||!process.env.PLAYWRIGHT_MODULE||!process.env.CHROMIUM_BIN)throw Error('Pass exact baseline dist directory, PLAYWRIGHT_MODULE and CHROMIUM_BIN');
const expected=[
 ['/', 'index.html','ee1de046014f99b73b1fb6d44ef047be7a3c6e26a6a5713a77c055eaa9c89fd8'],
 ['/studio.css','studio.css','53f210902e5683289fee5406574358549d93c9e68a865992b6204de2f5b4d661'],
 ['/studio.mjs','studio.mjs','11915e0681ea2011a3df56bd783bb4a630303fce593214207b4f1c64c3417de6']];
const hash=b=>createHash('sha256').update(b).digest('hex');
const route=composePreview({assets});
for(const [url,file,sha] of expected){
 assets[url]=await readFile(dir+'/'+file);
 const get=await route.fetch(new Request('https://example.invalid'+url));
 a.equal(get.status,200);a.equal(hash(Buffer.from(await get.arrayBuffer())),sha);
 const head=await route.fetch(new Request('https://example.invalid'+url,{method:'HEAD'}));
 a.equal(head.status,200);a.equal(await head.text(),'');
}
for(const [url,status] of [['/v11',503],['/v11/',503],['/v11/api/library',404],['/api/library',404],['/v11/config',404]]){
 const res=await route.fetch(new Request('https://example.invalid'+url));
 a.equal(res.status,status);a.match(res.headers.get('cache-control'),/no-store/);
}
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE);
const server=createServer(async(req,res)=>{
 const reply=await route.fetch(new Request('https://example.invalid'+req.url,{method:req.method}));
 res.writeHead(reply.status,Object.fromEntries(reply.headers));res.end(Buffer.from(await reply.arrayBuffer()));
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const url='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN,args:['--no-sandbox']});
try{
for(const width of [390,1366]){
 const ctx=await browser.newContext({viewport:{width,height:844}});
 await ctx.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort());
 const page=await ctx.newPage();const errors=[];
 page.on('pageerror',e=>errors.push(String(e)));
 let dashboard=await page.goto(url+'/');
 a.equal(dashboard.status(),200);
 a.match(await page.title(),/Stream Bandit.*Builder Preview/);
 a.match(await page.locator('body').innerText(),/Build your watch site/);
 await page.getByRole('button',{name:'+ Page',exact:true}).click();
 a.ok(await page.getByText('Site pages',{exact:true}).isVisible());
 a.equal((await page.request.get(url+'/studio.mjs')).status(),200);
 a.equal((await page.request.get(url+'/studio.css')).status(),200);
 const lock=await page.goto(url+'/v11');a.equal(lock.status(),503);
 a.match(await page.locator('body').innerText(),/locked for verification/);
 await page.goBack();
 a.match(await page.title(),/Stream Bandit.*Builder Preview/);
 a.deepEqual(errors,[]);
 await ctx.close();
 console.log(width+'px: verified original preview, locked V11 and Back.');
}
} finally{await browser.close();await new Promise(ok=>server.close(ok));}
console.log('Verified three exact baseline byte hashes; five route gates; no provider connected.');
