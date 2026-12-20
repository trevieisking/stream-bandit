import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import assert from 'node:assert/strict';
import {mountAccountAssets,makeAccountRoute} from './prefix-account.mjs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE);
const source=process.env.V11_ACCOUNT_ASSET_DIR;
if(!source)throw Error('Set V11_ACCOUNT_ASSET_DIR to exact Build 018 package account/');
const [html,js,css]=await Promise.all(['index.html','app.js','style.css'].map(n=>readFile(source+'/'+n,'utf8')));
const assets=mountAccountAssets({html,js,css}), provider='https://fixtureonly.supabase.co', key='sb_publishable_fixture_only';
let host=null, apiHits=[];
const route=makeAccountRoute({assets,provider,key,expectedOwner:'fixture-site-owner',getHostVisitor:async()=>host,
 api:{async fetch(request){
  const path=new URL(request.url).pathname;apiHits.push(path);
  if(request.headers.get('authorization')!=='Bearer fictional.sb.test.session')return new Response(null,{status:401});
  if(path==='/v11/api/library')return Response.json({items:[{title:'Fictional owned title',genres:[],year:'2020',poster:null}],hasNext:false});
  if(path==='/v11/api/continue')return Response.json({items:[{title:'Fictional owned title',seconds:15}]});
  if(path==='/v11/api/account/playlists')return Response.json({items:[{title:'Sample playlist',titles:['Fictional owned title']}],hasNext:false});
  return new Response(null,{status:404});
 }}});
const probe=(path,headers)=>route.fetch(new Request('https://example.invalid'+path,{headers}));
assert.equal((await probe('/v11/account/config',{'oai-authenticated-user-id':'fixture-site-owner'})).status,404);
assert.equal((await probe('/v11/api/library')).status,404);assert.deepEqual(apiHits,[]);
host='somebody-else';assert.equal((await probe('/v11/account')).status,404);
host='fixture-site-owner';assert.equal((await probe('/v11/api/library')).status,401);
assert.equal((await probe('/api/library')).status,404);assert.equal((await probe('/config')).status,404);
const server=createServer(async(req,res)=>{
 const r=await route.fetch(new Request('https://example.invalid'+req.url,{method:req.method,headers:req.headers}));
 res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()));
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const url='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN,args:['--no-sandbox']});
try{
for(const width of [390,1366]){
 const page=await browser.newPage({viewport:{width,height:844}}), seen=[], unexpected=[];
 await page.route('**/*',async r=>{
  const req=r.request(), hit=req.url();if(hit.startsWith(url+'/')){seen.push(new URL(hit).pathname);return r.continue();}
  if(hit===provider+'/auth/v1/token?grant_type=password'||hit===provider+'/auth/v1/logout?scope=local'){
   const h={'access-control-allow-origin':url,'access-control-allow-methods':'POST,OPTIONS','access-control-allow-headers':'apikey,content-type,authorization'};
   if(req.method()==='OPTIONS')return r.fulfill({status:204,headers:h});
   if(hit.includes('/token?'))assert.equal(req.postDataJSON().email,'fixture@example.invalid');
   return r.fulfill({status:200,json:hit.includes('/token?')?{access_token:'fictional.sb.test.session'}:{},headers:h});
  }
  unexpected.push(hit);return r.abort();
 });
 await page.goto(url+'/v11/account');
 await page.locator('#email').fill('fixture@example.invalid');await page.locator('#password').fill('fictional-password');
 await page.getByRole('button',{name:'Sign in',exact:true}).click();
 await page.locator('#items').getByText('Fictional owned title').waitFor();
 await page.locator('#continue-items').getByText(/Fictional owned title/).waitFor();
 await page.getByRole('button',{name:'Playlists',exact:true}).click();
 await page.getByText('Sample playlist',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Sign out of this test',exact:true}).click();
 assert.equal(await page.locator('#items article').count(),0);
 assert.equal(await page.locator('#library').isVisible(),false);
 assert.ok(seen.every(p=>p.startsWith('/v11/')));assert.deepEqual(unexpected,[]);
 await page.close();console.log(width+'px: prefixed sign-in, Library, Continue Watching, Playlists and sign-out passed.');
}
}finally{await browser.close();await new Promise(ok=>server.close(ok));}
