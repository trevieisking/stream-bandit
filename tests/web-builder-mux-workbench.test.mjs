import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {mountMuxWorkbench} from '../web-builder-mux-workbench.mjs';
import {publicMuxPlayerUrl} from '../web-builder-creator-library-readonly.mjs';

const owner='1b56f760-78c9-4453-b28b-88ad1de0e001';
const stranger='2b56f760-78c9-4453-b28b-88ad1de0e001';
const id='3b56f760-78c9-4453-b28b-88ad1de0e001';
const candidate='abcde12345abcde12345';
const player='https://player.mux.com/'+candidate;
const publicStream='https://stream.mux.com/'+candidate+'.m3u8';
const row={id,owner_id:owner,status:'published',source_type:'mux',title:'Studio example',mux_playback_url:publicStream};

function fixture(){
  let gate={checked:true,allowed:true,userId:owner}, verified=owner;
  let page='channel-home', activeRows=[row], pending=null;
  const queries=[], streams=[];
  class Element {
    constructor(tag){this.tagName=tag;this.children=[];this.ownerDocument=doc;this.listeners={};this.textContent='';}
    append(...nodes){this.children.push(...nodes);}
    insertBefore(node,target){this.children=this.children.filter(x=>x!==node);this.children.splice(this.children.indexOf(target),0,node);}
    replaceChildren(...nodes){this.children=nodes;}
    get firstChild(){return this.children[0];}
    setAttribute(){}
    set src(value){streams.push(value);this.srcValue=value;}
    addEventListener(event,fn){this.listeners[event]=fn;}
    fire(event){return this.listeners[event]?.();}
    focus(){}
  }
  const doc={createElement:tag=>new Element(tag)};
  const client={auth:{getUser:async()=>({data:{user:{id:verified}}})},
    from(table){
      const filters={};let fields='';
      return {
        select(value){fields=value;return this;},eq(k,v){filters[k]=v;return this;},
        or(){return this;},order(){return this;},
        limit(){queries.push({table,filters,fields});return pending||Promise.resolve({data:activeRows});}
      };
    }};
  const root=new Element('root');
  const app=mountMuxWorkbench(root,{client,getGate:()=>gate,getPage:()=>page});
  const [, , details, preview]=root.children;
  const picker=details.children[1];
  const [,,status,play,clear,frame]=preview.children;
  const byTag=tag=>picker.children.find(e=>e.tagName===tag);
  return {queries,streams,app,details,picker,status,play,clear,frame,byTag,
    open:async()=>{details.open=true;await details.fire('toggle');},
    choose:()=>byTag('ul').children[0].children[0].fire('click'),
    setRows:x=>{activeRows=x;},setPage:x=>{page=x;},setGate:x=>{gate=x;},
    setVerified:x=>{verified=x;},setPending:x=>{pending=x;}};
}

test('Studio uses published, owned media and loads no player before deliberate Play',async()=>{
  const f=fixture();
  assert.equal(f.queries.length,0);
  await f.open();
  assert.equal(f.queries.length,1);
  assert.ok(!f.queries[0].fields.includes('mux_playback_url'));
  assert.equal(f.byTag('ul').children.length,1);
  const search=f.byTag('input');
  search.value='not present';await search.fire('input');
  assert.equal(f.byTag('ul').children.length,0);
  search.value='Studio';await search.fire('input');
  await f.choose();
  assert.equal(f.queries.length,2);
  assert.equal(f.play.hidden,false);
  assert.deepEqual(f.streams,[]);
  await f.play.fire('click');
  assert.equal(f.queries.length,3);
  assert.deepEqual(f.queries[2].filters,{id,owner_id:owner,status:'published',source_type:'mux'});
  assert.ok(f.queries.every(q=>q.table==='sb_movies'));
  assert.deepEqual(f.streams,[player+'?autoplay=true&accent-color=%2322d3a6']);
  assert.equal(f.frame.firstChild.title,'Mux preview: Studio example');
  await f.frame.children[1].fire('click');
  assert.equal(f.frame.firstChild,undefined);
  await f.play.fire('click'); f.setPage('new-page'); f.app.sync();
  assert.equal(f.frame.firstChild,undefined);
  assert.equal(f.play.hidden,true);
});

test('Owner mismatch, unpublished state and signed links do not start streaming',async()=>{
  for(const override of [{owner_id:stranger},{status:'draft'},
    {mux_playback_url:publicStream+'?token=private',video_url:publicStream}]){
    const f=fixture();await f.open();await f.choose();
    f.setRows([{...row,...override}]);await f.play.fire('click');
    assert.equal(f.frame.firstChild,undefined);
    assert.equal(f.streams.length,0);
  }
  const f=fixture();f.setVerified(stranger);await f.open();assert.equal(f.queries.length,0);
});

test('Switching pages invalidates pending selection and closing preview invalidates pending playback',async()=>{
  const f=fixture();await f.open();
  let finish;f.setPending(new Promise(resolve=>{finish=resolve;}));
  const choose=f.choose();f.setPage('other-page');finish({data:[row]});await choose;
  assert.equal(f.play.hidden,true);
  f.setPending(null);f.details.open=false; await f.details.fire('toggle');
  await f.open();await f.choose();
  f.setPending(new Promise(resolve=>{finish=resolve;}));
  const loading=f.play.fire('click');await f.clear.fire('click');finish({data:[row]});await loading;
  assert.equal(f.streams.length,0);
});

test('Player normalizes public HLS/watch URLs but rejects tokens, spoofed or unrelated hosts',()=>{
  assert.equal(publicMuxPlayerUrl(publicStream),player);
  assert.equal(publicMuxPlayerUrl(player.replace('com/','com/watch/')),player);
  for(const invalid of [publicStream+'?token=secret',player+'#x',player.replace('https:','http:'),
    player.replace('mux.com','mux.com.invalid'), player.replace('player.', 'anotherservice.'),
    'https://player.mux.com@invalid.test/'+candidate,'javascript:alert(1)']){
    assert.equal(publicMuxPlayerUrl(invalid),null);
  }
});

test('Canonical Studio only mounts the feature after workspace and engine gates; existing save remains separate',()=>{
  const shell=readFileSync(new URL('../overlay-route-truth-machine-v7-12-66-test.html',import.meta.url),'utf8');
  const boot=shell.slice(shell.indexOf('async function boot()'));
  assert.match(boot,/await workspaceGuard\(\);if\(!decision.allowed\)\{[^}]*return;\}try\{[^}]*await loadScriptOnce\(STUDIO_HELPER_SCRIPT\);void mountStudioMuxLibrary\(\)/);
  assert.match(shell,/studioMuxLibrary[^>]*hidden/);
  assert.match(shell,/SIGNED_OUT[^;]*\{\s*muxWorkbench\?\.dispose/);
  const module=readFileSync(new URL('../web-builder-mux-workbench.mjs',import.meta.url),'utf8');
  assert.doesNotMatch(module,/sb_site_pages|localStorage|sessionStorage|\.insert\(|\.update\(|\.upsert\(|\.delete\(/);
});
