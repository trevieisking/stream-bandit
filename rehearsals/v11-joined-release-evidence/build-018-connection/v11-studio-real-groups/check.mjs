import {test} from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext,Script} from 'node:vm';
import {createHash,webcrypto} from 'node:crypto';
import {groupClient,mountGroupBlocks,validateGroupRefs} from './studio-groups.mjs';
import base from './base/dist/server/index.js';
import candidate from './candidate/dist/server/index.js';
import assets from './candidate/dist/server/preview018-assets.mjs';
const id=n=>'aaaaaaaa-1111-4222-8333-'+String(n).padStart(12,'0');
const scopes=['playlists','collections','channels'], group=(n,own)=>({id:id(n),name:'Same title',items:[id(1),id(2),id(3),id(1)],own}),dates={token:'fixture.signed.token',until:Date.now()+60000};
const owner=[{id:id(1),title:'Owned licensed video'},{id:id(3),title:'Missing from the group result'}],all=[{id:id(1),title:'Original'},{id:id(2),title:'Another creator'}];
function fixtures(requests){
 return async (url,opt)=>{
  const scope=new URL(url).searchParams.get('scope');assert.equal(opt.method,'POST');assert(!opt.body);assert.equal(opt.credentials,'omit');requests.push(scope);
  if(scope==='my-channel')return Response.json({ok:true,movies:owner});
  assert(scopes.includes(scope));const k=scopes.indexOf(scope);
  return Response.json({ok:true,movies:all,[scope]:[group(30+k,true),group(90+k,false),group(70+k,true)]});
 };
}
test('all three real read paths keep exact group identities, omit nonowned groups, and omit private/foreign members',async()=>{
 const calls=[];const read=groupClient({project:'https://fixture.supabase.co',key:'sb_publishable_fixture',session:()=>dates,fetcher:fixtures(calls)});
 for(const [i,k] of ['playlist','collection','channel'].entries()){
  const items=await read(k);assert.deepEqual(items.map(x=>x.id),[id(30+i),id(70+i)]);assert.deepEqual(items[0].movies,[owner[0]]);
 }
 assert.deepEqual(calls,['playlists','my-channel','collections','my-channel','channels','my-channel']);
 assert.deepEqual(validateGroupRefs([{type:'playlist',id:id(30)}]),[{type:'playlist',id:id(30)}]);
 assert.throws(()=>validateGroupRefs([{type:'playlist',id:id(30),title:'never persisted'}]));
});
test('session change or invalid source cannot expose pending responses',async()=>{
 const messages=[];let s=dates;const resolver=[];
 const r=groupClient({project:'https://fixture.supabase.co',key:'sb_publishable_fixture',session:()=>s,fetcher:(url,opt)=>new Promise(ok=>resolver.push(()=>ok(fixtures(messages)(url,opt))))});
 const p=r('playlist');s={...s,token:'different.valid.token'};for(const fn of resolver)fn();await assert.rejects(p,/access/);
 const locked=groupClient({project:'https://unexpected.invalid',key:'sb_publishable_fixture',session:()=>dates,fetcher:()=>assert.fail('must not fetch')});
 await assert.rejects(locked('playlist'),/access/);
});
test('real draft picker, save and preview work without touching fake website drafts or issuing writes',async()=>{
 const store=new Map([['sb-v11-build018-tab-session-v1',JSON.stringify(dates)],['fictional-builder-draft','leave me']]);
 const requests=[],handlers=new Map(),timers=[];
 function node(tag){const events=new Map();return {tag,children:[],value:'',textContent:'',hidden:false,attrs:{},open:false,
  append(...c){this.children.push(...c);if(tag==='select'&&!this.value)this.value=this.children[0]?.value??'';},
  replaceChildren(...c){this.children=c;if(tag==='select')this.value=c[0]?.value??'';},
  setAttribute(k,v){this.attrs[k]=v;},addEventListener(k,fn){events.set(k,fn);},focus(){},
  showModal(){this.open=true;},close(){this.open=false;events.get('close')?.();}
 };}
 const walk=n=>[n,...n.children.flatMap(walk)],root=node('root');
 root.dataset={authProject:'https://fixture.supabase.co',authKey:'sb_publishable_fixture'};
 const ctx={root,fetch:fixtures(requests),sessionStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},
  document:{createElement:node,hidden:false,addEventListener:(k,fn)=>handlers.set(k,fn)},window:{addEventListener(){}},
  crypto:webcrypto,TextEncoder,AbortSignal,AbortController,setTimeout:(f)=>{timers.push(f);return timers.length;},clearTimeout(){}};
 runInNewContext([groupClient,validateGroupRefs,mountGroupBlocks].map(x=>x.toString()).join('\n')+'\nmountGroupBlocks(root);',ctx);
 const by=t=>walk(root).find(x=>x.textContent===t);
 for(const [i,k] of ['playlist','collection','channel'].entries()){
  await by('Add group block').onclick();const [type,picker]=walk(root).filter(x=>x.tag==='select');
  type.value=k;type.onchange();await new Promise(setImmediate);
  picker.value=id(30+i);picker.onchange();assert(!by('Add to group draft').disabled);by('Add to group draft').onclick();
 }
 by('Save in this tab').onclick();await new Promise(setImmediate);await new Promise(setImmediate);
 const draft=JSON.parse(store.get('sb-v11-studio-group-this-tab-v1'));assert.equal(draft.blocks.length,3);assert(!JSON.stringify(draft).includes('Same title'));
 assert.equal(store.get('fictional-builder-draft'),'leave me');
 by('Preview group blocks').onclick();await new Promise(setImmediate);await new Promise(setImmediate);
 assert(by('Private group block preview'));assert(walk(root).filter(n=>n.textContent===owner[0].title).length===3);assert(!by('Another creator'));
 ctx.document.hidden=true;handlers.get('visibilitychange')();assert(!by('Private group block preview'));
});
test('only owner-connected Studio changes; sample, site draft, published sample, other pages and sign-out stay exact',async()=>{
 const url='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/';
 const studio='stream-bandit-studio-v11.0.001-build-018-test.html';
 const req=(name,a=true)=>new Request(url+name,{headers:a?{'oai-authenticated-user-id':'fixture'}:{}});
 for(const name of [...Object.keys(assets).filter(k=>k.endsWith('.html')),studio+'?mode=sample','stream-bandit-site-preview-v11.0.001-build-018-test.html?edition=published']){
  const a=await base.fetch(req(name)),b=await candidate.fetch(req(name)),x=await a.text(),y=await b.text();
  assert.equal(a.status,b.status);
  if(name===studio){assert(y.includes('Design Studio · Group blocks'));assert(!x.includes('Design Studio · Group blocks'));assert.equal((await candidate.fetch(req(name,false))).status,401);
   for(const [,js] of y.matchAll(/<script>([\s\S]*?)<\/script>/g)){new Script(js);assert(b.headers.get('content-security-policy').includes("'sha256-"+createHash('sha256').update(js).digest('base64')+"'"));}
  }else{assert.equal(x,y,name);assert.deepEqual([...a.headers],[...b.headers],name);}
 }
});
