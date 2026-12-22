import assert from 'node:assert/strict';import vm from 'node:vm';import {test} from 'node:test';
import {singleRenewalPlayer as player} from '../v11-private-upload-editor/site/.sites-checkout/dist/server/private-single-renewal.mjs';
import worker from '../v11-private-upload-editor/site/.sites-checkout/dist/server/index.js';
const origin='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';
const route=origin+'/v11/connected/stream-bandit-player-v11.0.001-build-018-test.html';
const ids=['11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222222','33333333-3333-4333-8333-333333333333'];
const group='44444444-4444-4444-8444-444444444444';
const movies=ids.map(id=>({id,title:'Lookalike title',duration:1350,ok:true}));
const part=(a,b)=>player.slice(player.indexOf(a),player.indexOf(b,player.indexOf(a)+a.length));
const openCode=part('function queuePanel(',' window.addEventListener(\'pagehide\',clear);');
assert(openCode.includes('async function open(')&&openCode.includes('if(auto)void grant(true)'));
const urlFor=(id,queued)=>route+'?'+new URLSearchParams({id,...(queued?{source:'playlists',group}:{}),play:'1'});
function fakeNode(tag='node'){
 const events=new Map();
 return {tag,children:[],attrs:{},textContent:'',isConnected:true,paused:true,readyState:1,currentTime:0,duration:1350,
 before(){},querySelector(){return null},append(...args){this.children.push(...args)},replaceChildren(...args){this.children=args},setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k]},
 addEventListener(k,f){if(!events.has(k))events.set(k,[]);events.get(k).push(f)},emit(k){for(const f of events.get(k)??[])f()},focus(){this.focused=true}};
}
const walk=n=>[n,...n.children.flatMap(walk)];
function harness({id=ids[1],queue=false,stale=false}={}){
 const root=fakeNode('main'),state={requests:[],messages:[],attached:0,plays:0,clears:0,navigations:0,timers:[],clock:100000},location={href:urlFor(id,queue)};
 Object.defineProperty(location,'search',{get:()=>new URL(location.href).search});
 let token={token:'fixture.token.value',until:3000000},ctx,targets={},serial=0;
 function makeMedia(){
  const m=fakeNode('video');m.canPlayType=()=>'';m.pause=()=>{m.paused=true};m.load=()=>{};m.play=()=>{m.paused=false;state.plays++;return Promise.resolve();};return m;
 }
 class Base{load(){}}
 class Hls{
  static version='1.7.5';static isSupported=()=>true;static DefaultConfig={loader:Base};static Events={ERROR:0,MEDIA_ATTACHED:1,MANIFEST_PARSED:2};
  constructor(opts){this.events=new Map();this.levels=[];this.loader=opts.loader;}on(event,fn){this.events.set(event,fn);}
  attachMedia(){state.attached++;this.events.get(1)?.();}loadSource(){this.events.get(2)?.();}destroy(){}
 }
 const reply=(value,status=200)=>({ok:status===200,status,json:async()=>value});
 ctx={root,document:{hidden:false,createElement:fakeNode},location,history:{replaceState(_a,_b,u){state.navigations++;location.href=String(u);}},URL,URLSearchParams,AbortController,AbortSignal,window:{Hls},
  reviewedMedia:{sampleSources:{}},uuid:/^[0-9a-f-]{36}$/i,project:'https://fixture.invalid',apiKey:'fixture',
  readSession:()=>token,revision:0,video:null,loaded:false,tokenUntil:0,renewTimer:0,flushPosition:null,hls:null,
  Date:class extends Date{static now(){return state.clock}},
  setTimeout(fn,d){const n=++serial;state.timers[n]={fn,at:state.clock+d};return n;},clearTimeout(n){delete state.timers[n];},
  href:(page,p={})=>page+'?'+new URLSearchParams(p),
  clear(){state.clears++;ctx.revision++;ctx.controller?.abort();ctx.hls?.destroy();ctx.hls=null;ctx.video=null;ctx.loaded=false;root.replaceChildren();},
  message(text){state.messages.push(text);root.replaceChildren();},
  fetch:async input=>{const u=new URL(input);assert.match(u.pathname,/sb-v11-browse-read$/);assert.equal(u.searchParams.get('scope'),'playlists');state.requests.push(['playlist',group]);return reply({ok:true,playlists:[{id:group,items:stale?[ids[0],ids[2]]:[ids[2],ids[1],ids[0]]}],movies});},
  call:async(action,id)=>{state.requests.push([action,id]);const m=movies.find(r=>r.id===id);return m?reply(action==='play'?{...m,expires:(state.clock+120000)/1000,stream:'https://stream.mux.com/sameMediaSource.m3u8?token=fixture.signed.token'}:m):reply({},404);},
  valid:(m,id)=>m?.id===id&&m.ok,
  resumeEntries:()=>[],activeResumeSession:()=>true,rememberInTab(){},
  renderPilotControls(){targets={video:makeMedia()};},
  singleReturn:()=>null,bindBlueMedia(){},q:(sel)=>targets[sel]??(targets[sel]=fakeNode(sel)),stageMessage:()=> 'Unavailable'};
 const open=vm.runInNewContext(openCode.replace("}catch{if(active())message('Private signed playback is not connected yet.');}",'}catch(e){throw e;}')+';open',ctx);
 return {state,ctx,open,root,location};
}
const settle=()=>new Promise(setImmediate);
test('same approved script is served by ordinary Single Player and actual playlist route shape',async()=>{
 for(const queue of [false,true]){const response=await worker.fetch(new Request(urlFor(ids[1],queue),{headers:{'oai-authenticated-user-id':'fixture'}}));assert.equal(response.status,200);assert((await response.text()).includes(player));}
});
test('both entry points attach and play the same exact row once before their first renewal',async()=>{
 for(const queue of [false,true]){const h=harness({queue});await h.open(true);await settle();const s=h.state;
  assert.deepEqual(s.requests,queue?[['playlist',group],['info',ids[1]],['play',ids[1]]]:[['info',ids[1]],['play',ids[1]]]);
  assert.equal(s.attached,1);assert.equal(s.plays,1);assert.equal(s.clears,1);assert.equal(s.navigations,0);
  assert(s.timers.some(x=>x.at===200000));assert.equal(s.messages.at(-1),'Checking your account and signed playback…');
  if(queue){assert(walk(h.root).some(n=>n.textContent==='Title 2 of 3'));assert(walk(h.root).some(n=>n.attrs['aria-current']==='true'));}
 }
});
test('same-media lookalikes use exact row and playlist order rather than title or source',async()=>{
 const h=harness({queue:true});await h.open(true);await settle();walk(h.root).find(n=>n.textContent==='Next').onclick();await settle();
 assert.equal(new URL(h.location.href).searchParams.get('id'),ids[0]);assert.equal(new URL(h.location.href).searchParams.get('group'),group);
 assert.deepEqual(h.state.requests.slice(-3),[['playlist',group],['info',ids[0]],['play',ids[0]]]);
 assert.equal(h.state.attached,2);assert.equal(h.state.navigations,1);
});
test('a stale item not in the resolved playlist stops before metadata or media',async()=>{
 const h=harness({queue:true,stale:true});await h.open(true);await settle();assert.deepEqual(h.state.requests,[['playlist',group]]);
 assert.match(h.state.messages.at(-1),/not in your available queue/);assert.equal(h.state.attached,0);
});
