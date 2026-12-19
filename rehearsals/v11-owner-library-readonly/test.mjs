import assert from 'node:assert/strict';
import {makeLibrary} from './server.mjs';
const provider='https://fixture.supabase.co',key='sb_publishable_fixture',id='75186ccc-6494-4eb1-a97a-f30cbd68fed1';
const token='fictional.session.token.42';
const calls=[];
let mode='good';
const service=makeLibrary({provider,key,transport:async (u,opts)=>{
 calls.push({path:u.pathname,params:u.searchParams,opts});
 assert.equal(opts.headers.authorization,'Bearer '+token);
 assert.equal(opts.headers.apikey,key);
 if(u.pathname==='/auth/v1/user')return Response.json(mode==='expired'?{}:{id},{status:mode==='expired'?401:200});
 if(u.pathname==='/rest/v1/sb_profiles')return Response.json([{id,account_status:mode==='inactive'?'suspended':'active'}]);
 if(u.pathname==='/rest/v1/rpc/sb_is_owner')return Response.json(mode!=='ordinary');
 if(u.pathname==='/rest/v1/sb_movies')return Response.json(Array.from({length:51},(_,i)=>({
   title:i===0?'<img src=x onerror=alert(1)>':'Fictional sample '+i,
   owner_id:mode==='other'?'82220fa2-fd03-404c-8fcf-44bf1770d35c':id,
   status:mode==='draft'?'draft':'published',
   year:'2026',genres:['Drama'],mux_playback_url:'https://stream.mux.com/DO_NOT_EXPOSE'
 })));
 throw Error('Unexpected request');
}});
async function invoke(url,method='GET',bearer){
 let status,headers,body;
 await service({url,method,headers:bearer?{authorization:'Bearer '+bearer}:{}},{writeHead(s,h){status=s;headers=h},end(b){body=Buffer.from(b).toString()}});
 return {status,headers,body};
}
assert.equal((await invoke('/api/library')).status,401);assert.equal(calls.length,0);
assert.equal((await invoke('/api/library?owner=someone','GET',token)).status,404);assert.equal(calls.length,0);
assert.equal((await invoke('/api/library','POST',token)).status,405);assert.equal(calls.length,0);
for(const [mock,code,backendReads] of [['expired',401,1],['inactive',403,2],['ordinary',403,3],['other',502,4],['draft',502,4]]){
 mode=mock;calls.length=0;assert.equal((await invoke('/api/library','GET',token)).status,code);assert.equal(calls.length,backendReads);
}
mode='good';calls.length=0;const result=await invoke('/api/library?page=2','GET',token);
assert.equal(result.status,200);assert.match(result.headers['cache-control'],/no-store/);
assert.equal(result.headers.vary,'Authorization');
assert.equal(JSON.parse(result.body).items.length,50);
assert.equal(JSON.parse(result.body).hasNext,true);assert.doesNotMatch(result.body,/DO_NOT_EXPOSE|owner_id/);
const request=calls.at(-1);assert.equal(request.params.get('owner_id'),'eq.'+id);
assert.equal(request.params.get('status'),'eq.published');assert.equal(request.params.get('offset'),'100');
assert.deepEqual(calls.map(c=>[c.path,c.opts.method]),[['/auth/v1/user','GET'],['/rest/v1/sb_profiles','GET'],['/rest/v1/rpc/sb_is_owner','POST'],['/rest/v1/sb_movies','GET']]);
const html=await invoke('/library');assert.match(html.body,/Private Library/);
for(const x of ['/server.mjs','/.env','/test.mjs'])assert.equal((await invoke(x)).status,404);
console.log('PASS: owner and active checks precede the scoped read; unpublished or foreign rows rejected; no media URLs, mutations or sensitive files served.');

const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright-core');
const b=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-background-networking']});
try{for(const width of [320,390,1366]){
 const c=await b.newContext({viewport:{width,height:800},serviceWorkers:'block'});
 try{
  const p=await c.newPage();p.setDefaultTimeout(6500);
  const home='https://library-fixture.test',network=[];
  await c.route('**/*',async route=>{
   const req=route.request(),u=new URL(req.url());
   if(u.origin===provider){
    network.push(u.pathname+u.search);
    if(u.pathname.endsWith('/token'))return route.fulfill({status:200,json:{access_token:token,refresh_token:'fixture-do-not-store'},headers:{'access-control-allow-origin':home,'access-control-allow-headers':'*'}});
    if(u.pathname.endsWith('/logout'))return route.fulfill({status:204,headers:{'access-control-allow-origin':home,'access-control-allow-headers':'*'}});
    return route.abort();
   }
   assert.equal(u.origin,home);
   const v=await invoke(u.pathname+u.search,req.method(),(await req.allHeaders()).authorization?.replace(/^Bearer /,''));
   return route.fulfill(v);
  });
  await p.goto(home+'/library');await p.getByLabel('Email',{exact:true}).fill('owner@example.test');
  await p.getByLabel('Password',{exact:true}).fill('fictional');
  await p.getByRole('button',{name:'Sign in',exact:true}).click();
  await p.getByRole('heading',{name:'Your titles',exact:true}).waitFor();
  assert.equal(await p.locator('#items img').count(),0);
  assert.equal(await p.evaluate(()=>localStorage.length+sessionStorage.length),0);
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await p.getByRole('button',{name:'Next',exact:true}).click();
  await p.getByText(/Page 2 · 50 titles/).waitFor();
  await p.getByRole('button',{name:'Sign out of this test'}).click();
  await p.getByText('Signed out of this test.',{exact:true}).waitFor();
  assert.equal(await p.locator('#items article').count(),0);
  assert.deepEqual(network,['/auth/v1/token?grant_type=password','/auth/v1/logout?scope=local']);
  await p.reload();assert.equal(await p.getByRole('heading',{name:'Your titles'}).isVisible(),false);
  console.log('PASS '+width+'px: sign-in, owner-only titles, safe text rendering, paging, no browser-stored session, local sign-out clears titles and reload stays signed out.');
 }finally{await c.close();}
}}finally{await b.close();}
