import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {JSDOM} from 'jsdom';
test('member preferences and owner restrictions stay separate in the visible draft',async()=>{
 const html=await readFile(new URL('./settings-preview.html',import.meta.url),'utf8');
 const {window}=new JSDOM(html);
 globalThis.document=window.document;globalThis.Option=window.Option;
 try{
  await import('./settings-preview.mjs');
  const $=id=>document.getElementById(id);
  const fire=(id,event)=>$(id).dispatchEvent(new window.Event(event,{bubbles:true,cancelable:true}));
  const as=role=>{$('view-as').value=role;fire('view-as','change');};
  const audience=()=>Array.from($('audience').options,x=>x.value);
  assert.equal($('owner-panel').hidden,true);
  assert.deepEqual(audience(),['only_me','invited']);
  $('theme').value='dark';$('audience').value='invited';fire('personal','submit');
  assert.match($('saved').textContent,/preview only/);
  as('owner');
  assert.equal($('owner-panel').hidden,false);
  assert.equal($('theme').value,'system');
  $('invite').checked=false;fire('invite','change');
  $('block-watch').checked=true;fire('block-watch','change');
  as('member');
  assert.deepEqual(audience(),['only_me']);assert.equal($('watch').textContent,'Viewing: unavailable');
  assert.equal($('theme').value,'dark');assert.equal($('audience').value,'only_me');
  as('reviewer');assert.equal($('owner-panel').hidden,true);assert.match($('review').textContent,/allowed/);
  as('signedout');assert.equal($('personal').hidden,true);assert.equal($('owner-panel').hidden,true);
 }finally{
  window.close();delete globalThis.document;delete globalThis.Option;
 }
});
