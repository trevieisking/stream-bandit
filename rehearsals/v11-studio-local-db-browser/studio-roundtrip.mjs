// Disposable local CI only. Exact published placement functions, fictional browser shell.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
const require=createRequire(join(process.env.REHEARSAL_DEPS,'package.json'));
const {Pool}=require('pg'),{chromium}=require('playwright');
const work=mkdtempSync(join(tmpdir(),'sol-placement-')),dir='rehearsals/v11-joined-release-evidence/build-018-connection/';
const api='dist/server/group-placement018.mjs',edit='dist/server/group-placement-edit018.mjs',membership='dist/server/group-membership018.mjs';
const git=(...args)=>execFileSync('git',args,{cwd:work,encoding:'utf8'}).trim();
git('apply','--include='+membership,resolve(dir+'SOL-120-GROUP-MEMBERSHIP-LOCAL.patch'));
git('apply','--include='+api,'--include='+edit,resolve(dir+'SOL-120-STUDIO-GROUP-PLACEMENT-LOCAL.patch'));
for(const [p,sha] of [[membership,'c60b25ad9081deea499b37e1240ae74b6dea30c9'],[api,'63d0c800bc58e6c56b6abd8ca8fab1714b5b473a'],[edit,'92ba4458f1730c22fb64b3395196d098d67f15f6']])assert.equal(git('hash-object',p),sha);
const {makePlacementHandler}=await import(pathToFileURL(join(work,api)).href),{GroupError}=await import(pathToFileURL(join(work,membership)).href);
const source=readFileSync(join(work,edit),'utf8'),start=source.indexOf('export async function isolatedGroupRead('),end=source.indexOf('\nconst a=',start);assert.ok(start>=0&&end>start);
const ui=source.slice(start,end);
const ids={owner:'10000000-0000-4000-8000-000000000001',other:'10000000-0000-4000-8000-000000000002',page:'40000000-0000-4000-8000-000000000001',otherPage:'40000000-0000-4000-8000-000000000002',publishedPage:'40000000-0000-4000-8000-000000000003',playlist:'30000000-0000-4000-8000-000000000001',collection:'30000000-0000-4000-8000-000000000002',channel:'30000000-0000-4000-8000-000000000003',foreign:'30000000-0000-4000-8000-000000000004',video:'20000000-0000-4000-8000-000000000001',privateVideo:'20000000-0000-4000-8000-000000000002'};
const refs=['channel','playlist','collection'].map(type=>({type,id:ids[type]}));
const token=who=>'fictional.'+who+'.signature',schema='sol_v11_placement_browser',url='postgresql://postgres:postgres@127.0.0.1:54322/postgres';assert.equal(new URL(url).hostname,'127.0.0.1');
const pool=new Pool({connectionString:url,connectionTimeoutMillis:5000,max:3});let server,browser;
const tx=async(actor,fn)=>{const c=await pool.connect();try{await c.query('begin');if(!(await c.query('select 1 from '+schema+'.actors where id=$1 and active=true',[actor])).rowCount)throw new GroupError(403);const out=await fn(c);await c.query('commit');return out;}catch(e){await c.query('rollback');throw e;}finally{c.release();}};
const read=async(c,actor,id)=>{const p=await c.query("select revision from "+schema+".pages where id=$1 and owner=$2 and status='draft' for update",[id,actor]);if(p.rowCount!==1)throw new GroupError(404);const b=await c.query('select type,group_id as id from '+schema+'.placement where page=$1 order by position',[id]);return {revision:p.rows[0].revision,blocks:b.rows};};
const store={
 listDraftPages:actor=>tx(actor,async c=>(await c.query("select id,title from "+schema+".pages where owner=$1 and status='draft' order by title,id",[actor])).rows),
 readPlacement:(actor,id)=>tx(actor,c=>read(c,actor,id)),
 listGroups:(actor,type)=>tx(actor,async c=>{
  const groups=(await c.query('select type,id,title from '+schema+'.groups where owner=$1 and type=$2 order by title,id',[actor,type])).rows;
  for(const g of groups)g.movies=(await c.query("select v.id,v.title from "+schema+".memberships m join "+schema+".videos v on v.id=m.video where m.type=$1 and m.group_id=$2 and v.owner=$3 and v.state='published' and v.visibility='public' order by v.title,v.id",[type,g.id,actor])).rows;return groups;
 }),
 replacePlacement:(actor,id,rev,blocks)=>tx(actor,async c=>{
  const before=await read(c,actor,id);
  for(const ref of blocks)if(!(await c.query('select 1 from '+schema+'.groups where type=$1 and id=$2 and owner=$3 for share',[ref.type,ref.id,actor])).rowCount)throw new GroupError(403);
  if(JSON.stringify(before.blocks.map(x=>x.type+':'+x.id))===JSON.stringify(blocks.map(x=>x.type+':'+x.id)))return before;
  if(rev!==before.revision)throw new GroupError(409);
  await c.query('delete from '+schema+'.placement where page=$1',[id]);
  for(let i=0;i<blocks.length;i++)await c.query('insert into '+schema+'.placement values($1,$2,$3,$4)',[id,i,blocks[i].type,blocks[i].id]);
  await c.query('update '+schema+'.pages set revision=revision+1 where id=$1',[id]);return read(c,actor,id);
 })
};
const state=async()=>({page:(await pool.query('select revision,status,body from '+schema+'.pages where id=$1',[ids.page])).rows[0],blocks:(await pool.query('select type,group_id as id from '+schema+'.placement where page=$1 order by position',[ids.page])).rows});
const respond=(res,status,value,type='text/html; charset=utf-8')=>{res.writeHead(status,{'content-type':type,'cache-control':'no-store','content-security-policy':"default-src 'none'; script-src 'self'; connect-src 'self'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"});res.end(value);};
try{
 await pool.query('create schema '+schema);
 await pool.query(`create table ${schema}.actors(id uuid primary key,active boolean not null);
 create table ${schema}.pages(id uuid primary key,owner uuid not null references ${schema}.actors,title text not null,status text not null,body text not null,revision integer not null default 0);
 create table ${schema}.groups(type text not null,id uuid not null,owner uuid not null references ${schema}.actors,title text not null,primary key(type,id));
 create table ${schema}.videos(id uuid primary key,owner uuid not null references ${schema}.actors,title text not null,visibility text not null,state text not null);
 create table ${schema}.memberships(video uuid not null references ${schema}.videos,type text not null,group_id uuid not null,primary key(video,type,group_id),foreign key(type,group_id) references ${schema}.groups(type,id));
 create table ${schema}.placement(page uuid not null references ${schema}.pages,position integer not null,type text not null,group_id uuid not null,primary key(page,position),unique(page,type,group_id),foreign key(type,group_id) references ${schema}.groups(type,id));`);
 for(const who of ['owner','other'])await pool.query('insert into '+schema+'.actors values($1,true)',[ids[who]]);
 for(const [id,owner,title,status,body] of [[ids.page,ids.owner,'Rehearsal draft','draft','Original private layout'],[ids.otherPage,ids.other,'Other draft','draft','Other layout'],[ids.publishedPage,ids.owner,'Published sample','published','Published layout']])await pool.query('insert into '+schema+'.pages(id,owner,title,status,body) values($1,$2,$3,$4,$5)',[id,owner,title,status,body]);
 for(const t of ['playlist','collection','channel'])await pool.query('insert into '+schema+'.groups values($1,$2,$3,$4)',[t,ids[t],ids.owner,'Rehearsal '+t]);
 await pool.query('insert into '+schema+'.groups values($1,$2,$3,$4)',['playlist',ids.foreign,ids.other,'Other playlist']);
 await pool.query('insert into '+schema+'.videos values($1,$2,$3,$4,$5),($6,$2,$7,$8,$9)',[ids.video,ids.owner,'Published fictional film','public','published',ids.privateVideo,'Private fictional film','private','saved']);
 for(const t of ['playlist','collection','channel'])for(const v of [ids.video,ids.privateVideo])await pool.query('insert into '+schema+'.memberships values($1,$2,$3)',[v,t,ids[t]]);
 let origin,handler;
 server=createServer(async(req,res)=>{try{
  const u=new URL(req.url,origin);
  if(u.pathname==='/placement.mjs')return respond(res,200,ui,'text/javascript; charset=utf-8');
  if(u.pathname==='/studio.mjs')return respond(res,200,`import{mountDurableGroupPlacement,isolatedGroupRead}from'/placement.mjs';const session={token:'fictional.'+document.body.dataset.who+'.signature',until:Date.now()+600000};let blocks=[],panel;const refs=${JSON.stringify(refs)};
  const validateGroupRefs=xs=>{if(!Array.isArray(xs)||xs.length>12||xs.some(x=>!['playlist','collection','channel'].includes(x.type)||typeof x.id!=='string'))throw Error('Invalid refs');return xs.map(({type,id})=>({type,id}));};
  const draw=()=>{document.querySelector('#ordered').textContent=blocks.map(x=>x.type).join(', ');};
  document.querySelector('#open').onclick=()=>{panel=document.createElement('section');document.querySelector('#tool').replaceChildren(panel);blocks=[];draw();mountDurableGroupPlacement({panel,ensure:async()=>session,live:()=>panel.isConnected&&!document.hidden,getBlocks:()=>blocks,applyBlocks:xs=>{blocks=validateGroupRefs(xs);draw();},validateGroupRefs});};
  document.querySelector('#close').onclick=()=>{document.querySelector('#tool').replaceChildren();blocks=[];draw();};
  document.querySelector('#add').onclick=()=>{blocks=refs;draw();};document.querySelector('#clear').onclick=()=>{blocks=[];draw();};
  document.querySelector('#reverse').onclick=()=>{blocks=[...blocks].reverse();draw();};
  document.querySelector('#preview').onclick=async()=>{const groups=await isolatedGroupRead('channel',()=>session);document.querySelector('#preview-result').textContent=groups.flatMap(g=>g.movies.map(v=>v.title)).join(', ');};
  `,'text/javascript; charset=utf-8');
  if(u.pathname==='/studio'){const who=u.searchParams.get('as');if(!['owner','other'].includes(who))return respond(res,404,'Not found');return respond(res,200,'<!doctype html><html><head><meta charset="utf-8"><title>Local Studio placement</title></head><body data-who="'+who+'"><button id="open">Open Studio Groups</button><button id="close">Close Studio Groups</button><button id="add">Add ordered groups</button><button id="reverse">Reverse order</button><button id="clear">Remove groups</button><button id="preview">Preview channel</button><p id="ordered"></p><p id="preview-result"></p><section id="tool"></section><script type="module" src="/studio.mjs"></script></body></html>');}
  if(u.pathname==='/v11/api/group-placement'){const chunks=[];let len=0;for await(const chunk of req){len+=chunk.length;if(len>20000)return respond(res,413,'Too large');chunks.push(chunk);}const r=await handler(new Request(origin+req.url,{method:req.method,headers:req.headers,body:Buffer.concat(chunks)}));res.writeHead(r.status,Object.fromEntries(r.headers));return res.end(await r.text());}
  return respond(res,404,'Not found');
 }catch{return respond(res,500,'Local test error');}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));origin='http://127.0.0.1:'+server.address().port;
 handler=makePlacementHandler({origin,isVisitor:r=>r.headers.get('host')===new URL(origin).host,isolated:{mode:'disposable-local',enablePlacement:true,store,verifyActor:async auth=>{const who=['owner','other'].find(v=>auth==='Bearer '+token(v));return who?{id:ids[who],active:true}:null;}}});assert.ok(handler);
 browser=await chromium.launch({headless:true});const a=await browser.newContext(),b=await browser.newContext();
 for(const ctx of [a,b])await ctx.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
 const p=await a.newPage(),other=await b.newPage();
 const click=(p,name)=>p.getByRole('button',{name,exact:true}).click();
 const open=async p=>{await click(p,'Open Studio Groups');await click(p,'List my draft pages');await p.getByText('Select a draft page, then open its saved placement.',{exact:true}).waitFor();await p.getByRole('combobox').selectOption(ids.page);await click(p,'Open saved group placement');await p.getByText('Opened the saved group placement. Nothing was published.',{exact:true}).waitFor();};
 const readOrder=async p=>p.locator('#ordered').textContent();
 await p.goto(origin+'/studio?as=owner');await open(p);assert.equal(await readOrder(p),'');
 await click(p,'Preview channel');await p.getByText('Published fictional film',{exact:true}).waitFor();assert.equal(await p.locator('#preview-result').textContent(),'Published fictional film');assert.deepEqual((await state()).blocks,[]);
 await click(p,'Add ordered groups');assert.equal(await readOrder(p),'channel, playlist, collection');
 let dropped=false;await p.route('**/v11/api/group-placement',async r=>{if(r.request().postDataJSON().action==='save'&&!dropped){const response=await r.fetch();assert.equal(response.status(),200);dropped=true;await r.abort();}else await r.continue();});
 await click(p,'Save to draft page');await p.getByText('Could not confirm the request. Nothing was published.',{exact:true}).waitFor();assert.deepEqual(await state(),{page:{revision:1,status:'draft',body:'Original private layout'},blocks:refs});
 await click(p,'Save to draft page');await p.getByText('Saved ordered groups to this private draft page. Nothing was published.',{exact:true}).waitFor();assert.deepEqual(await state(),{page:{revision:1,status:'draft',body:'Original private layout'},blocks:refs});
 await click(p,'Close Studio Groups');await open(p);assert.equal(await readOrder(p),'channel, playlist, collection');
 await other.goto(origin+'/studio?as=other');await click(other,'Open Studio Groups');await click(other,'List my draft pages');await other.getByText('Select a draft page, then open its saved placement.',{exact:true}).waitFor();assert.equal(await other.getByRole('combobox').locator('option').count(),2);assert.equal(await other.getByRole('combobox').locator('option').last().getAttribute('value'),ids.otherPage);
 const deny=await other.evaluate(async ({page,refs})=>{const r=await fetch('/v11/api/group-placement',{method:'POST',headers:{authorization:'Bearer fictional.other.signature','content-type':'application/json'},body:JSON.stringify({action:'save',pageId:page,expectedRevision:1,blocks:refs})});return r.status;},{page:ids.page,refs});assert.equal(deny,404);
 const foreign=await p.evaluate(async ({page,foreign})=>{const r=await fetch('/v11/api/group-placement',{method:'POST',headers:{authorization:'Bearer fictional.owner.signature','content-type':'application/json'},body:JSON.stringify({action:'save',pageId:page,expectedRevision:1,blocks:[{type:'playlist',id:foreign}]})});return r.status;},{page:ids.page,foreign:ids.foreign});assert.equal(foreign,403);
 await p.bringToFront();await click(p,'Close Studio Groups');await open(p);assert.equal(await readOrder(p),'channel, playlist, collection');
 await click(p,'Reverse order');await click(p,'Save to draft page');await p.getByText('Saved ordered groups to this private draft page. Nothing was published.',{exact:true}).waitFor();assert.deepEqual((await state()).blocks,[...refs].reverse());
 await click(p,'Close Studio Groups');await open(p);assert.equal(await readOrder(p),'collection, playlist, channel');
 await click(p,'Remove groups');await click(p,'Save to draft page');await p.getByText('Saved ordered groups to this private draft page. Nothing was published.',{exact:true}).waitFor();await click(p,'Close Studio Groups');await open(p);assert.equal(await readOrder(p),'');
 assert.deepEqual(await state(),{page:{revision:3,status:'draft',body:'Original private layout'},blocks:[]});
 assert.deepEqual((await pool.query('select status,body from '+schema+'.pages where id=$1',[ids.publishedPage])).rows[0],{status:'published',body:'Published layout'});
 assert.deepEqual((await pool.query('select visibility,state from '+schema+'.videos where id=$1',[ids.privateVideo])).rows[0],{visibility:'private',state:'saved'});
 console.log('PASS: exact saved group placement functions in Chromium + disposable Supabase PostgreSQL; ordered save, lost-response retry, close/reopen, cross-account and foreign group denial, reorder, remove/reopen, private title excluded and no publication.');
}finally{await browser?.close();if(server)await new Promise(r=>server.close(r));await pool.query('drop schema if exists '+schema+' cascade').catch(()=>{});await pool.end();rmSync(work,{recursive:true,force:true});}
