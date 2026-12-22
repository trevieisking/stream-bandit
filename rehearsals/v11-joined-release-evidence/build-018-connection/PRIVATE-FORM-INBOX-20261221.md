# V11 private Form Designer → site inbox rehearsal

Private one-account Builder Preview snapshot 59, source `1b0198cada98417a64c6baaa189e962b34a987c7`, deployment `appgdep_6b2999b81204819193f95485c574677c`; verified by native version and audience readback. Rollback is snapshot 58 `f8cf63f31081cf0cf68172054fdea4b8dfca1ee6`. Trev tested snapshot 58 with a real private upload and confirmed Continue Watching.

A fictional draft preview form can save a test receipt into the selected sample site's existing inbox, in a separate **Private test receipts** section. Use fictional data only. Receipts live in the current browser tab, separate from sample publishing, the legacy platform inbox and email. Saving a form does not create a receipt. Authorisation checks the fictional selected owner on submit and read. Another sample owner/site and a new tab cannot see the receipt in the UI. A stale draft is rejected; submitting the same form revision again in the same tab does not duplicate a receipt. Clear only the selected site's test receipts. Hosted access is owner-only; this is not proof of real cross-account inbox isolation or a connection to live mail or Supabase receipt storage.

Five fixture groups passed: exact site routing, tab and fictional owner isolation, duplicate and stale revision protection, per-site clear and storage failure, and owner-gated routes with script integrity and no network/form endpoints. 20 other connected HTML routes and both sample variants unchanged. No real responses accessed, no database writes, no legacy import, no public release. Owner click still to check: Studio → Form Designer → New form, save on Home, open Draft preview, enter a fictional answer, Send test to preview inbox, then open the inbox in the same tab.

Next: confirm the real creator/site ownership and form storage contract before enabling persistent receipts. Keep public intake off until its own verification.

## Reproduce
Use snapshot 58. Copy baseline `dist` into `baseline/dist` next to this test. Generate into a candidate copy with `node build.mjs /path/to/candidate/dist/server`; run `CANDIDATE=/path/to/candidate/dist/server node --test receipt.test.mjs`.

### build.mjs

```js
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {Script} from 'node:vm';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const dir=resolve(process.argv[2]), file=name=>dir+'/'+name;
const {builderScript}=await import(pathToFileURL(file('creator-approved018.mjs')));
function once(s,old,next){if(s.split(old).length!==2)throw Error('Expected exactly one match: '+old);return s.replace(old,()=>next);}
let s=once(builderScript,'function bindPlacedForms(root,d,version){',`const previewReceiptKey=id=>ns+':preview-form-receipts:'+id;
function readPreviewReceipts(id){
 if(!own(id))return [];
 try{
  const v=JSON.parse(sessionStorage.getItem(previewReceiptKey(id))||'[]');
  if(!Array.isArray(v)||v.length>50)return [];
  return v.filter(r=>r&&r.site===id&&typeof r.form==='string'&&typeof r.id==='string'&&Array.isArray(r.answers)&&r.answers.every(answer=>answer&&typeof answer.label==='string'&&typeof answer.value==='string'));
 }catch{return [];}
}
function savePreviewReceipt(d,def,answers){
 const s=own(d.id); if(!s)return 'denied';
 const latest=draft(s),current=latest.forms.find(f=>f.id===def.id&&f.page===currentPage);
 if(latest.revision!==d.revision||!current||JSON.stringify(current)!==JSON.stringify(def))return 'stale';
 const rows=readPreviewReceipts(d.id),id=[d.revision,def.page,def.id].join(':');
 if(rows.some(r=>r.id===id))return 'duplicate';
 if(rows.length>=50)return 'full';
 try{sessionStorage.setItem(previewReceiptKey(d.id),JSON.stringify([{id,site:d.id,page:def.page,form:def.title,answers},...rows]));return 'saved';}
 catch{return 'unavailable';}
}
function bindPlacedForms(root,d,version){`);
s=once(s,'Draft form preview. Test answers are not sent to the inbox.','Use fictional answers only. A test receipt stays in this tab’s preview inbox. No email is sent.');
s=once(s,"'Test response')","'Send test to preview inbox')");
s=once(s,`  if(!version){notify('Preview only. Nothing was sent to the inbox.');return;}
  const latest=releases(d.id).versions[0];if(!latest||latest.number!==version.number||latest.draft.revision!==version.draft.revision){notify('This published sample changed. Reload before submitting.');return;}`,`  if(version){const latest=releases(d.id).versions[0];if(!latest||latest.number!==version.number||latest.draft.revision!==version.draft.revision){notify('This published sample changed. Reload before submitting.');return;}}`);
s=once(s,"  const rows=formResponses(d.id);if(rows.length>=50)",`  if(!version){
   const outcome=savePreviewReceipt(d,def,answers);
   if(outcome!=='saved'&&outcome!=='duplicate'){notify(({denied:'This is not your preview site.',stale:'The form changed. Reload the draft preview before testing.',full:'This tab’s preview inbox is full.',unavailable:'Could not save a test receipt in this tab.'})[outcome]);return;}
   form.dataset.complete='yes';form.reset();q(form,'button[type=submit]').disabled=true;
   notify(outcome==='saved'?'Test receipt saved to this site’s preview inbox. No email sent.':'This draft form already has a test receipt in this tab.');
   const a=document.createElement('a');a.className='button';a.href=link('site-inbox',d.id);a.textContent='Open this site’s preview inbox';status.after(a);return;
  }
  const rows=formResponses(d.id);if(rows.length>=50)`);
s=once(s," const rows=tickets(s.id), submitted=formResponses(s.id);", " const rows=tickets(s.id), submitted=formResponses(s.id), previewReceipts=readPreviewReceipts(s.id);");
s=once(s,`+'<section class="panel sidefield">'+actorLabel()+'<section class="sidefield" aria-label="Website form responses">`,`+'<section class="panel sidefield">'+actorLabel()+'<section class="sidefield" aria-label="Private test receipts"><h3>Private test receipts</h3><p>Fictional answers from this site’s draft preview, in this tab only.</p>'+(previewReceipts.length?responseCards(previewReceipts):'<p>No private test receipts for this site yet.</p>')+(previewReceipts.length?'<button type="button" class="action" id="clearPreviewReceipts">Clear these test receipts</button>':'')+'</section><section class="sidefield" aria-label="Website form responses">`);
s=once(s," bindActor(root,'site-inbox');",` bindActor(root,'site-inbox');
 const clear=q(root,'#clearPreviewReceipts');if(clear)clear.onclick=()=>{
  if(!own(s.id))return safeUnavailable(root,'site-inbox');
  try{sessionStorage.removeItem(previewReceiptKey(s.id));inbox(root);q(root,'#inboxStatus').textContent='Private test receipts cleared for this site.';}
  catch{q(root,'#inboxStatus').textContent='Could not clear test receipts.';}
 };`);
new Script(s);
const hash="'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
fs.writeFileSync(file('form-preview-receipts.mjs'),`export const receiptScript=${JSON.stringify(s)};\nexport const receiptHash=${JSON.stringify(hash)};\n`);
const c=file('connected018.mjs');
let source=fs.readFileSync(c,'utf8');
source=once(source,"import {creatorNames","import {receiptScript,receiptHash} from './form-preview-receipts.mjs';\nimport {creatorNames");
source=once(source,"   const studioSample=creatorNames.has(name);","   const studioSample=creatorNames.has(name);\n   const testReceiptView=/^stream-bandit-site-(preview|inbox)-v11\\.0\\.001-build-018-test\\.html$/.test(name)&&u.searchParams.get('mode')!=='sample';");
source=once(source,"()=>'<script>'+builderScript+'</script>')","()=>'<script>'+(testReceiptView?receiptScript:builderScript)+'</script>')");
source=once(source,"hashes[name].replace(builderHashBefore,builderHashAfter)","hashes[name].replace(builderHashBefore,testReceiptView?receiptHash:builderHashAfter)");
fs.writeFileSync(c,source);
```

### receipt.test.mjs

```js
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {runInNewContext,Script} from 'node:vm';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const candidate=resolve(process.env.CANDIDATE),imp=(root,name)=>import(pathToFileURL(root+'/'+name));
const {receiptScript}=await imp(candidate,'form-preview-receipts.mjs');new Script(receiptScript);
const {default:before}=await imp(resolve('baseline/dist/server'),'index.js'),{default:after}=await imp(candidate,'index.js');
const {default:assets}=await imp(candidate,'preview018-assets.mjs');
const prefix='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/', filename=type=>'stream-bandit-site-'+type+'-v11.0.001-build-018-test.html';
function store(){const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k),keys:()=>[...m.keys()]};}
const ns='stream-bandit-v11-build-018-builders-fixture', garden='garden-film-club',river='riverside-pictures';
function fixture({id=garden,actor='owner-a',page='home',shared,tab}={}){
 const localStorage=shared??store(),sessionStorage=tab??store();
 const choose=a=>localStorage.setItem(ns+':viewer',JSON.stringify(a));choose(actor);
 const def={id:'form-abcd',page:'home',title:'Sample contact',fields:[{type:'short',label:'Question',required:true}]};
 const save=(revision,forms=[def],site=id)=>localStorage.setItem(ns+':draft:'+site,JSON.stringify({revision,forms}));
 if(!localStorage.getItem(ns+':draft:'+id))save('rev-1');
 const document={createElement:tag=>({tag})},classes=['status','submit']; 
 const elements=Object.fromEntries(classes.map(c=>[c,{focus(){},after(a){this.link=a;}}]));
 const form={dataset:{siteForm:def.id},checkValidity:()=>true,reset(){this.resetCount=(this.resetCount||0)+1;},elements:{namedItem:()=>({value:'Fictional answer'})},querySelector(s){return s==='[role=status]'?elements.status:elements.submit;}};
 const root={querySelectorAll(){return [form];}};
 const script=receiptScript.replace('window.StreamBanditV11BuilderFixture={render};','window.StreamBanditV11BuilderFixture={render, draft, own, readPreviewReceipts, savePreviewReceipt, bindPlacedForms, inbox};');
 const window={addEventListener(){}};
 runInNewContext(script,{window,document,localStorage,sessionStorage,URL,URLSearchParams,location:{search:'?site='+id+'&page='+page}});
 const api=window.StreamBanditV11BuilderFixture;
 const d=api.own(id)?api.draft(api.own(id)):null;
 if(d)api.bindPlacedForms(root,d,null);
 return {api,localStorage,sessionStorage,choose,save,form,d,elements,send(){form.onsubmit({preventDefault(){}});}};
}
test('one receipt follows the exact site to its own inbox and never touches other storage',()=>{
 const f=fixture();f.send();const rows=f.api.readPreviewReceipts(garden);assert.equal(rows.length,1);assert.equal(rows[0].answers[0].value,'Fictional answer');assert.equal(rows[0].page,'home');
 assert(f.elements.status.link.href.endsWith('?site='+garden));assert(f.elements.submit.disabled);
 f.send();assert.equal(f.api.readPreviewReceipts(garden).length,1);
 const reload=fixture({shared:f.localStorage,tab:f.sessionStorage});reload.send();assert.match(reload.elements.status.textContent,/already has a test receipt/);
 assert.equal(f.sessionStorage.keys().length,1);assert(!f.localStorage.keys().some(k=>k.includes('responses')||k.includes('contact:')));
 const inbox={innerHTML:'',querySelector(){return null;},querySelectorAll(){return [];}};
 f.api.inbox(inbox);assert.match(inbox.innerHTML,/Private test receipts/);assert.match(inbox.innerHTML,/Fictional answer/);
});
test('other site, visitor and new tab cannot see the receipt',()=>{
 const f=fixture();f.send();
 const foreign=fixture({id:river,actor:'owner-b',shared:f.localStorage,tab:f.sessionStorage});
 assert.equal(foreign.api.readPreviewReceipts(garden).length,0);assert.equal(foreign.api.readPreviewReceipts(river).length,0);
 foreign.send();assert.equal(foreign.api.readPreviewReceipts(river).length,1);
 foreign.choose('visitor');assert.equal(foreign.api.readPreviewReceipts(river).length,0);
 const nt=fixture({shared:f.localStorage});assert.equal(nt.api.readPreviewReceipts(garden).length,0);
 assert.equal(nt.api.readPreviewReceipts(river).length,0);
});
test('reject ownership loss, stale form, wrong page and blank required input',()=>{
 let f=fixture();f.choose('owner-b');f.send();assert.match(f.elements.status.textContent,/not your/);assert.equal(f.sessionStorage.keys().length,0);
 f=fixture();f.save('rev-2');f.send();assert.match(f.elements.status.textContent,/form changed/);assert.equal(f.sessionStorage.keys().length,0);
 f=fixture({page:'different'});f.send();assert.equal(f.sessionStorage.keys().length,0);
 f=fixture();f.form.elements.namedItem=()=>({value:'  '});f.send();assert.match(f.elements.status.textContent,/required/);assert.equal(f.sessionStorage.keys().length,0);
});
test('clear only the current site and never claim a storage failure saved',()=>{
 const f=fixture();f.send();const sentinel=ns+':preview-form-receipts:'+river;f.sessionStorage.setItem(sentinel,'[]');let handler;
 const clear={set onclick(h){handler=h;}},status={};
 const root={innerHTML:'',querySelector(s){return s==='#clearPreviewReceipts'?clear:s==='#inboxStatus'?status:null;},querySelectorAll(){return [];}};
 f.api.inbox(root);handler();assert.equal(f.api.readPreviewReceipts(garden).length,0);assert.equal(f.sessionStorage.getItem(sentinel),'[]');
 const fail=fixture();fail.sessionStorage.setItem=()=>{throw Error('quota');};fail.send();assert.match(fail.elements.status.textContent,/Could not save/);assert(!fail.elements.submit.disabled);
});
test('only two connected routes change; they are gated and all scripts match CSP',async()=>{
 const req=(file,owner=true,method='GET')=>new Request(prefix+file,{method,headers:owner?{'oai-authenticated-user-id':'fixture'}:{}});
 const same=async name=>{const a=await before.fetch(req(name)),b=await after.fetch(req(name));assert.equal(a.status,b.status,name);assert.equal(a.headers.get('content-security-policy'),b.headers.get('content-security-policy'),name);assert.equal(await a.text(),await b.text(),name);};
 for(const view of ['preview','inbox']){
  const name=filename(view)+'?site='+garden;
  assert.equal((await after.fetch(req(name,false))).status,401);assert.equal((await after.fetch(req(name,true,'HEAD'))).status,200);
  const b=await after.fetch(req(name)),html=await b.text(),csp=b.headers.get('content-security-policy');
  assert(html.includes(receiptScript));assert(csp.includes("connect-src 'none'")&&csp.includes("form-action 'none'"));
  for(const [,js] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))assert(csp.includes("'sha256-"+createHash('sha256').update(js).digest('base64')+"'"));
  await same(name+'&mode=sample');
 }
 let count=0;for(const name of Object.keys(assets).filter(n=>n.endsWith('.html')&&![filename('preview'),filename('inbox')].includes(n))){await same(name);count++;}
 console.log(count+' other connected HTML routes unchanged');
});
```
