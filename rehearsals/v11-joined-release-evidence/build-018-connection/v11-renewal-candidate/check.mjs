import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {queuePlayer as code} from './player2-queue-controls.mjs';
const start=code.indexOf('   let busy=false,resumeAt='), end=code.indexOf('  }catch{if(active())message',start);
assert(start>0&&end>start);
function fixture({nativeOnly=false}={}){
 let now=100000,active=true,counter=0,pending,timers=new Map(),engine;
 const stats={pause:0,load:0,attach:0,destroy:0,requests:[],notice:''};
 const stub=()=>({addEventListener(){},append(){},setAttribute(){},before(){},replaceChildren(){}});
 const media={...stub(),paused:true,readyState:1,isConnected:true,currentTime:0,duration:1000,
  pause(){stats.pause++;this.paused=true},play(){this.paused=false;return Promise.resolve()},load(){stats.load++},removeAttribute(){},canPlayType:()=>nativeOnly?'maybe':''};
 const play={};
 const c={URL,Date:class extends Date{static now(){return now}},s:{until:1e6},id:'example',m:{title:'Test',duration:1000},isPilot:false,uploadMode:false,auto:false,
  previous:{seconds:0},rev:1,revision:1,levels:undefined,media,play,active:()=>active,usable:()=>active&&c.loaded&&now<c.tokenUntil,ordered:null,signal:undefined,
  loaded:false,tokenUntil:0,hls:null,renewTimer:0,flushPosition:null,q:id=>id==='#singleStatus'?stub():stub(),report:m=>stats.notice=m,document:{createElement:stub},
  valid:()=>true,stageMessage:()=> 'Access denied',activeResumeSession:()=>true,rememberInTab(){},
  call:()=>new Promise(resolve=>{assert(!pending);pending=resolve}),setTimeout:(f,t)=>{timers.set(++counter,{f,at:now+t});return counter},clearTimeout:id=>timers.delete(id)};
 class Base{load(ctx){stats.requests.push(ctx.url)}}
 class Hls{static version='1.7.5';static isSupported=()=>!nativeOnly;static DefaultConfig={loader:Base};static Events={ERROR:0,MEDIA_ATTACHED:1,MANIFEST_PARSED:2};constructor(o){this.Loader=o.loader;engine=this;}on(){}attachMedia(){stats.attach++}destroy(){stats.destroy++}}
 c.window={Hls};
 const hooks=vm.runInNewContext('(()=>{'+code.slice(start,end)+';return {grant};})()',c);
 const advance=t=>{assert(t>=now);for(;;){const next=[...timers.entries()].sort((a,b)=>a[1].at-b[1].at)[0];if(!next||next[1].at>t)break;timers.delete(next[0]);now=next[1].at;next[1].f();}now=t;};
 const respond=async(token,exp,ok=true,asset='asset1')=>{assert(pending);const fn=pending;pending=null;fn({ok,json:async()=>({title:'Test',expires:exp/1000,stream:'https://stream.mux.com/'+asset+'.m3u8?token='+token})});await new Promise(setImmediate);};
 const request=url=>{new engine.Loader().load({url});return stats.requests.at(-1)};
 const playInitial=async()=>{void hooks.grant(true);await respond('aaa.bbb.ccc',220000);media.paused=false;};
 return {c,media,stats,advance,respond,request,playInitial,leave:()=>active=false,waiting:()=>!!pending};
}
test('two renewals leave active HLS engine and seek position intact; later requests carry current grant',async()=>{
 const t=fixture();await t.playInitial();const baseline={...t.stats};
 t.advance(200000);assert(t.waiting());assert.equal(t.stats.pause,baseline.pause);
 t.media.currentTime=95;await t.respond('ddd.eee.fff',320000);
 t.advance(225000);assert.equal(t.request('https://stream.mux.com/asset1/part?token=aaa.bbb.ccc&other=1'),'https://stream.mux.com/asset1/part?token=ddd.eee.fff&other=1');
 t.advance(300000);assert(t.waiting());await t.respond('ggg.hhh.iii',420000);t.advance(325000);
 assert.equal(t.request('https://stream.mux.com/asset1/part?token=ddd.eee.fff'),'https://stream.mux.com/asset1/part?token=ggg.hhh.iii');
 assert.equal(t.stats.pause,baseline.pause);assert.equal(t.stats.attach,1);assert.equal(t.stats.destroy,0);assert.equal(t.media.currentTime,95);
 for(const url of ['https://example.invalid/part?token=aaa.bbb.ccc','https://stream.mux.com/part?token=not-issued','https://stream.mux.com/part','https://stream.mux.com/part?token=aaa.bbb.ccc&token=other'])assert.equal(t.request(url),url);
});
test('expiry stops even if grant is still pending; late success does not restart it',async()=>{
 const t=fixture();await t.playInitial();t.advance(200000);t.advance(220000);
 assert(t.media.paused);assert.equal(t.stats.destroy,1);assert.match(t.stats.notice,/expired/);await t.respond('ddd.eee.fff',330000);assert.equal(t.stats.attach,1);assert.equal(t.c.loaded,false);
});
test('denial stops playback and does not attach again',async()=>{
 const t=fixture();await t.playInitial();t.advance(200000);await t.respond('',0,false);assert(t.media.paused);assert.equal(t.stats.destroy,1);assert.equal(t.stats.notice,'Access denied');
});
test('old title reply cannot reattach after queue generation is invalidated',async()=>{
 const t=fixture();await t.playInitial();t.advance(200000);t.leave();await t.respond('ddd.eee.fff',330000);
 assert.equal(t.stats.attach,1);assert.equal(t.c.tokenUntil,220000);
});
test('changed manifest is not adopted',async()=>{
 const t=fixture();await t.playInitial();t.advance(200000);await t.respond('ddd.eee.fff',330000,true,'asset2');
 assert(t.media.paused);assert.equal(t.stats.attach,1);assert.equal(t.stats.destroy,1);
});
test('native handoff waits for authorization and keeps latest position and pause intent',async()=>{
 const t=fixture({nativeOnly:true});await t.playInitial();const before=t.stats.pause;
 t.advance(200000);assert.equal(t.stats.pause,before);
 t.media.currentTime=120;t.media.paused=true;await t.respond('ddd.eee.fff',320000);
 assert.equal(t.stats.pause,before+1);assert.equal(t.media.currentTime,120);assert(t.media.paused);assert.match(t.media.src,/ddd.eee.fff/);
});
