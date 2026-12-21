# V11 My Forms and independent page placement

Owner-only Builder Preview snapshot 60, source `34e035e01d328c4b025efa76e674caf8aff795c0`, deployment `appgdep_6b299dbf23b081918ab6674c8c4958dc`; verified native version and one-account audience. Site rollback: snapshot 59 `1b0198cada98417a64c6baaa189e962b34a987c7`. Snapshot 59 reads the older single-page form shape; don't edit newer draft form data while that older UI is restored. No migration or deletion of browser drafts was run.

Trev tried the snapshot 59 sample designer. He clarified the desired flow: create and save a reusable form, choose it from the website builder and put it on an exact page, then send only a visitor response to that site's inbox. New templates start unplaced. The website builder's Place a saved form section attaches the same form to one or more pages; removing a placement does not delete the form. Existing legacy single-page sample forms keep their original placement on read. Added phone, number, date, dropdown, single choice, checkbox, help text and field ordering, with required answers and choice validation. Saving or placing a form does not create an inbox entry.

This is the same private browser-only rehearsal: preview test responses remain site-scoped in this tab, and there is no email, account persistence, public intake, legacy-page import or public promotion. Five fixture groups passed; exact Studio, preview and inbox route access/CSP verified, 19 other connected pages and sample-mode variants unchanged. Signed-in browser click-by-click acceptance remains open on snapshot 60.

Reproduce from exact snapshot 59. Keep a clean baseline under `baseline/dist`, generate into a separate candidate with `node build.mjs /path/to/candidate/dist/server` then run `CANDIDATE=/path/to/candidate/dist/server node --test designer.test.mjs`.

### build.mjs

```js
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {Script} from 'node:vm';
const dir=resolve(process.argv[2]),file=n=>dir+'/'+n;
const {receiptScript}=await import(pathToFileURL(file('form-preview-receipts.mjs')));
function swap(s,a,b){if(s.split(a).length!==2)throw Error(a);return s.replace(a,()=>b);}
let s=receiptScript;
function replace(a,b){s=swap(s,a,b);}
replace("const types={short:'Short answer',long:'Text area',email:'Email',instructions:'Instructions',link:'Link'};\nconst inputTypes=new Set(['short','long','email']);",`const types={short:'Short answer',long:'Long answer',email:'Email',tel:'Phone',number:'Number',date:'Date',select:'Dropdown',radio:'Single choice',checkbox:'Checkbox',instructions:'Instructions',link:'Link'};
const inputTypes=new Set(Object.keys(types).filter(x=>!['instructions','link'].includes(x)));
const choiceTypes=new Set(['select','radio']);
const pagesOf=d=>[['home','Home'],...d.pages.filter(p=>/^[-a-z0-9]{1,60}$/.test(p.slug)).map(p=>[p.slug,p.title])];
const optionsOf=x=>[...new Set((Array.isArray(x)?x:typeof x==='string'?x.split(/\\r?\\n/):[]).slice(0,20).map(v=>text(v,80)).filter(Boolean))];
function updatePlacement(site,expected,formId,slug,placing){
 const owner=own(site);if(!owner)return 'denied';
 const latest=draft(owner),f=latest.forms.find(x=>x.id===formId);
 if(latest.revision!==expected)return 'stale';
 if(!f||!pagesOf(latest).some(([key])=>key===slug))return 'invalid';
 const pages=placing?[...new Set([...f.pages,slug])]:f.pages.filter(p=>p!==slug);
 if(pages.length===f.pages.length)return 'unchanged';
 const forms=latest.forms.map(x=>x===f?{...x,pages}:x);
 return write('draft:'+site,{...pageRecord(latest),forms,revision:revision()})?'ok':'failed';
}`);
replace("||!/^[-a-z0-9]{1,60}$/.test(form.page??'')","");
replace("  const fields=(Array.isArray(form.fields)?form.fields:[]).slice(0,8).flatMap((f,i)=>{",`  const pages=[...new Set((Array.isArray(form.pages)?form.pages:typeof form.page==='string'?[form.page]:[]).filter(p=>typeof p==='string'&&/^[-a-z0-9]{1,60}$/.test(p)))].slice(0,30);
  const fields=(Array.isArray(form.fields)?form.fields:[]).slice(0,12).flatMap((f,i)=>{`);
replace("   return [{id:'answer-'+i,type:f.type,label:text(f.label,120),required:inputTypes.has(f.type)&&f.required===true,url}];",`   const options=choiceTypes.has(f.type)?optionsOf(f.options):[];
   if(choiceTypes.has(f.type)&&options.length<2)return [];
   return [{id:'answer-'+i,type:f.type,label:text(f.label,120),help:text(f.help,180),required:inputTypes.has(f.type)&&f.required===true,url,options}];`);
replace("{id:form.id,page:form.page,title:text(form.title,70),fields}","{id:form.id,pages,title:text(form.title,70),fields}");
const designerStart=s.indexOf('const formDesigner='), designerEnd=s.indexOf('function bindDesigner',designerStart);
if(designerStart<0||designerEnd<0)throw Error('designer');
s=s.slice(0,designerStart)+`const formDesigner=d=>'<section class="panel sidefield studio-inline" id="myForms"><p class="eyebrow">Website Builder</p><h3>My Forms</h3><p>Create a reusable form. Saving it does not put it on a page or send a response.</p><button type="button" class="action primary" id="newSiteForm">New form</button><ul class="safe-list">'+d.forms.map(f=>'<li><strong>'+escape(f.title)+'</strong> · '+f.fields.length+' fields <button class="action" type="button" data-edit-form="'+escape(f.id)+'" aria-label="Edit form '+escape(f.title)+'">Edit form</button></li>').join('')+'</ul><p id="formDesignerStatus" role="status" tabindex="-1"></p><dialog id="formDesignerDialog" class="form-designer-dialog" aria-labelledby="formDesignerTitle"><form class="sidefield" id="formDefinition"><h3 id="formDesignerTitle">Design a form</h3><label>Form name <input id="customFormTitle" required maxlength="70"></label><ol id="customFormFields" class="page-order"></ol><button class="action" type="button" id="addFormField">Add field</button><p role="alert" id="formDefinitionError"></p><div class="actions"><button class="action primary">Save to My Forms</button><button class="action" type="button" id="cancelFormDefinition">Cancel</button></div></form></dialog></section>';
function placementPanel(d){
 const pages=pagesOf(d);
 return '<section class="panel sidefield studio-inline" aria-label="Forms on pages"><h3>Place a saved form</h3><p>Choose a form from My Forms and a page in your draft. The same form can be used on more than one page.</p>'+
 (d.forms.length?'<form class="sidefield" id="placeSavedForm"><label>Saved form <select id="formToPlace">'+d.forms.map(f=>'<option value="'+escape(f.id)+'">'+escape(f.title)+'</option>').join('')+'</select></label><label>On page <select id="formDestination">'+pages.map(([slug,title])=>'<option value="'+escape(slug)+'">'+escape(title)+'</option>').join('')+'</select></label><button class="action primary">Place form on page</button></form>':'<p>No saved forms yet. <a href="#myForms">Create one in My Forms</a>.</p>')+
 '<ul class="safe-list">'+d.forms.flatMap(f=>pages.filter(([slug])=>f.pages.includes(slug)).map(([slug,title])=>'<li><strong>'+escape(f.title)+'</strong> on '+escape(title)+' <a class="button" href="'+pageLink(d.id,slug)+'">Preview page</a><button class="action" type="button" data-remove-placement="'+escape(f.id)+'" data-placement-page="'+escape(slug)+'" aria-label="Remove '+escape(f.title)+' from '+escape(title)+'">Remove from page</button></li>')).join('')+'</ul><p id="formPlacementStatus" role="status" tabindex="-1"></p></section>';
}
`+s.slice(designerEnd);
replace(", page=q(root,'#customFormPage')","");
replace("const fresh=()=>({type:'short',label:'',required:false,url:''});","const fresh=()=>({type:'short',label:'',help:'',options:'',required:false,url:''});");
replace("   '<button class=\"action\" type=\"button\" data-remove-form-field=\"'+i+'\">Remove field '+(i+1)+'</button></li>').join('');",`   (inputTypes.has(f.type)?'<label>Help text (optional) <input data-form-help="'+i+'" value="'+escape(f.help||'')+'" maxlength="180"></label>':'')+
   (choiceTypes.has(f.type)?'<label>Choices, one per line <textarea data-form-options="'+i+'" maxlength="1700" required>'+escape(f.options||'')+'</textarea></label>':'')+
   '<div class="actions"><button class="action" type="button" data-move-form-up="'+i+'" '+(i===0?'disabled':'')+'>Move field up</button><button class="action" type="button" data-move-form-down="'+i+'" '+(i===fields.length-1?'disabled':'')+'>Move field down</button><button class="action" type="button" data-remove-form-field="'+i+'">Remove field '+(i+1)+'</button></div></li>').join('');`);
replace("fields.length>=8","fields.length>=12");
replace("fields.length<8","fields.length<12");
replace("page.value=f?.page??'home';fields=f?f.fields.map(x=>({...x}))","fields=f?f.fields.map(x=>({...x,options:x.options.join('\\n')}))");
replace("['formUrl','url']","['formUrl','url'],['formHelp','help'],['formOptions','options']");
replace(` list.onclick=e=>{const b=e.target.closest('[data-remove-form-field]');if(b){fields.splice(Number(b.dataset.removeFormField),1);paint('[data-form-type="0"]');if(!fields.length)q(root,'#addFormField').focus();}};`,` list.onclick=e=>{const b=e.target.closest('[data-remove-form-field],[data-move-form-up],[data-move-form-down]');if(!b)return;
  if(b.dataset.removeFormField!==undefined){fields.splice(Number(b.dataset.removeFormField),1);paint('[data-form-type="0"]');if(!fields.length)q(root,'#addFormField').focus();return;}
  const up=b.dataset.moveFormUp!==undefined,i=Number(up?b.dataset.moveFormUp:b.dataset.moveFormDown),j=i+(up?-1:1);
  if(fields[i]&&fields[j]){[fields[i],fields[j]]=[fields[j],fields[i]];paint('[data-form-type="'+j+'"]');}
 };`);
replace("  const [form]=siteForms([{id:active||'form-'+revision(),title:title.value,page:page.value,fields}]);\n  if(!form||!['home',...latest.pages.map(p=>p.slug)].includes(form.page)){fail.textContent='Pick a page and add at least one question or answer field.';return;}",`  if(fields.some(f=>choiceTypes.has(f.type)&&optionsOf(f.options).length<2)){fail.textContent='Add at least two different choices, one per line.';return;}
  const previous=latest.forms.find(f=>f.id===active);
  if((active&&!previous)||(!active&&latest.forms.length>=10)){fail.textContent='This form list changed. Reopen the editor.';return;}
  const [form]=siteForms([{id:active||'form-'+revision(),title:title.value,pages:previous?.pages??[],fields}]);
  if(!form){fail.textContent='Name the form and add at least one answer field.';return;}`);
replace("beforeChange('Form saved in the draft. No response was sent.');","beforeChange(active?'Form updated. Its page placements are unchanged.':'Saved to My Forms. Choose Place a saved form to add it to a page.');");
replace("+pageManager(d)+formDesigner(d)+releasePanel(d,journal)","+pageManager(d)+formDesigner(d)+placementPanel(d)+releasePanel(d,journal)");
replace(" bindDesigner(root,s,d,message=>{"," const refreshForms=(message,statusId)=>{");
replace("  q(root,'#formDesignerStatus').textContent=message;\n });",`  const status=q(root,statusId);status.textContent=message;status.focus();
 };
 bindDesigner(root,s,d,message=>refreshForms(message,'#formDesignerStatus'));
 function setPlacement(id,slug,placing){
  const result=updatePlacement(s.id,d.revision,id,slug,placing);
  if(result==='ok'){refreshForms(placing?'Form placed in the draft. Preview the page to test it.':'Removed from this page. The form stays in My Forms.','#formPlacementStatus');return;}
  q(root,'#formPlacementStatus').textContent=({unchanged:'That placement is already up to date.',stale:'The draft changed. Reopen it before editing placements.',denied:'This site is no longer available.',invalid:'Choose a saved form and page.',failed:'Could not save the placement.'})[result];
 }
 const placement=q(root,'#placeSavedForm');
 if(placement)placement.onsubmit=e=>{e.preventDefault();setPlacement(q(root,'#formToPlace').value,q(root,'#formDestination').value,true);};
 for(const b of root.querySelectorAll('[data-remove-placement]'))b.onclick=()=>setPlacement(b.dataset.removePlacement,b.dataset.placementPage,false);`);
replace("d.forms.filter(f=>f.page===slug)","d.forms.filter(f=>f.pages.includes(slug))");
replace("  return '<label>'+label+hint+(x.type==='long'?'<textarea name=\"'+x.id+'\" maxlength=\"500\"'+required+'></textarea>':'<input name=\"'+x.id+'\" type=\"'+(x.type==='email'?'email':'text')+'\" maxlength=\"160\"'+required+'>')+'</label>';",`  const help=x.help?'<small class="muted">'+escape(x.help)+'</small>':'';
  if(x.type==='radio')return '<fieldset class="sidefield"><legend>'+label+hint+'</legend>'+help+x.options.map(o=>'<label><input type="radio" name="'+x.id+'" value="'+escape(o)+'"'+required+'> '+escape(o)+'</label>').join('')+'</fieldset>';
  if(x.type==='checkbox')return '<label><input type="checkbox" name="'+x.id+'" value="yes"'+required+'> '+label+hint+help+'</label>';
  const control=x.type==='long'?'<textarea name="'+x.id+'" maxlength="500"'+required+'></textarea>':x.type==='select'?'<select name="'+x.id+'"'+required+'><option value="">Choose an option</option>'+x.options.map(o=>'<option value="'+escape(o)+'">'+escape(o)+'</option>').join('')+'</select>':'<input name="'+x.id+'" type="'+({email:'email',tel:'tel',number:'number',date:'date'}[x.type]??'text')+'" maxlength="160"'+(x.type==='number'?' step="any"':'')+required+'>';
  return '<label>'+label+hint+help+control+'</label>';`);
replace("f.id===def.id&&f.page===currentPage","f.id===def.id&&f.pages.includes(currentPage)");
replace("[d.revision,def.page,def.id]","[d.revision,currentPage,def.id]");
replace("page:def.page,form:def.title","page:currentPage,form:def.title");
replace("f.id===form.dataset.siteForm&&f.page===currentPage","f.id===form.dataset.siteForm&&f.pages.includes(currentPage)");
replace("  const answers=inputs.map(f=>({label:f.label,value:text(form.elements.namedItem(f.id)?.value,f.type==='long'?500:160)}));",`  if(inputs.some(f=>f.type==='checkbox'&&f.required&&!form.elements.namedItem(f.id)?.checked)){notify('Tick the required checkbox.');return;}
  const answers=inputs.map(f=>{const el=form.elements.namedItem(f.id);return {label:f.label,value:f.type==='checkbox'?(el?.checked?'Yes':'No'):text(el?.value,f.type==='long'?500:160)};});
  if(inputs.some((f,i)=>choiceTypes.has(f.type)&&answers[i].value&&!f.options.includes(answers[i].value))){notify('Choose one of the choices listed.');return;}`);
new Script(s);
const hash="'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
fs.writeFileSync(file('form-placement-designer.mjs'),`export const designScript=${JSON.stringify(s)};\nexport const designHash=${JSON.stringify(hash)};\n`);
let c=fs.readFileSync(file('connected018.mjs'),'utf8');
c=swap(c,"import {receiptScript,receiptHash} from './form-preview-receipts.mjs';","import {designScript,designHash} from './form-placement-designer.mjs';");
c=swap(c,"const testReceiptView=/^stream-bandit-site-(preview|inbox)-","const testReceiptView=/^stream-bandit-(studio|site-preview|site-inbox)-");
c=swap(c,"testReceiptView?receiptScript:builderScript","testReceiptView?designScript:builderScript");
c=swap(c,"testReceiptView?receiptHash:builderHashAfter","testReceiptView?designHash:builderHashAfter");
fs.writeFileSync(file('connected018.mjs'),c);
```

### designer.test.mjs

```js
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createHash,webcrypto} from 'node:crypto';
import {runInNewContext,Script} from 'node:vm';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const dir=resolve(process.env.CANDIDATE),imp=(root,name)=>import(pathToFileURL(root+'/'+name));
const {designScript}=await imp(dir,'form-placement-designer.mjs');new Script(designScript);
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
 const source=designScript.replace('window.StreamBanditV11BuilderFixture={render};','window.StreamBanditV11BuilderFixture={render,own,draft,siteForms,placedForms,placementPanel,bindDesigner,updatePlacement,bindPlacedForms,readPreviewReceipts};');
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
test('place a saved form on one or more pages; removing a placement keeps the template',()=>{
 const f=h({legacy:true});let d=f.d();const id=d.forms[0].id;
 assert.equal(f.a.placedForms(d,'home',false),'');assert.match(f.a.placedForms(d,'about',false),/Legacy/);
 assert.equal(f.a.updatePlacement(site,d.revision,id,'home',true),'ok');d=f.d();
 assert.equal(f.a.updatePlacement(site,d.revision,id,'home',true),'unchanged');assert.match(f.a.placedForms(d,'home',false),/Choose a screening/);
 assert.match(f.a.placementPanel(d),/Place form on page/);assert.match(f.a.placementPanel(d),/Remove Legacy from Home/);
 assert.equal(f.a.updatePlacement(site,d.revision,id,'home',false),'ok');d=f.d();
 assert.equal(d.forms.length,1);assert.match(f.a.placedForms(d,'about',false),/Legacy/);assert.equal(f.a.placedForms(d,'home',false),'');
 assert.equal(f.sessionStorage.keys().length,0);
});
test('invalid pages, stale version and different owner cannot place templates',()=>{
 const f=h({legacy:true});assert.equal(f.a.updatePlacement(site,'initial','form-aa','missing',true),'invalid');
 assert.equal(f.a.updatePlacement(site,'old','form-aa','home',true),'stale');assert.equal(f.a.updatePlacement(other,'initial','form-aa','home',true),'denied');
});
test('a placed form alone can send validated answers into its own preview inbox',()=>{
 const f=h({legacy:true});const set=()=>f.a.bindPlacedForms(root,f.d(),null);
 let choice='C',checked=true;
 const status={focus(){},after(a){status.link=a;}},submit={},form={dataset:{siteForm:'form-aa'},reset(){},checkValidity:()=>true,
 elements:{namedItem(id){return id==='answer-0'?{value:'Made-up message'}:id==='answer-1'?{value:choice}:{checked};}},querySelector(s){return s==='[role=status]'?status:submit;}};
 const root={querySelectorAll:()=>[form]},send=()=>form.onsubmit({preventDefault(){}});set();send();assert.equal(f.sessionStorage.keys().length,0);
 assert.equal(f.a.updatePlacement(site,f.d().revision,'form-aa','home',true),'ok');set();send();assert.match(status.textContent,/choices listed/);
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
  const r=await after.fetch(req(n+'?site='+site));assert.equal(r.status,200);const html=await r.text();assert(html.includes(designScript));
  for(const [,js] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))assert(r.headers.get('content-security-policy').includes("'sha256-"+createHash('sha256').update(js).digest('base64')+"'"));
  await same(n+'?mode=sample');
 }
 let count=0;for(const n of Object.keys(assets).filter(n=>n.endsWith('.html')&&!changed.includes(n))){await same(n);count++;}
 console.log(count+' other connected routes unchanged');
});
```
