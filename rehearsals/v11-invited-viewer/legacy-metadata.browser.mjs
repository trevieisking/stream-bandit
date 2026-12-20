import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {randomUUID} from 'node:crypto';
import {resolve} from 'node:path';
import {makeProtectedLegacyPlayer} from './protected-legacy-player.mjs';
import {makeProtectedLegacyMetadata,renderProtectedLegacyShell} from './legacy-metadata.mjs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright-core');
const fork=process.env.V7_LEGACY_DIR,withPlayback=Boolean(process.env.V7_GENERATED_HLS_DIR);
const files={library:'library-global-helpers-v7-4-8-test.html',resume:'continue-watching-global-helpers-v7-3-9-test.html'};
const pages={};
for(const [k,v] of Object.entries(files))pages[k]=renderProtectedLegacyShell(await readFile(resolve(fork,v)),k);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-background-networking']});
const alpha='75186ccc-6494-4eb1-a97a-f30cbd68fed1', beta='ddbda0b5-34fb-4cf7-b26c-5a49df2accf7';
const publicCard={id:'25307e29-2574-4da1-87c9-09ea39a3c933',title:'Public sample catalogue card',year:2026,genres:['Fiction'],publicApproved:true};
const own={id:'01226e8c-2120-45f2-abad-d02d0d12d414',title:'Protected sample catalogue card',year:2025,genres:['Drama'],description:'A fictional production.',raw:'DO_NOT_SEND'};
const escape=s=>s.replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
try{
 for(const width of [320,390,1366]){
  const sessions=new Map();let time=Date.now();
  const playback=makeProtectedLegacyPlayer({fixtureMode:withPlayback,approvedId:own.id,now:()=>time,
   sourceDir:process.env.V7_GENERATED_HLS_DIR,playerDir:process.env.V7_PLAYER_DIR,hlsFile:process.env.V7_HLS_JS,
   authorize:async key=>{
    const viewer=sessions.get(key);
    return {allowed:viewer?.active===true&&viewer.id===alpha,binding:viewer?.binding,resumeSeconds:2.5};
   }});
  const read=makeProtectedLegacyMetadata({
   rehearsalOnly:true,fixturePlaybackId:withPlayback?own.id:null,identify:async session=>sessions.get(session),
   readPublic:async id=>[publicCard].filter(r=>!id||id===r.id),
   readPrivate:async (id,detail)=>[...(id===alpha?[own]:[]),publicCard].filter(r=>!detail||detail===r.id).map(r=>({...r,viewer:id})),
   readResume:async id=>id===alpha?[{...own,viewer:id,seconds:17.25,finished:false}]:[]
  });
  const paths=[];
  let origin;
  const server=createServer(async(req,res)=>{
   try{
    const url=new URL(req.url,origin),p=url.pathname;paths.push(p);
    const cookie=req.headers.cookie?.match(/fixture=([a-z0-9-]+)/)?.[1];
    const send=(status,body='',type='text/html; charset=utf-8')=>{
     res.writeHead(status,{'content-type':type,'cache-control':'private, no-store','referrer-policy':'no-referrer',
      'content-security-policy':"default-src 'none';script-src 'self';connect-src 'self';style-src 'unsafe-inline';img-src 'none';frame-ancestors 'none';base-uri 'none'"});
     res.end(body);
    };
    if(req.headers.host!==new URL(origin).host)return send(421);
    if(p==='/fixture-sign-in'&&req.method==='POST'&&req.headers.origin===origin){
     const id=randomUUID();
     sessions.set(id,{id:url.search==="?viewer=beta"?beta:alpha,active:true,binding:randomUUID()});
     res.setHeader('set-cookie','fixture='+id+'; Path=/; HttpOnly; SameSite=Strict');return send(204);
    }
    if(withPlayback&&(p==='/safe-player'||p.startsWith('/protected-player/')))return await playback(req,res,url,origin,cookie);
    if(p==='/protected-legacy-client.mjs')return send(200,await readFile(new URL('protected-legacy-client.mjs',import.meta.url)),'text/javascript');
    if(p==='/')return send(200,pages.library);
    if(p==='/resume')return send(200,pages.resume);
    if(p==='/safe-details'){
     const r=await read({path:'/protected/details/'+url.searchParams.get('id'),method:req.method,session:cookie});
     return send(r.status,r.status===200?'<h1>'+escape(r.body.items[0].title)+'</h1><p>Playback is paused for this rehearsal.</p>':'Title unavailable');
    }
    if(p.startsWith('/protected/')){
     const r=await read({path:p+(url.search||''),method:req.method,session:cookie});return send(r.status,JSON.stringify(r.body),'application/json');
    }
    return send(404,'Not available in this rehearsal');
   }catch{res.writeHead(500);res.end();}
  });
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  origin='http://127.0.0.1:'+server.address().port;
  const ctx=await browser.newContext({viewport:{width,height:820},serviceWorkers:'block'});
  const other=await browser.newContext({serviceWorkers:'block'});
  try{
   const external=[],errors=[];
   for(const c of [ctx,other])await c.route('**/*',r=>{
    if(new URL(r.request().url()).origin===origin)return r.continue();
    external.push(new URL(r.request().url()).origin);return r.abort();
   });
   const p=await ctx.newPage(),peer=await other.newPage();
   for(const pg of [p,peer]){pg.setDefaultTimeout(6500);pg.on('pageerror',e=>errors.push(e.message));}
   await p.goto(origin);
   const heading=(page,text)=>page.getByRole('heading',{name:text,exact:true});
   await heading(p,publicCard.title).waitFor();
   assert.equal(await heading(p,own.title).count(),0);
   await p.goto(origin+'/resume');
   await p.getByText('Sign in again to check your access.',{exact:true}).waitFor();
   const sign=(c,viewer)=>c.request.post(origin+'/fixture-sign-in?viewer='+viewer,{headers:{origin}});
   assert.equal((await sign(ctx,'alpha')).status(),204);
   assert.equal((await sign(other,'beta')).status(),204);
   await p.goto(origin);await heading(p,own.title).waitFor();
   await peer.goto(origin);await heading(peer,publicCard.title).waitFor();
   assert.equal(await heading(peer,own.title).count(),0);
   await p.locator('#localSearch').fill('protected');
   await heading(p,publicCard.title).waitFor({state:'hidden'});
   if(withPlayback)assert.match(await p.getByRole('link',{name:'Play sample',exact:true}).getAttribute('href'),/^\/safe-player\?id=[a-f0-9-]+$/);
   else assert.ok(await p.getByRole('button',{name:'Play unavailable'}).isDisabled());
   await p.getByRole('link',{name:'Details',exact:true}).click();
   await p.getByText('Playback is paused for this rehearsal.',{exact:true}).waitFor();
   assert.equal((await other.request.get(p.url())).status(),404);
   await p.goto(origin+'/resume');await p.getByText('Resume position: 17 seconds',{exact:true}).waitFor();
   await peer.goto(origin+'/resume');await peer.getByText('No saved positions to show.',{exact:true}).waitFor();
   assert.doesNotMatch(await p.content(),/DO_NOT_SEND|&src=/);
   if(withPlayback){
    await p.getByRole('link',{name:'Resume sample',exact:true}).click();
    await p.getByRole('heading',{name:'Protected Player rehearsal'}).waitFor();
    assert.equal((await peer.request.get(p.url()+'&src=legacy-source')).status(),404);
    await peer.goto(p.url());await peer.getByRole('button',{name:'Play sample',exact:true}).click();
    await peer.getByText('Sign in with playback access to watch this sample.',{exact:true}).waitFor();
    const [manifest]=await Promise.all([
     p.waitForResponse(r=>new URL(r.url()).pathname.endsWith('/media/index.m3u8')&&r.ok()),
     p.getByRole('button',{name:'Play sample',exact:true}).click()
    ]);
    await p.getByText('Playing the protected sample.',{exact:true}).waitFor();
    await p.waitForFunction(()=>{const v=document.querySelector('video');return v.videoWidth>0&&v.currentTime>2.48;});
    assert.equal((await other.request.get(manifest.url())).status(),403);
    time+=60001;
    assert.equal((await ctx.request.get(manifest.url())).status(),403);
    await p.evaluate(()=>window.dispatchEvent(new Event('focus')));
    await p.getByText('Playback access ended.',{exact:true}).waitFor();
    assert.ok(await p.locator('video').evaluate(v=>!v.hasAttribute('src')&&!v.srcObject));
    await p.getByRole('button',{name:'Play sample',exact:true}).click();
    await p.getByText('Playing the protected sample.',{exact:true}).waitFor();
    for(const s of sessions.values())if(s.id===alpha)s.active=false;
    await p.evaluate(()=>window.dispatchEvent(new Event('focus')));
    await p.getByText('Playback access ended.',{exact:true}).waitFor();
    await p.goto(origin+'/resume');
   }else{
    for(const s of sessions.values())if(s.id===alpha)s.active=false;
    await p.evaluate(()=>window.dispatchEvent(new Event('focus')));
   }
   await p.getByText('Sign in again to check your access.',{exact:true}).waitFor();
   assert.equal(await p.getByText('Resume position: 17 seconds').count(),0);
   assert.deepEqual([...external,...errors],[]);
   assert.ok(!paths.some(p=>p.includes('/rest/v1/')||p.includes('/player-one')));
   console.log('PASS '+width+'px: pinned V7 layout, approved public cards, own protected Library/resume/details, hidden raw source, '+(withPlayback?'protected playback/expiry':'paused playback')+', withdrawal on return.');
  }finally{await ctx.close();await other.close();server.closeAllConnections();await new Promise(ok=>server.close(ok));}
 }
}finally{await browser.close();}
