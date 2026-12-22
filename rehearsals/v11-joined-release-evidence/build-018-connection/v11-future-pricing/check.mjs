import assert from 'node:assert/strict';
import {test} from 'node:test';
import before from '../v11-studio-real-groups/candidate/dist/server/index.js';
import after from './candidate/dist/server/index.js';
import assets from './candidate/dist/server/preview018-assets.mjs';
import {futurePricingPage} from './candidate/dist/server/future-pricing018.mjs';
const pricing='stream-bandit-future-pricing-v11.0.001-build-018-test.html',about='stream-bandit-about-v11.0.001-build-018-test.html';
const host='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',prefix='/v11/connected/';
const request=(name,auth=true,method='GET',root=host)=>new Request(root+prefix+name,{method,headers:auth?{'oai-authenticated-user-id':'fixture'}:{}});
test('Future Pricing preserves access boundary, uses no scripts or writes, and separates historical prices',async()=>{
 const r=await after.fetch(request(pricing));assert.equal(r.status,200);assert.equal(await r.text(),futurePricingPage);assert.match(r.headers.get('cache-control'),/private, no-store/);assert.match(r.headers.get('content-security-policy'),/default-src 'none'.*form-action 'none'/);
 assert.equal((await after.fetch(request(pricing,false))).status,401);
 assert.equal((await after.fetch(request(pricing,true,'POST'))).status,405);
 assert.equal((await after.fetch(request(pricing,true,'GET','https://example.invalid'))).status,401);
 assert.equal(await (await after.fetch(request(pricing,true,'HEAD'))).text(),'');
 assert.doesNotMatch(futurePricingPage,/<(?:script|form|input|iframe)\b/);
 assert.equal((futurePricingPage.match(/Historical:/g)||[]).length,24);
 assert.equal((futurePricingPage.match(/\/ month · historical/g)||[]).length,7);
 assert.match(futurePricingPage,/No charge per subscriber/);
 assert.match(futurePricingPage,/Researched matrix[\s\S]+£79 \/ month · historical[\s\S]+Later placeholder[\s\S]+£19\.99/);
});
test('About links to the new page; all other connected routes retain exact content and headers',async()=>{
 let unchanged=0;
 for(const id of Object.keys(assets).filter(x=>x.endsWith('.html'))){
  const a=await before.fetch(request(id)),b=await after.fetch(request(id));
  assert.equal(a.status,b.status,id);assert.deepEqual([...a.headers],[...b.headers],id);
  const x=await a.text(),y=await b.text();
  if(id===about){assert.equal(y.replace('<p><a class="button" href="'+pricing+'">Future Pricing</a></p>',''),x);assert.match(futurePricingPage,new RegExp(about));}
  else{assert.equal(y,x,id);unchanged++;}
 }
 assert.equal(unchanged,21);
 const p=await after.fetch(new Request(host+'/v11/preview/'+pricing));
 assert.notEqual(await p.text(),futurePricingPage);
});
