# V11 creator questions versus visitor answers

Verified private snapshot 62, one-account audience, source `36314baa781ca8ca72478a2d29ecddc44e00f7db`, deployment `appgdep_6b29a143452c8191abd1278b3e2ee666`; exact rollback snapshot 61 `da8ff91607605f992972d979add5c3720e106f8a`.

The My Forms overlay now describes each field as the question/text the visitor will see; Required means the visitor must answer, not the designer. A new blank template starts with the editable long-answer question “How can we help?” so the creator can save by supplying only a form name. No answer is requested or recorded. Existing user drafts and field definitions are unchanged. Add block → Form remains the only placement route. The visitor form appears only when placed; the optional test on Preview is same-tab and saves only to the selected fictional site's preview inbox. No public submissions, production writes or emails.

Six fixture groups passed, including name-only authoring, placement, delete, submission and exact route privacy/integrity. 19 other connected HTML pages and sample variants unchanged. No hosted browser interaction performed.

Reproduce from snapshot 61: copy clean dist into baseline/dist, run build.mjs with the candidate dist/server, then CANDIDATE=/path/to/candidate/dist/server node --test author.test.mjs.

### build.mjs
```js
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {Script} from 'node:vm';
const dir=resolve(process.argv[2]),file=n=>dir+'/'+n;
const {blockScript}=await import(pathToFileURL(file('form-block-placement.mjs')));
function swap(s,a,b){if(s.split(a).length!==2)throw Error(a);return s.replace(a,()=>b);}
let s=blockScript;
function replace(a,b){s=swap(s,a,b);}
replace("Create a reusable form. Saving it does not put it on a page or send a response.","Write the questions your visitors will see. Save your form, then place it in the page editor with Add block → Form. Only visitors submitting a placed form create inbox responses.");
replace('<h3 id="formDesignerTitle">Design a form</h3><label>Form name','<h3 id="formDesignerTitle">Write your form questions</h3><p class="muted" id="formDesignerHelp">You’re setting up questions, not answering them. The starter question is ready to use or edit. A visitor answers it after you place the form on a page.</p><label>Form name');
replace('aria-labelledby="formDesignerTitle"><form','aria-labelledby="formDesignerTitle" aria-describedby="formDesignerHelp"><form');
replace('id="customFormTitle" required maxlength="70"','id="customFormTitle" placeholder="e.g. Contact us" required maxlength="70"');
replace("Field type '+(i+1)","Answer type for field '+(i+1)");
replace("<label>Field label or text '+(i+1)+' <input data-form-label=\"'+i+'\"", "<label>'+escape(inputTypes.has(f.type)?'Question visitors see':f.type==='link'?'Link text visitors see':'Instructions visitors see')+' '+(i+1)+' <input placeholder=\"'+(inputTypes.has(f.type)?'e.g. How can we help?':'Text to show')+'\" data-form-label=\"'+i+'\"");
replace("> Required answer '+(i+1)","> Visitors must answer this question");
replace("'> Visitors must answer this question+'</label>","'> Visitors must answer this question</label>");
replace("Help text (optional)","Hint for visitors (optional)");
replace("Choices, one per line","Choices visitors can pick (one per line)");
replace(":[fresh()];fail.textContent",":[{...fresh(),type:'long',label:'How can we help?',required:true}];fail.textContent");
replace("Add a label to each field and use HTTPS for links.","Write the question or text visitors should see for each field. Use HTTPS for links.");
replace("Use fictional answers only. A test receipt stays in this tab’s preview inbox. No email is sent.","Visitor view. You don’t need to answer anything to save this form or place it on the page. If you want to test it, use made-up answers; the test receipt stays in this tab’s preview inbox.");
new Script(s);
const hash="'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
fs.writeFileSync(file('form-authoring-copy.mjs'),`export const authorScript=${JSON.stringify(s)};\nexport const authorHash=${JSON.stringify(hash)};\n`);
let c=fs.readFileSync(file('connected018.mjs'),'utf8');
c=swap(c,"import {blockScript,blockHash} from './form-block-placement.mjs';","import {authorScript,authorHash} from './form-authoring-copy.mjs';");
c=swap(c,"testReceiptView?blockScript:builderScript","testReceiptView?authorScript:builderScript");
c=swap(c,"testReceiptView?blockHash:builderHashAfter","testReceiptView?authorHash:builderHashAfter");
fs.writeFileSync(file('connected018.mjs'),c);
```

### author.test.mjs
```js
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createHash,webcrypto} from 'node:crypto';
import {runInNewContext,Script} from 'node:vm';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const dir=resolve(process.env.CANDIDATE),imp=(root,name)=>import(pathToFileURL(root+'/'+name));
const {authorScript}=await imp(dir,'form-authoring-copy.mjs');new Script(authorScript);
const {default:before}=await imp(resolve('baseline/dist/server'),'index.js'), {default:after}=await imp(dir,'index.js');
const {default:assets}=await imp(dir,'preview018-assets.mjs');
const ns='stream-bandit-v11-build-018-builders-fixture',site='garden-film-club',other='riverside-pictures';
const fields=[{type:'long',label:'Message',required:true},{type:'radio',label:'Show',options:['A','B'],help:'Choose a screening'},{type:'checkbox',label:'Confirm',required:true}];
function storage(){const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k),keys:()=>[...m.keys()]};}
function h({page='home',actor='owner-a',legacy=false}={}){
 const localStorage=storage(),sessionStorage=storage(),window={addEventListener(){}},document={createElement:t=>({tag:t})};
 const user=a=>localStorage.setItem(ns+':viewer',JSON.stringify(a));user(actor);
 const set=(id,v)=>localStorage.setItem(ns+':draft:'+id,JSON.stringify(v));
 set(site,{revision:'initial',pages:[{slug:'about',title:'About'}],forms:legacy?[{id:'form-aa',title:'Legacy',page:'about',fields}]:[]});
 const source=authorScript.replace('window.StreamBanditV11BuilderFixture={render};','window.StreamBanditV11BuilderFixture={render,own,draft,siteForms,placedForms,pageManager,siteSurface,bindDesigner,validFormBlocks,pageRecord,deleteDraftForm,bindPlacedForms,readPreviewReceipts};');
 runInNewContext(source,{window,document,localStorage,sessionStorage,URL,URLSearchParams,crypto:webcrypto,location:{search:'?site='+site+'&page='+page}});
 const a=window.StreamBanditV11BuilderFixture,d=()=>a.draft(a.own(site));
 const els=new Map(),get=x=>{if(!els.has(x))els.set(x,{value:'',textContent:'',dataset:{},focus(){},close(){},showModal(){},querySelector(){return null;}});return els.get(x);};
 const root={querySelector:get,querySelectorAll:()=>[]};
 let status;function design(){const current=d();a.bindDesigner(root,a.own(site),current,msg=>{status=msg;});get('#newSiteForm').onclick();}
 const input=(key,i,value)=>get('#customFormFields').oninput({target:{dataset:{[key]:String(i)},value,checked:!!value}});
 const type=(i,value)=>get('#customFormFields').onchange({target:{dataset:{formType:String(i)},value}});
 const save=()=>get('#formDefinition').onsubmit({preventDefault(){}});
 return {a,d,set,user,design,input,type,save,get,root,localStorage,sessionStorage,status:()=>status};
}
test('create and save to My Forms without page assignment or inbox activity',()=>{
 const f=h();f.design();f.get('#customFormTitle').value='Event enquiry';
 f.type(0,'select');f.input('formLabel',0,'Which day?');f.input('formOptions',0,'Friday');
 f.save();assert.match(f.get('#formDefinitionError').textContent,/two different choices/);assert.equal(f.d().forms.length,0);
 f.input('formOptions',0,'Friday\nSaturday');f.input('formHelp',0,'Choose one');
 f.get('#addFormField').onclick();f.type(1,'date');f.input('formLabel',1,'Date');
 f.get('#customFormFields').onclick({target:{closest:()=>({dataset:{moveFormUp:'1'}})}});
 f.save();assert.match(f.status(),/Saved to My Forms/);
 const d=f.d(),x=d.forms[0];assert.equal(x.title,'Event enquiry');assert.equal(x.fields[0].type,'date');assert.equal(x.fields[1].help,'Choose one');assert.equal(x.pages.length,0);assert.equal(f.a.placedForms(d,'home',false),'');assert.equal(f.sessionStorage.keys().length,0);
});
test('Add block offers Form inside the editor; legacy placements and draft block order survive',()=>{
 const f=h({legacy:true});let d=f.d();const id=d.forms[0].id;
 assert.match(f.a.pageManager(d),/<dialog id="pageEditor"[\s\S]*?<option value="form">Form<\/option>/);
 assert.match(f.a.pageManager(d),/Edit Home blocks/);assert.equal(f.a.placedForms(d,'home',false,id),'');assert.match(f.a.placedForms(d,'about',false,id),/Legacy/);
 const block={type:'form',value:id};assert(f.a.validFormBlocks([block],d));assert(!f.a.validFormBlocks([block,block],d));assert(!f.a.validFormBlocks([{type:'form',value:'form-bb'}],d));
 f.set(site,{...f.a.pageRecord(d),homeBlocks:[{type:'heading',value:'Before form'},block,{type:'text',value:'After form'}]});d=f.d();
 const html=f.a.siteSurface(d,'home',true);assert(html.indexOf('Before form')<html.indexOf('data-site-form'));assert(html.indexOf('data-site-form')<html.indexOf('After form'));
 f.set(site,{...f.a.pageRecord(d),homeBlocks:[],pages:d.pages.map(p=>({...p,blocks:[]}))});
 assert.equal(f.a.placedForms(f.d(),'home',false,id),'');assert.equal(f.a.placedForms(f.d(),'about',false,id),'');assert.equal(f.d().forms.length,1);
});
test('Delete form removes it from all draft blocks only; stale and other owners denied',()=>{
 const f=h({legacy:true});const d=f.d(),id=d.forms[0].id,block={type:'form',value:id};
 f.set(site,{...f.a.pageRecord(d),homeBlocks:[block,{type:'text',value:'Keep'}]});
 const release=ns+':release:'+site,receipt=ns+':preview-form-receipts:'+site;
 f.localStorage.setItem(release,'snapshot');f.sessionStorage.setItem(receipt,'receipt');
 assert.equal(f.a.deleteDraftForm(site,'stale',id),'stale');
 f.user('owner-b');assert.equal(f.a.deleteDraftForm(site,d.revision,id),'denied');f.user('owner-a');
 assert.equal(f.a.deleteDraftForm(site,d.revision,id),'ok');const next=f.d();
 assert.equal(next.forms.length,0);assert.equal(next.pages[0].blocks.length,0);assert.equal(next.homeBlocks[0].value,'Keep');
 assert.equal(f.localStorage.getItem(release),'snapshot');assert.equal(f.sessionStorage.getItem(receipt),'receipt');
});
test('a placed form alone can send validated answers into its own preview inbox',()=>{
 const f=h({legacy:true});const set=()=>f.a.bindPlacedForms(root,f.d(),null);
 let choice='C',checked=true;
 const status={focus(){},after(a){status.link=a;}},submit={},form={dataset:{siteForm:'form-aa'},reset(){},checkValidity:()=>true,
 elements:{namedItem(id){return id==='answer-0'?{value:'Made-up message'}:id==='answer-1'?{value:choice}:{checked};}},querySelector(s){return s==='[role=status]'?status:submit;}};
 const root={querySelectorAll:()=>[form]},send=()=>form.onsubmit({preventDefault(){}});set();send();assert.equal(f.sessionStorage.keys().length,0);
 f.set(site,{...f.a.pageRecord(f.d()),homeBlocks:[{type:'form',value:'form-aa'}]});set();send();assert.match(status.textContent,/choices listed/);
 choice='A';checked=false;send();assert.match(status.textContent,/required checkbox/);
 checked=true;send();assert.match(status.textContent,/saved/);assert.match(status.link.href,/site=garden-film-club/);
 const receipts=f.a.readPreviewReceipts(site);assert.equal(receipts.length,1);assert.equal(receipts[0].answers[2].value,'Yes');
 send();assert.equal(f.a.readPreviewReceipts(site).length,1);assert.equal(f.a.readPreviewReceipts(other).length,0);
});
test('private Studio, draft preview and inbox have CSP integrity; other routes and sample modes stay unchanged',async()=>{
 const base='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/';
 const changed=['studio','site-preview','site-inbox'].map(x=>'stream-bandit-'+x+'-v11.0.001-build-018-test.html');
 const req=(name,owner=true)=>new Request(base+name,{headers:owner?{'oai-authenticated-user-id':'fictional'}:{}});
 const same=async n=>{const a=await before.fetch(req(n)),b=await after.fetch(req(n));assert.equal(a.status,b.status,n);assert.equal(a.headers.get('content-security-policy'),b.headers.get('content-security-policy'),n);assert.equal(await a.text(),await b.text(),n);};
 for(const n of changed){
  assert.equal((await after.fetch(req(n,false))).status,401);
  const r=await after.fetch(req(n+'?site='+site));assert.equal(r.status,200);const html=await r.text();assert(html.includes(authorScript));
  for(const [,js] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))assert(r.headers.get('content-security-policy').includes("'sha256-"+createHash('sha256').update(js).digest('base64')+"'"));
  await same(n+'?mode=sample');
 }
 let count=0;for(const n of Object.keys(assets).filter(n=>n.endsWith('.html')&&!changed.includes(n))){await same(n);count++;}
 console.log(count+' other connected routes unchanged');
});
test('creator can save the starter by naming it, without entering a visitor answer or placing it',()=>{
 const f=h();f.design();
 const editor=f.get('#customFormFields').innerHTML;
 assert.match(editor,/Question visitors see/);assert.match(editor,/How can we help\?/);assert.match(editor,/Visitors must answer this question/);assert(!editor.includes('name="answer-0"'));
 f.get('#customFormTitle').value='Contact us';f.save();assert.equal(f.d().forms.length,1);
 const form=f.d().forms[0];assert.equal(form.fields[0].label,'How can we help?');assert.equal(form.fields[0].required,true);
 assert.equal(f.a.placedForms(f.d(),'home',false,form.id),'');assert.equal(f.sessionStorage.keys().length,0);
 f.set(site,{...f.a.pageRecord(f.d()),homeBlocks:[{type:'form',value:form.id}]});
 const html=f.a.siteSurface(f.d(),'home',true);assert.match(html,/Visitor view/);assert.match(html,/textarea name="answer-0".*required/);
 assert.match(html,/Send test to preview inbox/);assert.equal(f.sessionStorage.keys().length,0);
});
```
