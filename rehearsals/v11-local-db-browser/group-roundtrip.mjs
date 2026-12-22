// Disposable local CI only. Uses the published grouping patch, not private Site content.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
const require=createRequire(join(process.env.REHEARSAL_DEPS,'package.json'));
const {Pool}=require('pg'), {chromium}=require('playwright');
const work=mkdtempSync(join(tmpdir(),'sol-membership-')),patch=resolve('rehearsals/v11-joined-release-evidence/build-018-connection/SOL-120-GROUP-MEMBERSHIP-LOCAL.patch');
const api='dist/server/group-membership018.mjs',edit='dist/server/group-membership-edit018.mjs';
const git=(...args)=>execFileSync('git',args,{cwd:work,encoding:'utf8'}).trim();
git('apply','--include='+api,'--include='+edit,patch);
assert.equal(git('hash-object',api),'c60b25ad9081deea499b37e1240ae74b6dea30c9');
assert.equal(git('hash-object',edit),'7ca865951830755c6a4a592e25d9785be11935df');
const {makeMembershipHandler,GroupError}=await import(pathToFileURL(join(work,api)).href);
const source=readFileSync(join(work,edit),'utf8'),start=source.indexOf('export function mountMembershipEditor('),end=source.indexOf('\nconst from=',start);
assert.ok(start>=0&&end>start);
const ui=source.slice(start,end); // exact function, no edits; real browser mounts inside a fictional Edit dialog.
const ids={owner:'10000000-0000-4000-8000-000000000001',other:'10000000-0000-4000-8000-000000000002',video:'20000000-0000-4000-8000-000000000001',playlist:'30000000-0000-4000-8000-000000000001',collection:'30000000-0000-4000-8000-000000000002',channel:'30000000-0000-4000-8000-000000000003',foreign:'30000000-0000-4000-8000-000000000004'};
const token=who=>'fictional.'+who+'.signature';
const schema='sol_v11_membership_browser';
const url='postgresql://postgres:postgres@127.0.0.1:54322/postgres'; // documented disposable local default only
assert.equal(new URL(url).hostname,'127.0.0.1');
const pool=new Pool({connectionString:url,connectionTimeoutMillis:5000,max:3});
let server,browser;
const tx=async(actor,fn)=>{const c=await pool.connect();try{await c.query('begin');const a=await c.query('select 1 from '+schema+'.actors where id=$1 and active=true',[actor]);if(!a.rowCount)throw new GroupError(403);const out=await fn(c);await c.query('commit');return out;}catch(e){await c.query('rollback');throw e;}finally{c.release();}};
const load=async(c,actor,id)=>{
 const v=await c.query('select revision from '+schema+'.videos where id=$1 and owner=$2 and state in (\'saved\',\'published\') for update',[id,actor]);if(v.rowCount!==1)throw new GroupError(404);
 const r=await c.query('select g.type,g.id,g.title,exists(select 1 from '+schema+'.memberships m where m.video=$1 and m.type=g.type and m.group_id=g.id) selected from '+schema+'.groups g where g.owner=$2 order by type,title,id',[id,actor]);return {revision:v.rows[0].revision,groups:r.rows};
};
const store={readMembership:(actor,id)=>tx(actor,c=>load(c,actor,id)),replaceMembership:(actor,id,revision,refs)=>tx(actor,async c=>{
 const saved=await load(c,actor,id),wanted=refs.map(x=>x.type+':'+x.id).sort(),old=saved.groups.filter(x=>x.selected).map(x=>x.type+':'+x.id).sort();
 for(const ref of refs){const g=await c.query('select 1 from '+schema+'.groups where type=$1 and id=$2 and owner=$3 for share',[ref.type,ref.id,actor]);if(g.rowCount!==1)throw new GroupError(403);}
 if(JSON.stringify(wanted)===JSON.stringify(old))return saved;
 if(revision!==saved.revision)throw new GroupError(409);
 await c.query('delete from '+schema+'.memberships where video=$1',[id]);
 for(const ref of refs)await c.query('insert into '+schema+'.memberships values($1,$2,$3)',[id,ref.type,ref.id]);
 await c.query('update '+schema+'.videos set revision=revision+1 where id=$1',[id]);return load(c,actor,id);
})};
const dbState=async()=>{const r=await pool.query('select visibility,state,revision,(select count(*)::int from '+schema+'.memberships where video=v.id) memberships from '+schema+'.videos v where id=$1',[ids.video]);return r.rows[0];};
const respond=(res,status,value,type='text/html; charset=utf-8')=>{res.writeHead(status,{'content-type':type,'cache-control':'no-store','content-security-policy':"default-src 'none'; script-src 'self'; connect-src 'self'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"});res.end(value);};
try{
 // No remote URL, no live data. New isolated schema on runner database, removed even on failure.
 await pool.query('create schema '+schema);
 await pool.query(`create table ${schema}.actors(id uuid primary key,active boolean not null);
 create table ${schema}.videos(id uuid primary key,owner uuid not null references ${schema}.actors,visibility text not null,state text not null,revision integer not null default 0);
 create table ${schema}.groups(type text not null,id uuid not null,owner uuid not null references ${schema}.actors,title text not null,primary key(type,id));
 create table ${schema}.memberships(video uuid not null references ${schema}.videos,type text not null,group_id uuid not null,primary key(video,type,group_id),foreign key(type,group_id) references ${schema}.groups(type,id));`);
 for(const who of ['owner','other'])await pool.query('insert into '+schema+'.actors values($1,true)',[ids[who]]);
 await pool.query("insert into "+schema+".videos (id,owner,visibility,state) values($1,$2,'private','saved')",[ids.video,ids.owner]);
 for(const t of ['playlist','collection','channel'])await pool.query('insert into '+schema+'.groups values($1,$2,$3,$4)',[t,ids[t],ids.owner,'Rehearsal '+t]);
 await pool.query('insert into '+schema+'.groups values($1,$2,$3,$4)',['playlist',ids.foreign,ids.other,'Other account playlist']);
 let handler,origin;
 server=createServer(async(req,res)=>{
  try{
   const u=new URL(req.url,origin);
   if(u.pathname==='/group-editor.mjs')return respond(res,200,ui,'text/javascript; charset=utf-8');
   if(u.pathname==='/edit.mjs')return respond(res,200,`import {mountMembershipEditor} from '/group-editor.mjs';const who=document.body.dataset.who,token='fictional.'+who+'.signature',videoId='${ids.video}';document.querySelector('#edit').onclick=()=>{const d=document.querySelector('dialog');d.querySelector('.v11-upload-body').replaceChildren();const c=new AbortController();d.addEventListener('close',()=>c.abort(),{once:true});d.showModal();mountMembershipEditor({editor:d,videoId,token,active:()=>d.open,signal:c.signal});};document.querySelector('#close').onclick=()=>document.querySelector('dialog').close();`,'text/javascript; charset=utf-8');
   if(u.pathname==='/edit'){
    const who=u.searchParams.get('as');if(!['owner','other'].includes(who))return respond(res,404,'Not found');
    // Fictional shell only: exact published grouping function runs inside real HTML dialog.
    return respond(res,200,'<!doctype html><html><head><meta charset="utf-8"><title>Local grouping test</title></head><body data-who="'+who+'"><button id="edit">Edit private upload</button><dialog><h2>Edit private upload</h2><div class="v11-upload-body"></div><button id="close">Close Edit</button></dialog><script type="module" src="/edit.mjs"></script></body></html>');
   }
   if(u.pathname==='/v11/api/group-membership'){
    const chunks=[];let len=0;for await(const chunk of req){len+=chunk.length;if(len>20000)return respond(res,413,'Too large');chunks.push(chunk);}
    const r=await handler(new Request(origin+req.url,{method:req.method,headers:req.headers,body:Buffer.concat(chunks)}));res.writeHead(r.status,Object.fromEntries(r.headers));return res.end(await r.text());
   }
   return respond(res,404,'Not found');
  }catch(e){return respond(res,500,'Local test error');}
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));origin='http://127.0.0.1:'+server.address().port;
 handler=makeMembershipHandler({origin,isVisitor:r=>r.headers.get('host')===new URL(origin).host,isolated:{mode:'disposable-local',store,verifyActor:async auth=>{const who=['owner','other'].find(v=>auth==='Bearer '+token(v));return who?{id:ids[who],active:true}:null;}}});
 assert.ok(handler);
 browser=await chromium.launch({headless:true});
 const a=await browser.newContext(),b=await browser.newContext();
 for(const context of [a,b])await context.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
 const p=await a.newPage(),other=await b.newPage();
 const open=async p=>{await p.getByRole('button',{name:'Edit private upload'}).click();await p.getByText('Current saved selections.',{exact:true}).waitFor();};
 const close=async p=>{await p.getByRole('button',{name:'Close Edit'}).click();await p.locator('dialog').waitFor({state:'hidden'});};
 const set=async(p,want)=>{for(const t of ['playlist','collection','channel']){const box=p.getByLabel('Rehearsal '+t,{exact:true});assert.equal(await box.isChecked(),!want);if(want)await box.check();else await box.uncheck();}};
 await p.goto(origin+'/edit?as=owner');await open(p);await set(p,true);
 // Lost response after the database commit: exact same selection retries with stale expectedRevision.
 let dropped=false;await p.route('**/v11/api/group-membership',async route=>{const data=route.request().postDataJSON();if(data.action==='save'&&!dropped){const response=await route.fetch();assert.equal(response.status(),200);dropped=true;await route.abort();}else await route.continue();});
 await p.getByRole('button',{name:'Save grouping'}).click();await p.getByText('Save not confirmed.',{exact:false}).waitFor();
 assert.deepEqual(await dbState(),{visibility:'private',state:'saved',revision:1,memberships:3});
 await p.getByRole('button',{name:'Save grouping'}).click();await p.getByText('Grouping saved. Video visibility unchanged.',{exact:true}).waitFor();
 assert.deepEqual(await dbState(),{visibility:'private',state:'saved',revision:1,memberships:3});
 await close(p);await open(p);for(const t of ['playlist','collection','channel'])assert.equal(await p.getByLabel('Rehearsal '+t,{exact:true}).isChecked(),true);
 await other.goto(origin+'/edit?as=other');await other.getByRole('button',{name:'Edit private upload'}).click();await other.getByText('Could not read your groups. Nothing changed.',{exact:true}).waitFor();
 assert.equal(await other.getByRole('button',{name:'Save grouping'}).isDisabled(),true);
 const denied=await other.evaluate(async ({video,foreign})=>{const r=await fetch('/v11/api/group-membership',{method:'POST',headers:{authorization:'Bearer fictional.other.signature','content-type':'application/json'},body:JSON.stringify({action:'save',videoId:video,expectedRevision:1,groups:[{type:'playlist',id:foreign}]})});return r.status;},ids);
 assert.equal(denied,404);assert.deepEqual(await dbState(),{visibility:'private',state:'saved',revision:1,memberships:3});
 await set(p,false);await p.getByRole('button',{name:'Save grouping'}).click();await p.getByText('Grouping saved. Video visibility unchanged.',{exact:true}).waitFor();await close(p);await open(p);
 for(const t of ['playlist','collection','channel'])assert.equal(await p.getByLabel('Rehearsal '+t,{exact:true}).isChecked(),false);
 assert.deepEqual(await dbState(),{visibility:'private',state:'saved',revision:2,memberships:0});
 console.log('PASS: exact saved grouping function in Chromium + disposable Supabase PostgreSQL; assign 3, lost-response retry, close/reopen, second fictional account denial, remove/reopen, unchanged private saved visibility.');
}finally{
 await browser?.close();if(server)await new Promise(r=>server.close(r));
 await pool.query('drop schema if exists '+schema+' cascade').catch(()=>{});await pool.end();rmSync(work,{recursive:true,force:true});
}
