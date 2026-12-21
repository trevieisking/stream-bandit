# V11 private My Forms templates and duplication

Verified private snapshot 63, one-account audience, source `1b5fd8cbd25e8ef28ee6b030f5fc478496acb456`, deployment `appgdep_6b29a312e6e48191abb5afb1ae6c4cb5`; rollback snapshot 62 `36314baa781ca8ca72478a2d29ecddc44e00f7db`. Trev tested snapshot 62 and confirmed form submission and clearing test receipts.

New Form offers optional editable Contact us, Feedback, Video request and existing one-question starter. No writes until Save to My Forms. Duplicate opens a new unsaved editable copy with a new ID on save, no original placement, no answers and no change to the source form. Only Add block → Form places the result. No change to shared data, access, email, public submissions, site release or billing.

Eight implementation/route fixture groups passed, including save-before-placement, template changes, preserving the original after duplication, guest denial and script integrity. 19 other connected routes and sample variants unchanged. No real or hosted-browser submissions run. Real storage and public connection remain explicitly separate from this design upgrade.

Reproduce from exact snapshot 62: keep baseline under baseline/dist, generate the candidate with build.mjs, run CANDIDATE=/path/to/dist/server node --test templates.test.mjs.

### build.mjs
```js
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {Script} from 'node:vm';
const dir=resolve(process.argv[2]),file=n=>dir+'/'+n;
const {authorScript}=await import(pathToFileURL(file('form-authoring-copy.mjs')));
function swap(s,a,b){if(s.split(a).length!==2)throw Error(a);return s.replace(a,()=>b);}
let s=authorScript;
function replace(a,b){s=swap(s,a,b);}
replace("function bindDesigner(root,s,d,beforeChange){",`const formStarters={
 blank:{label:'One question',title:'',fields:[{type:'long',label:'How can we help?',required:true}]},
 contact:{label:'Contact us',title:'Contact us',fields:[{type:'short',label:'Your name',required:true},{type:'email',label:'Email for our reply',required:true},{type:'long',label:'How can we help?',required:true}]},
 feedback:{label:'Feedback',title:'Feedback',fields:[{type:'radio',label:'How was your experience?',options:['Great','Good','Okay','Could be better'],required:true},{type:'long',label:'What could we improve?'},{type:'email',label:'Email if you’d like a reply'}]},
 request:{label:'Video request',title:'Video request',fields:[{type:'short',label:'What would you like us to show?',required:true},{type:'long',label:'Tell us a little about your request'},{type:'email',label:'Email if you’d like a reply'}]}
};
function bindDesigner(root,s,d,beforeChange){`);
replace(">Edit form</button> <button type=\"button\" class=\"action\" data-delete-form",">Edit form</button> <button type=\"button\" class=\"action\" data-copy-form=\"'+escape(f.id)+'\" aria-label=\"Duplicate form '+escape(f.title)+'\">Duplicate</button> <button type=\"button\" class=\"action\" data-delete-form");
replace("</p><label>Form name <input id=\"customFormTitle\"","</p><fieldset id=\"formStarterPanel\" class=\"sidefield\"><legend>Choose a starting point (optional)</legend><label>Form template <select id=\"formStarterChoice\">'+Object.entries(formStarters).map(([id,t])=>'<option value=\"'+id+'\">'+escape(t.label)+'</option>').join('')+'</select></label><button type=\"button\" id=\"useFormStarter\" class=\"action\">Use template questions</button><p class=\"muted\" id=\"formStarterStatus\" role=\"status\">Using a template replaces the questions in this unsaved copy only.</p></fieldset><label>Form name <input id=\"customFormTitle\"");
replace(" let active='',fields=[];"," let active='',fields=[];\n const starterPanel=q(root,'#formStarterPanel'),starterChoice=q(root,'#formStarterChoice'),starterStatus=q(root,'#formStarterStatus');");
replace(" function open(f){"," const fromDefinition=f=>({...fresh(),...f,options:Array.isArray(f.options)?f.options.join('\\n'):f.options??''});\n function open(f,copy=false){");
replace("if(!f&&d.forms.length>=10)","if((!f||copy)&&d.forms.length>=10)");
replace("  active=f?.id||'';title.value=f?.title??'';fields=f?f.fields.map(x=>({...x,options:x.options.join('\\n')})):[{...fresh(),type:'long',label:'How can we help?',required:true}];fail.textContent='';paint();dialog.showModal();title.focus();",`  active=copy?'':f?.id||'';title.value=copy?(f.title.slice(0,63)+' (copy)'):f?.title??'';
  fields=(f?f.fields:formStarters.blank.fields).map(fromDefinition);
  starterPanel.hidden=Boolean(f);starterChoice.value='blank';starterStatus.textContent='Using a template replaces the questions in this unsaved copy only.';
  fail.textContent='';paint();dialog.showModal();title.focus();
 `);
replace(" q(root,'#newSiteForm').onclick=()=>open(null);",` q(root,'#newSiteForm').onclick=()=>open(null);
 q(root,'#useFormStarter').onclick=()=>{
  if(starterPanel.hidden||active||!own(s.id)||!Object.hasOwn(formStarters,starterChoice.value))return;
  const starter=formStarters[starterChoice.value];
  if(!title.value.trim())title.value=starter.title;
  fields=starter.fields.map(fromDefinition);fail.textContent='';paint();
  starterStatus.textContent=starter.label+' questions added. Edit them or save to My Forms.';
 };
 for(const b of root.querySelectorAll('[data-copy-form]'))b.onclick=()=>{const original=d.forms.find(f=>f.id===b.dataset.copyForm);if(original)open(original,true);};`);
new Script(s);
const hash="'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
fs.writeFileSync(file('form-template-picker.mjs'),`export const templateScript=${JSON.stringify(s)};\nexport const templateHash=${JSON.stringify(hash)};\n`);
let c=fs.readFileSync(file('connected018.mjs'),'utf8');
c=swap(c,"import {authorScript,authorHash} from './form-authoring-copy.mjs';","import {templateScript,templateHash} from './form-template-picker.mjs';");
c=swap(c,"testReceiptView?authorScript:builderScript","testReceiptView?templateScript:builderScript");
c=swap(c,"testReceiptView?authorHash:builderHashAfter","testReceiptView?templateHash:builderHashAfter");
fs.writeFileSync(file('connected018.mjs'),c);
```

### templates.test.mjs
```js
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createHash,webcrypto} from 'node:crypto';
import {runInNewContext,Script} from 'node:vm';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const dir=resolve(process.env.CANDIDATE),imp=(root,name)=>import(pathToFileURL(root+'/'+name));
const {templateScript}=await imp(dir,'form-template-picker.mjs');new Script(templateScript);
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
 const source=templateScript.replace('window.StreamBanditV11BuilderFixture={render};','window.StreamBanditV11BuilderFixture={render,own,draft,siteForms,placedForms,pageManager,siteSurface,bindDesigner,validFormBlocks,pageRecord,deleteDraftForm,bindPlacedForms,readPreviewReceipts};');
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
  const r=await after.fetch(req(n+'?site='+site));assert.equal(r.status,200);const html=await r.text();assert(html.includes(templateScript));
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
test('templates are editable and require an explicit save; no auto placement or receipt',()=>{
 const f=h();f.design();f.get('#formStarterChoice').value='contact';f.get('#useFormStarter').onclick();
 assert.equal(f.get('#customFormTitle').value,'Contact us');assert.equal(f.d().forms.length,0);
 f.input('formLabel',2,'Tell us how we can help');f.save();
 const c=f.d().forms[0];assert.equal(c.fields.length,3);assert.equal(c.fields[1].type,'email');
 assert.equal(c.fields[2].label,'Tell us how we can help');assert.equal(f.a.placedForms(f.d(),'home',false,c.id),'');assert.equal(f.sessionStorage.keys().length,0);
 f.design();f.get('#customFormTitle').value='My survey';f.get('#formStarterChoice').value='feedback';f.get('#useFormStarter').onclick();
 assert.equal(f.get('#customFormTitle').value,'My survey');f.save();assert.equal(f.d().forms[1].fields[0].options.length,4);
 f.design();f.get('#formStarterChoice').value='request';f.get('#useFormStarter').onclick();assert.equal(f.get('#customFormTitle').value,'Video request');assert.equal(f.d().forms.length,2);
});
test('duplicating a placed form creates an independent unplaced template only after save',()=>{
 const f=h({legacy:true}),original=f.d().forms[0],button={dataset:{copyForm:original.id}};
 const root={querySelector:f.get,querySelectorAll:k=>k==='[data-copy-form]'?[button]:[]};
 f.a.bindDesigner(root,f.a.own(site),f.d(),()=>{});
 button.onclick();assert.match(f.get('#customFormTitle').value,/\(copy\)/);assert.equal(f.d().forms.length,1);assert.equal(f.get('#formStarterPanel').hidden,true);
 f.input('formLabel',0,'Edited copy');f.save();
 const d=f.d(),copy=d.forms.find(x=>x.id!==original.id);
 assert(copy);assert.equal(copy.fields[0].label,'Edited copy');assert.equal(d.forms[0].fields[0].label,original.fields[0].label);
 assert.match(f.a.placedForms(d,'about',false,original.id),/Legacy/);assert.equal(f.a.placedForms(d,'about',false,copy.id),'');assert.equal(f.sessionStorage.keys().length,0);
});
```
