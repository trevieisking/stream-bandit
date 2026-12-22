// Disposable local CI. Exact receipt handler + form submit function; separate fictional authoring shell.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {randomUUID} from 'node:crypto';
const require=createRequire(join(process.env.REHEARSAL_DEPS,'package.json'));
const {Pool}=require('pg'),{chromium}=require('playwright');
const work=mkdtempSync(join(tmpdir(),'sol-form-receipts-')),dir='rehearsals/v11-joined-release-evidence/build-018-connection/';
const api='dist/server/site-receipts018.mjs',edit='dist/server/site-receipts-edit018.mjs',membership='dist/server/group-membership018.mjs';
const git=(...args)=>execFileSync('git',args,{cwd:work,encoding:'utf8'}).trim();
git('apply','--include='+membership,resolve(dir+'SOL-120-GROUP-MEMBERSHIP-LOCAL.patch'));
git('apply','--include='+api,'--include='+edit,'--include='+membership,resolve(dir+'SOL-120-SITE-RECEIPTS-LOCAL.patch'));
for(const [p,sha] of [[api,'d144dc65d6586324b3b8b85f50bf44010488674d'],[edit,'79efb0ce07818f692d8bae5202414a1be4de3a18'],[membership,'3fbe3376baf7d992bb220b17ba4b0b13a5a11d34']])assert.equal(git('hash-object',p),sha);
const {makeSiteReceiptsHandler,validateAnswers}=await import(pathToFileURL(join(work,api)).href);
const {authorizedRequest,GroupError,groupFailure,jsonResponse}=await import(pathToFileURL(join(work,membership)).href);
const source=readFileSync(join(work,edit),'utf8'),start=source.indexOf(' function bindForms(){'),end=source.indexOf('\n function preview(){',start);assert.ok(start>=0&&end>start);
const bind=source.slice(start,end); // exact saved client submit function, mounted in local fictional shell.
const ids={owner:'60000000-0000-4000-8000-000000000001',other:'60000000-0000-4000-8000-000000000002',visitor:'60000000-0000-4000-8000-000000000003',site:'garden-film-club',otherSite:'riverside-pictures',form:'form-abc-1'};
const tok=who=>'fictional.'+who+'.signature',schema='sol_v11_form_browser',url='postgresql://postgres:postgres@127.0.0.1:54322/postgres';assert.equal(new URL(url).hostname,'127.0.0.1');
const pool=new Pool({connectionString:url,connectionTimeoutMillis:5000,max:3});let server,browser;
const tx=async(actor,fn)=>{const c=await pool.connect();try{await c.query('begin');if(!(await c.query('select 1 from '+schema+'.actors where id=$1 and active=true',[actor])).rowCount)throw new GroupError(403);const out=await fn(c);await c.query('commit');return out;}catch(e){await c.query('rollback');throw e;}finally{c.release();}};
const one=async(c,q,args)=>{const r=await c.query(q,args);if(r.rowCount!==1)throw new GroupError(404);return r.rows[0];};
const site=async(c,id)=>one(c,'select id,owner,title from '+schema+'.sites where id=$1',[id]);
const owner=async(c,actor,id)=>{const s=await site(c,id);if(s.owner!==actor)throw new GroupError(404);return s;};
const publicSite=(s,actor)=>({id:s.id,title:s.title,description:'Fictional test site',owner:s.owner===actor});
const page=async(c,actor,v,lock=false)=>{const s=await site(c,v.site);if(v.edition==='draft'&&s.owner!==actor)throw new GroupError(404);
 const p=await one(c,'select site,slug,edition,revision,title,body from '+schema+'.pages where site=$1 and slug=$2 and edition=$3'+(lock?' for update':''),[s.id,v.page,v.edition]);const forms=(await c.query('select definition from '+schema+'.placements where site=$1 and page=$2 and edition=$3 order by form_id',[s.id,p.slug,p.edition])).rows.map(x=>x.definition);
 return {s,p,forms};
};
const store={
 contactView:(actor,id)=>tx(actor,async c=>({site:publicSite(await site(c,id),actor)})),
 pageView:(actor,v)=>tx(actor,async c=>{const {s,p,forms}=await page(c,actor,v);return {site:publicSite(s,actor),page:{slug:p.slug,edition:p.edition,revision:p.revision,title:p.title,body:p.body,forms}};}),
 inbox:(actor,id)=>tx(actor,async c=>{const s=await owner(c,actor,id),rows=(await c.query('select id,kind,content,submitted from '+schema+'.receipts where site=$1 order by submitted,id',[id])).rows;return {site:publicSite(s,actor),receipts:rows.map(x=>({id:x.id,kind:x.kind,submittedAt:x.submitted.toISOString(),...x.content}))};}),
 async submitContact(){throw new GroupError(405);}, // this slice intentionally tests only placed forms
 submitForm:(actor,v)=>tx(actor,async c=>{
  const {p,forms}=await page(c,actor,v,true);
  const old=(await c.query('select id,payload,submitted from '+schema+'.receipts where actor=$1 and request=$2',[actor,v.requestId])).rows[0];
  if(old){if(old.payload!==JSON.stringify(v))throw new GroupError(409);return {receipt:{id:old.id,submittedAt:old.submitted.toISOString()}};}
  if(p.revision!==v.revision)throw new GroupError(409);const def=forms.find(f=>f.id===v.formId);if(!def)throw new GroupError(404);
  const content={page:p.slug,pageTitle:p.title,edition:p.edition,revision:p.revision,formId:def.id,form:def.title,answers:validateAnswers(def,v.answers)};
  const row=await one(c,'insert into '+schema+'.receipts(id,site,actor,request,kind,payload,content) values($1,$2,$3,$4,\'form\',$5,$6) returning id,submitted',[randomUUID(),v.site,actor,v.requestId,JSON.stringify(v),JSON.stringify(content)]);
  return {receipt:{id:row.id,submittedAt:row.submitted.toISOString()}};
 })
};
// Separate local-only authoring/placement contract. No publication method; authoring itself never writes receipt.
const authorPath='/v11/api/test-form-authoring';
const keyMatch=(x,...k)=>Object.keys(x).sort().join(',')===k.sort().join(',');
const defView=x=>({id:x.id,revision:x.revision,title:x.title,question:x.question});
const saveDefinition=(actor,v)=>tx(actor,async c=>{
 await owner(c,actor,v.site);
 const current=(await c.query('select id,revision,title,question from '+schema+'.definitions where site=$1 and id=$2 for update',[v.site,ids.form])).rows[0];
 if(current?.title===v.title&&current?.question===v.question)return {definition:defView(current)};
 if((current?.revision??0)!==v.expectedRevision)throw new GroupError(409);
 const d=await one(c,'insert into '+schema+'.definitions values($1,$2,$3,$4,$5) on conflict(site,id) do update set revision=excluded.revision,title=excluded.title,question=excluded.question returning id,revision,title,question',[v.site,ids.form,v.expectedRevision+1,v.title,v.question]);return {definition:defView(d)};
});
const reopenDefinition=(actor,v)=>tx(actor,async c=>{await owner(c,actor,v.site);return {definition:defView(await one(c,'select id,revision,title,question from '+schema+'.definitions where site=$1 and id=$2',[v.site,ids.form]))};});
const placeDefinition=(actor,v)=>tx(actor,async c=>{
 await owner(c,actor,v.site);const d=await one(c,'select id,revision,title,question from '+schema+'.definitions where site=$1 and id=$2 for share',[v.site,v.formId]);if(d.revision!==v.definitionRevision)throw new GroupError(409);
 const p=await one(c,"select revision from "+schema+".pages where site=$1 and slug='home' and edition='draft' for update",[v.site]);if(p.revision!==v.pageRevision)throw new GroupError(409);
 const definition={id:d.id,title:d.title,fields:[{id:'answer-0',type:'long',label:d.question,help:'',required:true,options:[],url:''}]};
 await c.query("insert into "+schema+".placements(site,page,edition,form_id,definition) values($1,'home','draft',$2,$3) on conflict(site,page,edition,form_id) do update set definition=excluded.definition",[v.site,d.id,JSON.stringify(definition)]);
 await c.query("update "+schema+".pages set revision='ab-02' where site=$1 and slug='home' and edition='draft'",[v.site]);return {revision:'ab-02'};
});
const count=async table=>Number((await pool.query('select count(*) from '+schema+'.'+table)).rows[0].count);
const respond=(r,status,value,type='text/html; charset=utf-8')=>{r.writeHead(status,{'content-type':type,'cache-control':'no-store','content-security-policy':"default-src 'none'; script-src 'self'; connect-src 'self'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"});r.end(value);};
try{
 await pool.query('create schema '+schema);
 await pool.query(`create table ${schema}.actors(id uuid primary key,active boolean not null);
 create table ${schema}.sites(id text primary key,owner uuid not null references ${schema}.actors,title text not null);
 create table ${schema}.pages(site text not null references ${schema}.sites,slug text not null,edition text not null,revision text not null,title text not null,body text not null,primary key(site,slug,edition));
 create table ${schema}.definitions(site text not null references ${schema}.sites,id text not null,revision int not null,title text not null,question text not null,primary key(site,id));
 create table ${schema}.placements(site text not null,page text not null,edition text not null,form_id text not null,definition jsonb not null,primary key(site,page,edition,form_id),foreign key(site,page,edition) references ${schema}.pages(site,slug,edition),foreign key(site,form_id) references ${schema}.definitions(site,id));
 create table ${schema}.receipts(id uuid primary key,site text not null references ${schema}.sites,actor uuid not null references ${schema}.actors,request uuid not null,kind text not null,payload text not null,content jsonb not null,submitted timestamptz not null default now(),unique(actor,request));`);
 for(const who of ['owner','other','visitor'])await pool.query('insert into '+schema+'.actors values($1,true)',[ids[who]]);
 for(const [id,who,title] of [[ids.site,ids.owner,'Garden Film Club'],[ids.otherSite,ids.other,'Riverside Pictures']]){
  await pool.query('insert into '+schema+'.sites values($1,$2,$3)',[id,who,title]);
  await pool.query("insert into "+schema+".pages values($1,'home','draft','ab-01','Home','Original private draft')",[id]);
 }
 let origin,handler;
 const verifyActor=async auth=>{const who=['owner','other','visitor'].find(v=>auth==='Bearer '+tok(v));return who?{id:ids[who],active:true}:null;};
 const isVisitor=r=>r.headers.get('host')===new URL(origin).host;
 async function author(request){try{
  const {actor,value:v}=await authorizedRequest(request,{origin,path:authorPath,isVisitor,verifyActor});
  if(![ids.site,ids.otherSite].includes(v.site))throw new GroupError(400);
  let result;
  if(v.action==='save-definition'&&keyMatch(v,'action','site','expectedRevision','title','question')&&Number.isSafeInteger(v.expectedRevision)&&v.expectedRevision>=0&&typeof v.title==='string'&&v.title.trim()&&v.title.length<=70&&typeof v.question==='string'&&v.question.trim()&&v.question.length<=120)result=await saveDefinition(actor,v);
  else if(v.action==='read-definition'&&keyMatch(v,'action','site'))result=await reopenDefinition(actor,v);
  else if(v.action==='place-definition'&&keyMatch(v,'action','site','formId','definitionRevision','pageRevision')&&v.formId===ids.form&&Number.isSafeInteger(v.definitionRevision)&&v.pageRevision==='ab-01')result=await placeDefinition(actor,v);
  else throw new GroupError(400);
  return jsonResponse(200,{ok:true,...result});
 }catch(e){return groupFailure(e);}}
 server=createServer(async(req,res)=>{try{
  const u=new URL(req.url,origin);
  if(u.pathname==='/client.mjs')return respond(res,200,`const who=document.body.dataset.who,siteId=document.body.dataset.site,view=document.body.dataset.view,token='fictional.'+who+'.signature',root=document.querySelector('main'),q=(r,s)=>r.querySelector(s),text=(v,max)=>typeof v==='string'?v.trim().slice(0,max):'',answerTypes=new Set(['short','long','email','tel','number','date','select','radio','checkbox']);let site,page,definition,revision=0;
  const status=document.querySelector('#status'),active=()=>!document.hidden,receiptOk=r=>typeof r?.id==='string'&&Number.isFinite(Date.parse(r.submittedAt));
  async function call(path,body){try{const r=await fetch(path,{method:'POST',headers:{authorization:'Bearer '+token,'content-type':'application/json'},body:JSON.stringify(body),credentials:'same-origin',cache:'no-store'});if(!r.ok)return null;return await r.json();}catch{return null;}}
  const author=body=>call('/v11/api/test-form-authoring',{site:siteId,...body}),send=body=>call('/v11/api/site-receipts',body);
  ${bind}
  const element=(tag,t)=>{const e=document.createElement(tag);e.textContent=t;return e;};
  if(view==='studio'){
   const title=document.querySelector('#title'),question=document.querySelector('#question'),place=document.querySelector('#place'),editor=document.querySelector('#editor');
   document.querySelector('#save').onclick=async()=>{const d=await author({action:'save-definition',expectedRevision:revision,title:title.value,question:question.value});if(!d){status.textContent='Definition not saved.';return;}definition=d.definition;revision=definition.revision;status.textContent='Definition saved. No response or placement created.';};
   document.querySelector('#close').onclick=()=>{title.value='';question.value='';definition=null;revision=0;editor.hidden=true;place.disabled=true;status.textContent='Definition closed.';};
   document.querySelector('#reopen').onclick=async()=>{const d=await author({action:'read-definition'});if(!d){status.textContent='Definition unavailable.';return;}definition=d.definition;revision=definition.revision;title.value=definition.title;question.value=definition.question;editor.hidden=false;place.disabled=false;status.textContent='Saved definition reopened.';};
   place.onclick=async()=>{if(!definition)return;const d=await author({action:'place-definition',formId:definition.id,definitionRevision:definition.revision,pageRevision:'ab-01'});status.textContent=d?'Form placed on private draft. No response sent.':'Placement denied.';};
  }else if(view==='preview'){
   const d=await send({action:'page-view',site:siteId,page:'home',edition:'draft'});if(!d){status.textContent='Draft unavailable.';}else{site=d.site;page=d.page;for(const def of page.forms){const form=document.createElement('form');form.dataset.siteForm=def.id;const h=element('h3',def.title),label=element('label',def.fields[0].label+' '),area=document.createElement('textarea');area.name=def.fields[0].id;area.required=true;label.append(area);const button=element('button','Send test response');button.type='submit';const out=element('p','');out.setAttribute('role','status');out.tabIndex=-1;form.append(h,label,button,out);root.append(form);}bindForms();status.textContent='Private draft preview. No receipt sent.';}
  }else if(view==='inbox'){
   const d=await send({action:'inbox',site:siteId});if(!d){status.textContent='Inbox unavailable.';}else{status.textContent='Owner inbox loaded.';for(const r of d.receipts){const card=document.createElement('article');card.append(element('h3',r.form),element('p',r.submittedAt));for(const a of r.answers)card.append(element('p',a.label+': '+a.value));root.append(card);}}
  }
  `,'text/javascript; charset=utf-8');
  if(['/studio','/preview','/inbox'].includes(u.pathname)){
   const who=u.searchParams.get('as'),site=u.searchParams.get('site');if(!['owner','other','visitor'].includes(who)||![ids.site,ids.otherSite].includes(site))return respond(res,404,'Not found');const view=u.pathname.slice(1);
   const controls=view==='studio'?'<div id="editor"><label>Form title <input id="title"></label><label>Question <input id="question"></label><button id="save">Save definition</button></div><button id="close">Close definition</button><button id="reopen">Reopen definition</button><button id="place" disabled>Place form on draft page</button>':'';
   return respond(res,200,'<!doctype html><html><head><meta charset="utf-8"><title>Local form rehearsal</title></head><body data-view="'+view+'" data-who="'+who+'" data-site="'+site+'"><p id="status"></p><main>'+controls+'</main><script type="module" src="/client.mjs"></script></body></html>');
  }
  if(['/v11/api/site-receipts',authorPath].includes(u.pathname)){const chunks=[];let len=0;for await(const chunk of req){len+=chunk.length;if(len>320000)return respond(res,413,'Too large');chunks.push(chunk);}const request=new Request(origin+req.url,{method:req.method,headers:req.headers,body:Buffer.concat(chunks)});const r=await (u.pathname===authorPath?author(request):handler(request));res.writeHead(r.status,Object.fromEntries(r.headers));return res.end(await r.text());}
  return respond(res,404,'Not found');
 }catch{return respond(res,500,'Local test error');}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));origin='http://127.0.0.1:'+server.address().port;
 handler=makeSiteReceiptsHandler({origin,isVisitor,isolated:{mode:'disposable-local',enableReceipts:true,store,verifyActor}});assert.ok(handler);
 browser=await chromium.launch({headless:true});const a=await browser.newContext(),b=await browser.newContext(),c=await browser.newContext();for(const ctx of [a,b,c])await ctx.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());const p=await a.newPage(),other=await b.newPage(),visitor=await c.newPage();
 const go=(p,name,who,site=ids.site)=>p.goto(origin+'/'+name+'?as='+who+'&site='+site),click=(p,name)=>p.getByRole('button',{name,exact:true}).click(),wait=(p,t)=>p.getByText(t,{exact:true}).waitFor();
 const title='Fictional feedback form',question='What worked?',answer='The sample preview worked.';
 await go(p,'studio','owner');await p.getByLabel('Form title').fill(title);await p.getByLabel('Question').fill(question);await click(p,'Save definition');await wait(p,'Definition saved. No response or placement created.');
 assert.equal(await count('definitions'),1);assert.equal(await count('placements'),0);assert.equal(await count('receipts'),0);
 await click(p,'Close definition');await wait(p,'Definition closed.');await p.reload();await click(p,'Reopen definition');await wait(p,'Saved definition reopened.');
 assert.equal(await p.getByLabel('Form title').inputValue(),title);assert.equal(await p.getByLabel('Question').inputValue(),question);assert.equal(await count('placements'),0);
 await click(p,'Place form on draft page');await wait(p,'Form placed on private draft. No response sent.');assert.equal(await count('placements'),1);assert.equal(await count('receipts'),0);
 await go(p,'preview','owner');await wait(p,'Private draft preview. No receipt sent.');await wait(p,title);assert.equal(await count('receipts'),0);
 await p.getByLabel(question).fill(answer);let dropped=false;await p.route('**/v11/api/site-receipts',async r=>{if(r.request().postDataJSON().action==='form-submit'&&!dropped){const response=await r.fetch();assert.equal(response.status(),200);dropped=true;await r.abort();}else await r.continue();});
 await click(p,'Send test response');await p.getByText('Receipt not confirmed.',{exact:false}).waitFor();assert.equal(await count('receipts'),1);
 await click(p,'Send test response');await wait(p,'Test response saved to this site’s isolated inbox. No email sent.');assert.equal(await count('receipts'),1);
 await go(p,'inbox','owner');await wait(p,'Owner inbox loaded.');await wait(p,title);await wait(p,question+': '+answer);
 const row=(await pool.query('select site,content,submitted from '+schema+'.receipts')).rows[0];assert.equal(row.site,ids.site);assert.equal(row.content.edition,'draft');assert.deepEqual(row.content.answers,[{id:'answer-0',label:question,type:'long',value:answer}]);assert.ok(row.submitted instanceof Date);
 await go(other,'inbox','other');await wait(other,'Inbox unavailable.');assert.equal(await other.getByText(answer,{exact:false}).count(),0);
 for(const action of [{action:'read-definition'},{action:'save-definition',expectedRevision:1,title:'Wrong owner',question:'Wrong question'},{action:'place-definition',formId:ids.form,definitionRevision:1,pageRevision:'ab-01'}]){const denied=await other.evaluate(async ({site,action})=>{const r=await fetch('/v11/api/test-form-authoring',{method:'POST',headers:{authorization:'Bearer fictional.other.signature','content-type':'application/json'},body:JSON.stringify({site,...action})});return r.status;},{site:ids.site,action});assert.equal(denied,404);}
 await go(other,'inbox','other',ids.otherSite);await wait(other,'Owner inbox loaded.');assert.equal(await other.getByText(answer,{exact:false}).count(),0);
 await go(visitor,'inbox','visitor');await wait(visitor,'Inbox unavailable.');await go(visitor,'preview','visitor');await wait(visitor,'Draft unavailable.');
 assert.equal(await count('receipts'),1);assert.equal(await count('definitions'),1);assert.equal(await count('placements'),1);
 assert.equal(Number((await pool.query("select count(*) from "+schema+".pages where edition='published'")).rows[0].count),0);
 assert.equal((await pool.query("select body from "+schema+".pages where site=$1 and slug='home' and edition='draft'",[ids.site])).rows[0].body,'Original private draft');
 console.log('PASS: exact receipt handler and placed-form submit function in Chromium + disposable Supabase PostgreSQL; fictional definition save/close/reload/reopen then placement, zero receipts before explicit submit, lost-response retry one receipt, correct owner inbox, other creator and visitor denied, no publication or email.');
}finally{await browser?.close();if(server)await new Promise(r=>server.close(r));await pool.query('drop schema if exists '+schema+' cascade').catch(()=>{});await pool.end();rmSync(work,{recursive:true,force:true});}
