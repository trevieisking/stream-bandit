import {test} from 'node:test';
import assert from 'node:assert/strict';
import {makeMuxRehearsal} from './mux-guard.mjs';
import {makeLeaseSession} from './lease-session.mjs';
function rig(){
 let at=100000, active=true, reachable=true, calls=0, issued=0, sid=0, events=[], position=0, playing=false, source=false, pending;
 const tasks=new Map();
 const route=makeMuxRehearsal({verifyActiveOwner:async()=>active,assetId:'FictionalAsset',expectedPlaybackId:'FictionalPlayback',origin:'https://v11-test.invalid',enabled:true,now:()=>at,mux:{video:{assets:{retrieve:async()=>({id:'FictionalAsset',test:true,status:'ready',duration:8,playback_ids:[{id:'FictionalPlayback',policy:'signed'}]})}},jwt:{signPlaybackId:async()=>{issued++;return 'fictional-no-provider-network-'+issued}}}});
 const player={position:()=>position, clear:()=>{source=false;playing=false;position=0;events.push('clear');},load:async(_url,o)=>{if(pending)await pending; if(o.signal.aborted)return;source=true;position=o.time;playing=o.playing();events.push(['load',o.time,playing]);},seek:t=>{position=t;},pause:()=>{playing=false;},play:()=>{playing=true;}};
 const s=makeLeaseSession({now:()=>at,schedule:(f,ms)=>{tasks.set(++sid,[at+ms,f]);return sid;},cancel:id=>tasks.delete(id),status:m=>events.push(m),player,request:({signal})=>{calls++;if(signal.aborted||!reachable)throw Error('Offline');return route({method:'POST',requestOrigin:'https://v11-test.invalid',path:'/api/test-playback',body:'{}',bearer:'Bearer FictionalOwnerFixtureTokenOnly'});}});
 return {s,events,advance:ms=>{at+=ms;for(const [id,[by,f]] of [...tasks])if(at>=by){tasks.delete(id);f();}},inspect:()=>({source,playing,position,calls,issued,timers:tasks.size}),revoke:()=>{active=false;},offline:()=>{reachable=false;},online:()=>{reachable=true;},hold:p=>{pending=p;}};
}
const settle=()=>new Promise(r=>setImmediate(r));
test('playing viewer renews exactly once at expiry and keeps current time',async()=>{
 const x=rig();await x.s.play();x.s.setPosition(4.25);x.advance(60000);await settle();
 assert.deepEqual(x.inspect(),{source:true,playing:true,position:4.25,calls:2,issued:2,timers:1});
});
test('paused through expiry detaches without renewing, then resumes at requested seek',async()=>{
 const x=rig();await x.s.play();x.s.pause();x.advance(60000);x.s.setPosition(5.5);
 assert.equal(x.inspect().source,false);assert.equal(x.inspect().calls,1);
 assert.equal(await x.s.play(),true);assert.equal(x.inspect().position,5.5);
});
test('revoked viewer gets no new token or source on expiry',async()=>{
 const x=rig();await x.s.play();x.s.setPosition(3);x.revoke();x.advance(60000);await settle();
 assert.deepEqual(x.inspect(),{source:false,playing:false,position:0,calls:2,issued:1,timers:0});
 assert.equal(await x.s.play(),false);assert.match(x.events.at(-1),/no longer/);
});
test('offline expiry clears old source, then explicit retry resumes same point',async()=>{
 const x=rig();await x.s.play();x.s.setPosition(2.65);x.offline();x.advance(60000);await settle();
 assert.equal(x.inspect().source,false);assert.equal(x.inspect().timers,0);
 x.online();assert.equal(await x.s.play(),true);assert.equal(x.inspect().position,2.65);
});
test('concurrent Play and reconnect share one authorization request',async()=>{
 const x=rig();assert.deepEqual(await Promise.all([x.s.play(),x.s.play(),x.s.reconnect()]),[true,true,true]);assert.equal(x.inspect().calls,1);
});
test('closing during delayed source load cannot reattach it',async()=>{
 const x=rig();let done;x.hold(new Promise(r=>done=r));
 const started=x.s.play();await settle();x.s.stop();done();
 assert.equal(await started,false);assert.equal(x.inspect().source,false);
 assert.equal(x.inspect().timers,0);
});
test('a source load stalled beyond expiry cannot reattach after the renewed load',async()=>{
 const x=rig();let done;x.hold(new Promise(r=>done=r));
 const first=x.s.play();await settle();x.hold(undefined);x.advance(60000);await settle();done();
 assert.equal(await first,false);assert.equal(x.inspect().issued,2);assert.equal(x.events.filter(v=>Array.isArray(v)&&v[0]==='load').length,1);
});
