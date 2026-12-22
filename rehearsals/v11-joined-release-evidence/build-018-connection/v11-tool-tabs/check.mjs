import assert from 'node:assert/strict';import {test} from 'node:test';import {createHash} from 'node:crypto';
import {mountToolTabs} from './tabs.mjs';
import base from '../v11-user-tools/candidate/dist/server/index.js';
import next from './candidate/dist/server/index.js';
import assets from './candidate/dist/server/preview018-assets.mjs';
const fixture=(hash='')=>{
 const ids=['rating','runtime','maestro','shortcuts'], tabs=[],panels={},events={},windowEvents={},clears=[],history=[];
 for(const id of ids){
  const tab={tabIndex:0,selected:null,focused:false,getAttribute:()=>id,setAttribute:(_,v)=>{tab.selected=v;},focus(){tab.focused=true;},closest:()=>tab};
  tabs.push(tab);panels[id]={hidden:false};
 }
 const d={getElementById:id=>id==='tool-tabs'?{querySelectorAll:()=>tabs,addEventListener:(k,fn)=>{events[k]=fn;}}:id==='maestro-frame'?{replaceChildren:()=>clears.push(true)}:panels[id]};
 const win={location:{hash},history:{pushState(_a,_b,h){win.location.hash=h;history.push(h);}},addEventListener:(k,fn)=>{windowEvents[k]=fn;}};
 mountToolTabs(d,win);
 return {tabs,panels,select:i=>events.click({target:tabs[i]}),key:(i,key)=>events.keydown({target:tabs[i],key,preventDefault(){}}),back:h=>{win.location.hash=h;windowEvents.popstate();},clears,history};
};
test('exactly one initial tab and panel; selecting other tab does not reset previous tool input',()=>{
 const x=fixture();assert.deepEqual(Object.entries(x.panels).filter(([,p])=>!p.hidden).map(([k])=>k),['rating']);
 x.panels.rating.result='80/100';x.select(1);assert.equal(x.panels.rating.result,'80/100');assert.equal(x.panels.runtime.hidden,false);assert.equal(x.panels.rating.hidden,true);
 assert.equal(x.tabs[1].selected,'true');assert.equal(x.tabs[0].tabIndex,-1);assert.deepEqual(x.history,['#runtime']);x.back('#rating');assert.equal(x.panels.rating.hidden,false);
});
test('deep links, keyboard Home/End/arrows, and teardown of optional Maestro playback',()=>{
 const x=fixture('#maestro');assert.equal(x.panels.maestro.hidden,false);x.key(2,'ArrowRight');assert.equal(x.panels.shortcuts.hidden,false);assert.equal(x.clears.length,1);
 x.key(3,'Home');assert.equal(x.tabs[0].focused,true);assert.equal(x.panels.rating.hidden,false);
 x.key(0,'ArrowLeft');assert.equal(x.panels.shortcuts.hidden,false);
 x.back('#unknown');assert.equal(x.panels.rating.hidden,false);
});
const name='stream-bandit-tools-v11.0.001-build-018-test.html',root='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/';
const req=(p,a=true)=>new Request(root+p,{headers:a?{'oai-authenticated-user-id':'fixture'}:{}});
test('All 13 panels remain and only private Tools bytes and its script hash change',async()=>{
 const b=await next.fetch(req(name)),html=await b.text();
 assert.equal(b.status,200);assert.equal((await next.fetch(req(name,false))).status,401);
 const tabs=[...html.matchAll(/role="tab" id="tab-([a-z]+)" aria-controls="([a-z]+)"/g)];
 assert.equal(tabs.length,13);assert(tabs.every(([,a,b])=>a===b));
 const panels=[...html.matchAll(/role="tabpanel" aria-labelledby="tab-([a-z]+)" tabindex="0"( hidden)?>/g)];
 assert.equal(panels.length,13);assert.deepEqual(panels.filter(x=>!x[2]).map(x=>x[1]),['rating']);
 const script=html.match(/<script>([\s\S]+)<\/script>/)[1];new Function(script);
 assert(b.headers.get('content-security-policy').includes("'sha256-"+createHash('sha256').update(script).digest('base64')+"'"));
 for(const n of [...Object.keys(assets).filter(n=>n.endsWith('.html')),'stream-bandit-future-pricing-v11.0.001-build-018-test.html']){
  if(n===name)continue;
  const p=await base.fetch(req(n)),q=await next.fetch(req(n));assert.equal(await p.text(),await q.text(),n);assert.deepEqual([...p.headers],[...q.headers],n);
 }
});
