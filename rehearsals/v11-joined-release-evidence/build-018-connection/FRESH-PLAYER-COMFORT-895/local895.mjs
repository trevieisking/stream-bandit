import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';
import worker from '../sb818-saved-links-icons-20270101/.sites-checkout/dist/server/index.js';
import {patch895,mount895} from './fresh-comfort895.mjs';
const o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',p='/v11/connected/stream-bandit-player-v11.0.001-build-018-test.html',env={V11_PLAYLIST_DB:{prepare(){throw Error('unused')}}};
const id=n=>n.repeat(8)+'-'+n.repeat(4)+'-4111-8111-'+n.repeat(12),a=id('1'),b=id('2'),g=id('3'),list=[a,b].join(',');
function script(html){return [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]).find(s=>s.includes('const accountComfort=('));}
function player(s){
 const start=s.indexOf('function bindBlueMedia('),end=s.indexOf('\nfunction renderPilotControls(',start);
 const nodes={};for(const k of ['Boost','Gain','Volume','Back10','Forward10','PiP','Fullscreen','Preferred'])nodes['#single'+k]={value:k==='Boost'?'1':'',disabled:false,textContent:''};
 let account={sound:400},remote={sound:100},pending=null,delay=false,active=true,refreshes=0;const values=[];
 class Audio{constructor(){this.currentTime=0;this.destination={};}createMediaElementSource(){return {connect(){}};}createGain(){return {gain:{setValueAtTime:v=>values.push(v)},connect(){}};}async resume(){}}
 const video={currentSrc:'blob:fixture',isConnected:true,volume:1,addEventListener(){}},document={hidden:false},ctx={gains:[100,150,200,250,300,350,400],q:s=>nodes[s],window:{AudioContext:Audio,addEventListener(){}},document,accountComfort:{current:()=>account,refresh:async()=>{refreshes++;if(delay)await new Promise(r=>pending=r);account=remote;}},video,usable:()=>active,report(){},Math};
 vm.runInNewContext(s.slice(start,end)+"\nbindBlueMedia('single',video,{},report,usable);",ctx);
 return {nodes,values,video,document,remote(v){remote=v},delay(){delay=true},resume(){pending()},active(v){active=v},click(){return nodes['#singlePreferred'].onclick()},manual(v){nodes['#singleBoost'].value=String(v);return nodes['#singleBoost'].onchange()},refreshes:()=>refreshes};
}
const pause=()=>new Promise(r=>setTimeout(r,10));
test('actual snapshot570 stale saved 400% boost reproduced; fresh source uses current preference or refuses',async()=>{
 const req=new Request(o+p,{headers:{'oai-authenticated-user-id':'fixture'}}),old=await worker.fetch(req,env);const s=script(await old.text()),n=patch895(s);assert.ok(n);const before=player(s);await before.click();await pause();assert.deepEqual(before.values,[4]);assert.equal(before.refreshes(),0);
 const after=player(n);await after.click();assert.equal(after.refreshes(),1);assert.deepEqual(after.values,[]);assert.match(after.nodes['#singleGain'].textContent,/100%/);after.remote({sound:150});await after.click();assert.deepEqual(after.values,[1.5]);after.remote(null);await after.click();assert.deepEqual(after.values,[1.5]);assert.match(after.nodes['#singleGain'].textContent,/unavailable/);
});
test('late explicit response does not overrule manual gain, source change or access loss',async()=>{
 const req=new Request(o+p,{headers:{'oai-authenticated-user-id':'fixture'}}),s=patch895(script(await (await worker.fetch(req,env)).text()));
 for(const scenario of ['manual','source','revoked','hidden']){const f=player(s);f.remote({sound:400});f.delay();const click=f.click();if(scenario==='manual'){await f.manual(1.5);await pause();}if(scenario==='source')f.video.currentSrc='blob:new';if(scenario==='revoked')f.active(false);if(scenario==='hidden')f.document.hidden=true;f.resume();await click;assert.deepEqual(f.values,scenario==='manual'?[1.5]:[],scenario);}
});
test('current worker exact account player variants patched, CSP exact, unsigned unchanged',async()=>{
 const w=mount895(worker);
 for(const params of [{},{id:a},{id:a,source:'private-creator-group',kind:'channel',group:g,stamp:'a'.repeat(64),list,play:'1'},{id:a,studioPage:g},{id:a,source:'private-playlist-draft',draft:g,legacy:'none',draftRevision:'2',list,play:'1'}]){const url=o+p+'?'+new URLSearchParams(params),req=()=>new Request(url,{headers:{'oai-authenticated-user-id':'fixture'}}),before=await worker.fetch(req(),env),after=await w.fetch(req(),env),h=await before.text(),v=await after.text(),s=script(h),n=patch895(s);assert.ok(n);assert.equal(v,h.replace(s,()=>n));assert.ok(after.headers.get('content-security-policy').includes("'sha256-"));assert.equal((await w.fetch(new Request(url),env)).status,401);}
});
