import {test} from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import {Script} from 'node:vm';
import {checkStudioDraft} from './review.mjs';
import current from '../v11-future-pricing/candidate/dist/server/index.js';
import next from './candidate/dist/server/index.js';
import assets from './candidate/dist/server/preview018-assets.mjs';
const studio='stream-bandit-studio-v11.0.001-build-018-test.html', origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/';
const req=(path,auth=true)=>new Request(origin+path,{headers:auth?{'oai-authenticated-user-id':'fixture'}:{}});
const starter={title:'My site',description:'A little draft',pages:[{title:'Contact',inMenu:true,blocks:[]}],theme:{text:'#000000',background:'#FFFFFF',menuText:'#FFFFFF',menu:'#000000'}};
test('checks saved title, menu, both colour pairs and reports unused blocks without declaring launch readiness',()=>{
 assert.deepEqual(checkStudioDraft(starter).map(x=>x.status),['Checked','Checked','Checked','Not used','Not used']);
 assert.match(checkStudioDraft(starter)[2].detail,/21\.00:1.*21\.00:1/);
});
test('flags duplicate menu labels, missing intro and low contrast; hidden pages do not count as duplicates',()=>{
 const rows=checkStudioDraft({...starter,title:'',pages:[{title:'HOME',inMenu:true}],theme:{...starter.theme,menuText:'#333333'}});
 assert.deepEqual(rows.slice(0,3).map(x=>x.status),['Needs attention','Needs attention','Needs attention']);
 assert.equal(checkStudioDraft({...starter,pages:[{title:'Home',inMenu:false}]})[1].status,'Review');
});
test('forms or media on Home and other pages require server wiring; dirty or stale state cannot yield a check',()=>{
 const input={...starter,homeBlocks:[{type:'form'}],pages:[{title:'Contact',inMenu:true,blocks:[{type:'form'},{type:'playlist'}]}]};
 assert.deepEqual(checkStudioDraft(input).slice(3).map(x=>x.status),['Wiring pending','Wiring pending']);
 assert.match(checkStudioDraft(input)[3].detail,/2 form blocks/);
 for(const opts of [{unsaved:true},{changedElsewhere:true}]){const rows=checkStudioDraft(input,opts);assert.equal(rows.length,1);assert.equal(rows[0].status,'Needs attention');}
});
test('only connected Studio changes; same access, exact CSP and previously accepted Studio controls',async()=>{
 let n=0;
 const paths=[...Object.keys(assets).filter(x=>x.endsWith('.html')),studio+'?mode=sample','stream-bandit-future-pricing-v11.0.001-build-018-test.html'];
 for(const p of paths){
  const a=await current.fetch(req(p)),b=await next.fetch(req(p));assert.equal(a.status,b.status,p);
  const x=await a.text(),y=await b.text();
  if(p!==studio){assert.equal(x,y,p);assert.deepEqual([...a.headers],[...b.headers],p);n++;continue;}
  assert.equal((await next.fetch(req(p,false))).status,401);
  for(const label of ['Before you publish','Publish sample','Check saved draft','Group blocks','Save draft','Preview draft'])assert(y.includes(label),label);
  for(const [,inline] of y.matchAll(/<script>([\s\S]*?)<\/script>/g)){
   new Script(inline);assert(b.headers.get('content-security-policy').includes("'sha256-"+createHash('sha256').update(inline).digest('base64')+"'"));
  }
 }
 assert.equal(n,23);
});
