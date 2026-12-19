import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright-core');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-background-networking']});
const base='https://v11-lease.test';
const dir=new URL('.',import.meta.url);
try{
for(const width of [1366,390,320]){
 const c=await browser.newContext({viewport:{width,height:820},serviceWorkers:'block'});
 const p=await c.newPage(), errors=[], all=new Set();
 let count=0,active=true,online=true, issued='';
 p.on('pageerror',e=>errors.push(e.message));
 await c.route('**/*',async route=>{
  const u=new URL(route.request().url()),path=u.pathname;
  if(u.origin===base){
   if(path==='/lease'){
    assert.equal(route.request().method(),'POST');
    count++;
    if(!online)return route.fulfill({status:503,json:{}});
    if(!active)return route.fulfill({status:403,json:{}});
    issued='fictional-grant-'+count;
    return route.fulfill({json:{url:'https://stream.mux.com/FictionalPlayback.m3u8?token='+issued,expiresAt:100000+count*60000}});
   }
   if(path==='/left')return route.fulfill({contentType:'text/html',body:'<title>Left private preview</title>'});
   const file={'/':'hls-lease-fixture.html','/lease-session.mjs':'lease-session.mjs','/hls-lease-player.mjs':'hls-lease-player.mjs','/hls.js':'node_modules/hls.js/dist/hls.min.js'}[path];
   if(file)return route.fulfill({body:await readFile(new URL(file,dir)),contentType:path==='/'?'text/html':'text/javascript'});
   return route.fulfill({status:404,body:''});
  }
  if(u.origin!=='https://stream.mux.com'){all.add(u.origin);return route.abort();}
  const headers={'access-control-allow-origin':base,'cache-control':'no-store'};
  if(u.searchParams.get('token')!==issued)return route.fulfill({status:403,headers,body:''});
  if(path==='/FictionalPlayback.m3u8'){
   const playlist=(await readFile(new URL('sample/index.m3u8',dir),'utf8')).replace(/^(index\d+\.ts)$/gm,'$1?token='+issued);
   return route.fulfill({headers,contentType:'application/vnd.apple.mpegurl',body:playlist});
  }
  if(/^\/index[0-3]\.ts$/.test(path))return route.fulfill({headers,contentType:'video/mp2t',body:await readFile(new URL('sample'+path,dir))});
  return route.fulfill({status:404,headers,body:''});
 });
 const play=()=>p.getByRole('button',{name:'Play',exact:true}).click();
 const advance=()=>p.evaluate(()=>window.fixtureAdvance());
 const status=text=>p.getByRole('status').getByText(text,{exact:true}).waitFor({timeout:10000});
 const media=()=>p.locator('video').evaluate(v=>({t:v.currentTime,width:v.videoWidth,paused:v.paused,ready:v.readyState,hasSrc:v.hasAttribute("src")||!!v.srcObject}));
 await p.goto(base);
 await play();await status('Playing');
 await p.waitForFunction(()=>document.querySelector('video')?.currentTime>.45);
 assert((await media()).width>0);
 await p.getByRole('button',{name:'Jump to four seconds'}).click();
 await p.waitForFunction(()=>document.querySelector('video')?.currentTime>4.12);
 const prior=(await media()).t;
 await advance();await status('Playing');
 assert.equal(count,2);assert((await media()).t>=prior-.15);
 await p.getByRole('button',{name:'Pause',exact:true}).click();await advance();
 await status('Link expired; press Play to check access');
 await p.waitForFunction(()=>{const v=document.querySelector('video');return v.paused&&!v.hasAttribute("src")&&!v.srcObject&&v.readyState===0;});
 assert.equal((await media()).hasSrc,false);assert.equal(count,2);
 active=false;await play();await status('Playback access is no longer available');
 assert.equal((await media()).hasSrc,false);assert.equal(count,3);
 await p.getByRole('button',{name:'Leave player'}).click();await p.waitForURL(base+'/left');
 await p.goBack();await p.locator("video").waitFor();assert.equal((await media()).hasSrc,false);
 assert.equal((await media()).paused,true);assert.equal(count,3);
 assert.deepEqual([...errors,...all],[]);
 console.log('PASS '+width+'px: decoded and advanced, renewed near the same point, cleared paused expiry, denied revoked renewal, Back did not recover old video.');
 await c.close();
}
}finally{await browser.close();}
