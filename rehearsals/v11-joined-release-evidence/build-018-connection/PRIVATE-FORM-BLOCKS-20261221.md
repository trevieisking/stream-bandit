# V11 Form blocks and draft form deletion

Owner-only Builder Preview snapshot 61, source `da8ff91607605f992972d979add5c3720e106f8a`, deployment `appgdep_6b299ff52974819188598a5be940570c`, verified by native readback. Preview rollback: snapshot 60 `34e035e01d328c4b025efa76e674caf8aff795c0`; use its UI read-only for old-shape work, not to edit new Form blocks. No live release.

Website Builder page-edit dialog → Block type: Form → Add block → choose saved form → Save draft page. Home has an Edit Home blocks entry into the same dialog. The form renders where the block sits. Remove the block to remove placement from that page only. My Forms → Delete form opens a confirmation and removes that template and its blocks from the current site draft only, preserving earlier sample release snapshots and saved receipts. Snapshot 60 placements are carried into the block list on draft read; they are not recreated after an explicit removal. No user form was deleted during this work. Authorised site and revision are checked before a draft save or delete. Test answers remain same-tab, fictional and not public.

Five fixture groups passed, including old placements, block order, independent removal, exact submit, delete safety, ownership and stale revisions. Guest guards/CSP verified on the three affected routes; 19 others and sample modes unchanged. Owner browser acceptance not run.

Reproduce: clean snapshot 60 `dist` under `baseline/dist`; generate candidate with `node build.mjs /path/to/candidate/dist/server`; run `CANDIDATE=/path/to/candidate/dist/server node --test block.test.mjs`.

### build.mjs
```js
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {Script} from 'node:vm';
const dir=resolve(process.argv[2]),file=n=>dir+'/'+n;
const {designScript}=await import(pathToFileURL(file('form-placement-designer.mjs')));
function swap(s,a,b){if(s.split(a).length!==2)throw Error(a);return s.replace(a,()=>b);}
let s=designScript;
function replace(a,b){s=swap(s,a,b);}
const start=s.indexOf('function placementPanel('),end=s.indexOf('function bindDesigner(',start);
s=s.slice(0,start)+s.slice(end);
const prevStart=s.indexOf('const pagesOf='),prevEnd=s.indexOf('function siteForms(',prevStart);
const options=s.slice(s.indexOf('const optionsOf=',prevStart),s.indexOf('function updatePlacement(',prevStart));
s=s.slice(0,prevStart)+options+s.slice(prevEnd);
replace("data-edit-form=\"'+escape(f.id)+'\" aria-label=\"Edit form '+escape(f.title)+'\">Edit form</button></li>","data-edit-form=\"'+escape(f.id)+'\" aria-label=\"Edit form '+escape(f.title)+'\">Edit form</button> <button type=\"button\" class=\"action\" data-delete-form=\"'+escape(f.id)+'\" aria-label=\"Delete form '+escape(f.title)+'\">Delete form</button></li>");
replace("</form></dialog></section>';\nfunction bindDesigner","</form></dialog><dialog id=\"deleteFormDialog\" aria-labelledby=\"deleteFormTitle\"><div class=\"sidefield\"><h3 id=\"deleteFormTitle\">Delete form?</h3><p id=\"deleteFormMessage\"></p><p role=\"alert\" id=\"deleteFormError\"></p><div class=\"actions\"><button type=\"button\" class=\"action\" id=\"cancelDeleteForm\">Cancel</button><button type=\"button\" class=\"action primary\" id=\"confirmDeleteForm\">Delete form</button></div></div></dialog></section>';\nfunction bindDesigner");
replace("Choose Place a saved form to add it to a page.","Open a page and use Add block → Form to place it.");
replace("+pageManager(d)+formDesigner(d)+placementPanel(d)+releasePanel","+pageManager(d)+formDesigner(d)+releasePanel");
const a=s.indexOf(" function setPlacement("),b=s.indexOf(" const report=",a);
s=s.slice(0,a)+` const deleteDialog=q(root,'#deleteFormDialog'),deleteMessage=q(root,'#deleteFormMessage'),deleteError=q(root,'#deleteFormError');let deleteTarget=null,deleteTrigger=null;
 for(const control of root.querySelectorAll('[data-delete-form]'))control.onclick=()=>{
  const target=d.forms.find(f=>f.id===control.dataset.deleteForm);if(!target)return;
  deleteTarget=target.id;deleteTrigger=control;deleteError.textContent='';
  deleteMessage.textContent='Delete “'+target.title+'” from My Forms and remove it from all draft pages? Existing responses and saved releases stay as they are.';
  deleteDialog.showModal();q(root,'#cancelDeleteForm').focus();
 };
 deleteDialog.addEventListener('close',()=>deleteTrigger?.focus());
 q(root,'#cancelDeleteForm').onclick=()=>deleteDialog.close();
 q(root,'#confirmDeleteForm').onclick=()=>{
  const result=deleteDraftForm(s.id,d.revision,deleteTarget);
  if(result!=='ok'){deleteError.textContent=result==='stale'?'The draft changed. Reopen it before deleting.':'The form was not deleted.';return;}
  deleteDialog.close();refreshForms('Form deleted from this draft. Existing responses were kept.','#formDesignerStatus');
 };
`+s.slice(b);
replace("const pageRecord=d=>({title:d.title,description:d.description,nav:d.nav,theme:d.theme,pages:d.pages,brand:d.brand,forms:d.forms,revision:d.revision});",`function withFormBlocks(v){
 const forms=siteForms(v.forms),pages=Array.isArray(v.pages)?v.pages:[];
 const migrate=(slug,items)=>{
  const blocks=Array.isArray(items)?items:[];
  if(v.formBlocksV1===true)return blocks;
  return [...blocks,...forms.filter(f=>f.pages.includes(slug)&&!blocks.some(b=>b?.type==='form'&&b.value===f.id)).map(f=>({type:'form',value:f.id}))];
 };
 return {...v,forms,pages:pages.map(p=>({...p,blocks:migrate(p.slug,p.blocks)})),homeBlocks:migrate('home',v.homeBlocks),formBlocksV1:true};
}
function formBlocksFor(d,slug){return allBlocks(slug==='home'?d.homeBlocks:d.pages.find(p=>p.slug===slug)?.blocks);}
function placedDefinition(d,id,slug){return formBlocksFor(d,slug).some(b=>b.type==='form'&&b.value===id)?d.forms.find(f=>f.id===id):undefined;}
function deleteDraftForm(site,expected,id){
 const s=own(site);if(!s)return 'denied';
 const d=draft(s);if(d.revision!==expected)return 'stale';
 if(!d.forms.some(f=>f.id===id))return 'missing';
 const strip=blocks=>allBlocks(blocks).filter(b=>b.type!=='form'||b.value!==id);
 const next={...pageRecord(d),forms:d.forms.filter(f=>f.id!==id),homeBlocks:strip(d.homeBlocks),pages:d.pages.map(p=>({...p,blocks:strip(p.blocks)})),revision:revision()};
 return write('draft:'+site,next)?'ok':'failed';
}
const pageRecord=d=>({title:d.title,description:d.description,nav:d.nav,theme:d.theme,pages:d.pages,homeBlocks:d.homeBlocks,formBlocksV1:true,brand:d.brand,forms:d.forms,revision:d.revision});`);
replace("pages:d.pages??[],forms:siteForms(d.forms)};};","...withFormBlocks({pages:d.pages,forms:d.forms,homeBlocks:d.homeBlocks,formBlocksV1:d.formBlocksV1})};};");
replace("pages:d.pages,forms:d.forms,revision:next","pages:d.pages,homeBlocks:d.homeBlocks,formBlocksV1:true,forms:d.forms,revision:next");
replace("const v=version.draft,d={...site,...v,nav:safePlacement(v.nav,site.nav),theme:safeTheme(v.theme),brand:cleanBrand(v.brand),forms:siteForms(v.forms)};","const v=version.draft,d={...site,...withFormBlocks(v),nav:safePlacement(v.nav,site.nav),theme:safeTheme(v.theme),brand:cleanBrand(v.brand)};");
replace("return d.forms.filter(f=>f.pages.includes(slug)).map(f=>","return d.forms.filter(f=>placedDefinition(d,f.id,slug)).map(f=>");
replace("function placedForms(d,slug,published){\n return d.forms.filter(f=>placedDefinition(d,f.id,slug)).map(f=>","function placedForms(d,slug,published,id){\n return d.forms.filter(f=>f.id===id&&placedDefinition(d,f.id,slug)).map(f=>");
replace("latest.forms.find(f=>f.id===def.id&&f.pages.includes(currentPage))","placedDefinition(latest,def.id,currentPage)");
replace("d.forms.find(f=>f.id===form.dataset.siteForm&&f.pages.includes(currentPage))","placedDefinition(d,form.dataset.siteForm,currentPage)");
replace("host:'Contact the host link',video:","host:'Contact the host link',form:'Form',video:");
replace("const tidyBlocks=items=>(Array.isArray(items)?items:[]).slice(0,10).filter(x=>x&&Object.hasOwn(blockLabels,x.type)).map(x=>({type:x.type,value:text(x.value,450)}));",`const allBlocks=items=>(Array.isArray(items)?items:[]).slice(0,20).filter(x=>x&&Object.hasOwn(blockLabels,x.type)).map(x=>({type:x.type,value:text(x.value,450)}));
const tidyBlocks=allBlocks;
function validFormBlocks(blocks,d){const ids=blocks.filter(b=>b.type==='form').map(b=>b.value);return ids.length===new Set(ids).size&&ids.every(id=>d.forms.some(f=>f.id===id));}`);
replace("function savePages(pages,message,focus,errorNode){","function savePages(pages,message,focus,errorNode,homeBlocks){");
replace("  if(!write('draft:'+s.id,{...pageRecord(latest),pages,revision:revision()}))","  if(!write('draft:'+s.id,{...pageRecord(latest),pages,homeBlocks:homeBlocks??latest.homeBlocks,revision:revision()}))");
replace("+'</p>':'')+\n   (['heading','text'].includes(block.type)?",`+'</p>':'')+
   (block.type==='form'?'<label>Saved form <select data-block-form="'+i+'" required><option value="">Choose from My Forms</option>'+d.forms.map(f=>'<option value="'+escape(f.id)+'" '+(f.id===block.value?'selected':'')+'>'+escape(f.title)+'</option>').join('')+'</select></label>'+(!d.forms.length?'<p class="muted">Create a form in My Forms first.</p>':''):'')+
   (['heading','text'].includes(block.type)?`);
replace("form.dataset.edit=page?.slug??'';","form.dataset.edit=page?.slug??'';const isHome=page?.slug==='home';for(const id of ['pageTitle','pageTemplate','pageBody','pageInMenu']){const input=q(root,'#'+id);input.closest('label').hidden=isHome;input.disabled=isHome;}");
replace("q(root,'#pageEditorTitle').textContent=page?'Edit draft page':'Add a page';","q(root,'#pageEditorTitle').textContent=isHome?'Edit Home blocks':page?'Edit draft page':'Add a page';");
replace("dialog.showModal();q(root,'#pageTitle').focus();","dialog.showModal();q(root,isHome?'#blockType':'#pageTitle').focus();");
replace(" q(root,'#pageCancel').onclick=()=>dialog.close();"," q(root,'#pageCancel').onclick=()=>dialog.close();\n q(root,'#edit-home').onclick=e=>openEditor({slug:'home',title:d.title,blocks:d.homeBlocks},e.currentTarget);");
replace("q(root,'[data-block-text=\"'+(blocks.length-1)+'\"]')?.focus();","q(root,'[data-block-'+(type==='form'?'form':'text')+'=\"'+(blocks.length-1)+'\"]')?.focus();");
replace(" q(root,'#draftBlocks').oninput=e=>{const i=Number(e.target.dataset.blockText);if(Number.isInteger(i)&&blocks[i])blocks[i].value=e.target.value};"," q(root,'#draftBlocks').oninput=e=>{const i=Number(e.target.dataset.blockText??e.target.dataset.blockForm);if(Number.isInteger(i)&&blocks[i])blocks[i].value=e.target.value};");
replace("  const slug=existing||title.toLowerCase()",`  if(!validFormBlocks(blocks,d)){status.textContent='Choose a saved form for each Form block. Use each form once per page.';return;}
  if(blocks.some(b=>isLibraryBlock(b.type)&&!ownReference(b.type,b.value,s.id))){status.textContent='Remove unavailable Library items before saving.';return;}
  if(existing==='home'){savePages(d.pages,'Home blocks saved in the draft. Nothing published.','#edit-home',status,tidyBlocks(blocks));return;}
  const slug=existing||title.toLowerCase()`);
replace("Choose what appears in the site menu.</p><ol class=\"page-order\">","Choose what appears in the site menu.</p><div class=\"actions\"><button type=\"button\" class=\"action\" id=\"edit-home\">Edit Home blocks</button><a class=\"button\" href=\"'+pageLink(d.id,'home')+'\">Preview Home</a></div><ol class=\"page-order\">");
replace("function pageBlocks(page,site,interactive){","function pageBlocks(page,site,interactive,d,published){");
replace("  divider:()=>'<hr class=\"page-divider\">',","  divider:()=>'<hr class=\"page-divider\">',\n  form:()=>interactive||published?placedForms(d,page.slug,published,block.value):'',");
replace("<p>'+escape(d.description)+'</p>':page?","<p>'+escape(d.description)+'</p>'+pageBlocks({slug:'home',blocks:d.homeBlocks},d.id,interactive,d,publicView):page?");
replace("+pageBlocks(page,d.id,interactive):","+pageBlocks(page,d.id,interactive,d,publicView):");
replace("+copy+(interactive||publicView?placedForms(d,slug,publicView):'')+"," +copy+");
new Script(s);
const hash="'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
fs.writeFileSync(file('form-block-placement.mjs'),`export const blockScript=${JSON.stringify(s)};\nexport const blockHash=${JSON.stringify(hash)};\n`);
let c=fs.readFileSync(file('connected018.mjs'),'utf8');
c=swap(c,"import {designScript,designHash} from './form-placement-designer.mjs';","import {blockScript,blockHash} from './form-block-placement.mjs';");
c=swap(c,"testReceiptView?designScript:builderScript","testReceiptView?blockScript:builderScript");
c=swap(c,"testReceiptView?designHash:builderHashAfter","testReceiptView?blockHash:builderHashAfter");
fs.writeFileSync(file('connected018.mjs'),c);
```

### block.test.mjs
```js
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createHash,webcrypto} from 'node:crypto';
import {runInNewContext,Script} from 'node:vm';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const dir=resolve(process.env.CANDIDATE),imp=(root,name)=>import(pathToFileURL(root+'/'+name));
const {blockScript}=await imp(dir,'form-block-placement.mjs');new Script(blockScript);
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
 const source=blockScript.replace('window.StreamBanditV11BuilderFixture={render};','window.StreamBanditV11BuilderFixture={render,own,draft,siteForms,placedForms,pageManager,siteSurface,bindDesigner,validFormBlocks,pageRecord,deleteDraftForm,bindPlacedForms,readPreviewReceipts};');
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
  const r=await after.fetch(req(n+'?site='+site));assert.equal(r.status,200);const html=await r.text();assert(html.includes(blockScript));
  for(const [,js] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))assert(r.headers.get('content-security-policy').includes("'sha256-"+createHash('sha256').update(js).digest('base64')+"'"));
  await same(n+'?mode=sample');
 }
 let count=0;for(const n of Object.keys(assets).filter(n=>n.endsWith('.html')&&!changed.includes(n))){await same(n);count++;}
 console.log(count+' other connected routes unchanged');
});
```
