const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {test}=require('node:test');
const {resolve}=require('node:path');
const candidate=process.env.SB_PLAYER_CANDIDATE||resolve(__dirname,'../../player-one-global-helpers-v7-3-3-test.html');

function harness(name){
  const html=fs.readFileSync(name,'utf8');
  const inline=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].find(x=>x[1].includes('function guardedStallRecovery'))[1];
  let now=30000;
  const scheduled=[];
  const flag={textContent:'',className:''};
  const doc={getElementById:()=>flag,readyState:'loading',addEventListener(){}};
  const Hls={Events:{ERROR:'error'},ErrorTypes:{MEDIA_ERROR:'mediaError',NETWORK_ERROR:'networkError'}};
  const ctx=vm.createContext({document:doc,window:{Hls},Hls,Date:{now:()=>now},setInterval(){},setTimeout:fn=>scheduled.push(fn),console});
  const run=inline.replace(/\}\)\(\);\s*$/,'globalThis.controls={install(v,h){video=v;hls=h;bindVideoRecovery();if(h)attachHlsRecovery()},tick:guardedStallRecovery,state:()=>({...recovery})};})();');
  vm.runInContext(run,ctx);
  const listeners={};
  const v={paused:true,ended:false,seeking:false,readyState:1,currentTime:60,duration:2000,
    buffered:{length:0},
    addEventListener(e,f){(listeners[e]??=[]).push(f)},
    emit(e){for(const fn of listeners[e]??[])fn()},
    play(){this.paused=false;this.emit('play');return Promise.resolve()}};
  const h={starts:[],recovers:0,startLoad(pos){this.starts.push(pos)},recoverMediaError(){this.recovers++},on(e,fn){this.handle=fn}};
  const hook=ctx.controls;hook.install(v,h);
  return {v,h,hook,advance(ms){now+=ms;hook.tick()},scheduled};
}
test('when forward data runs out, HLS loading restarts at the current position with bounded attempts',()=>{
  const fix=harness(candidate);
  fix.v.play();fix.v.emit('waiting');fix.advance(12000);
  assert.equal(fix.v.currentTime,60);
  assert.deepEqual(fix.h.starts,[60]);
  fix.advance(10000);fix.advance(10000);fix.advance(10000);
  assert.deepEqual(fix.h.starts,[60,60]);
});
test('never kicks playback before Play or during a low-buffer pause',()=>{
  const x=harness(candidate);x.advance(20000);
  assert.deepEqual(x.h.starts,[]);
  x.v.play();x.v.paused=true;x.v.emit('pause');x.v.emit('stalled');x.advance(20000);
  assert.equal(x.v.paused,true);
  assert.deepEqual(x.h.starts,[]);
  assert.equal(x.v.currentTime,60);
});
test('fresh healthy playback restores recovery allowance but waiting alone does not',()=>{
  const x=harness(candidate);x.v.play();x.v.emit('waiting');
  x.advance(10000);x.advance(10000);
  x.v.emit('waiting');x.advance(10000);
  assert.equal(x.hook.state().stallAttempts,2);
  x.v.readyState=4;
  for(let i=0;i<10;i++){x.v.currentTime+=1;x.advance(1000);}
  assert.equal(x.hook.state().stallAttempts,0);
  x.v.readyState=1;x.v.emit('waiting');x.advance(10000);
  assert.equal(x.h.starts.at(-1),70);
});
test('fatal recovery scheduled by an old source cannot act on a new player',()=>{
  const x=harness(candidate);
  x.h.handle(null,{fatal:true,type:'networkError'});
  const replacement={starts:[],on(){},startLoad(p){this.starts.push(p)}};
  x.hook.install(x.v,replacement);
  for(const fn of x.scheduled)fn();
  assert.deepEqual(replacement.starts,[]);
  assert.deepEqual(x.h.starts,[]);
});

test('a long pending seek retries the selected point once, without forcing Play or rewinding',()=>{
  const x=harness(candidate);x.v.play();x.v.currentTime=1197;x.v.seeking=true;x.v.emit('seeking');
  x.advance(7999);assert.deepEqual(x.h.starts,[]);
  x.advance(1);assert.deepEqual(x.h.starts,[1197]);assert.equal(x.v.currentTime,1197);
  x.v.emit('seeking');x.advance(22000);assert.deepEqual(x.h.starts,[1197]);
  x.v.seeking=false;x.v.emit('seeked');x.v.currentTime=159;x.v.seeking=true;x.v.emit('seeking');
  x.v.paused=true;x.v.emit('pause');x.advance(12000);
  assert.deepEqual(x.h.starts,[1197]);assert.equal(x.v.paused,true);
});
