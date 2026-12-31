# Snapshot 220 — five private-copy acceptance, 24 December 2026

Source 340661e3a2c59d33d8abb1019207654ac95fe906 (unchanged).

- Replay of exact existing capture migrations in fictional PGlite: five occupied slots, identical retry succeeds without new ID; changed group refused; all five snapshots, references and saved page revision identical; exact discard releases only selected reference; replacement holds new order, remaining four untouched. PASS.
- Isolated Chromium of exact snapshot 220 Studio HTML with fictional mocked API: five unique IDs a–e; retry returned all five; changed group capture refused, UI showed neutral “Not confirmed”; Saved private candidates fetched the same five; older copy identified as different current content, not lost. Selected b discard required confirmation; list contained a,c,d,e at 4/5; replacement f returned 5/5 with a,c,d,e,f. Publish disabled throughout. This is UI against a mock, not an actual hosted authenticated test. The DB replay is independently against real migration SQL, not a hosted record.
- Existing generic failure message is sufficiently safe; it does not guess the cause. Optional future convenience: automatically refresh authoritative candidate count on refusal and clarify that draft and prior candidates are unchanged; keep refusal cause neutral unless explicitly confirmed by server. No product change, deployment, public publishing, account writes or Player 2 work.

## Extended disposable database test
Paths refer to the original saved private checkout and rehearsal directories.

```js
import {PGlite} from '../release218/node_modules/@electric-sql/pglite/dist/index.js';
import {readFile} from 'node:fs/promises';import assert from 'node:assert/strict';
const db=new PGlite(),u=n=>n.repeat(8)+'-'+n.repeat(4)+'-4111-8111-'+n.repeat(12),a=u('1'),b=u('2'),site=u('3'),p=u('4'),block=u('5'),g=u('6'),v1=u('7'),v2=u('8'),v3=u('9'),old=u('a'),first=u('b'),second=u('c'),third=u('d'),fourth=u('e'),fifth=u('f');
const base={design:{},forms:[],pages:[{id:p,mode:'video',blocks:[]}]},typed={...base,pages:[{id:p,mode:'video',blocks:[{id:block,type:'draft-channel',sourceId:g}]}]};
await db.exec(`create role anon;create role authenticated;create role service_role;create schema auth;
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('test.actor',true),'')::uuid$$;
create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('is_anonymous',false)$$;
grant usage on schema auth to authenticated,anon,service_role;
create table public.sb_profiles(id uuid primary key,account_status text,owner boolean,role text,admin_level text);
create function public.sb_is_owner() returns boolean language sql stable as $$select coalesce((select owner from public.sb_profiles where id=auth.uid()),false)$$;
create table public.sb_movies(id uuid primary key,owner_id uuid,status text,title text,year text,source_type text,tags text[],v11_visibility_intent text);
create table public.sb_site_pages(id uuid primary key,owner_id uuid,page_type text,status text,slug text,settings_json jsonb,v11_revision bigint);
create table public.sb_v11_release_candidates(id uuid primary key,owner_id uuid not null,site_id uuid not null,revision bigint not null,snapshot jsonb not null,created_at timestamptz default now(),unique(owner_id,site_id,revision));
insert into public.sb_profiles values('${a}','active',true,'admin','owner'),('${b}','active',true,'admin','owner');
grant select on public.sb_profiles,public.sb_movies to authenticated;
insert into sb_site_pages values('${site}','${a}','v11_account_draft','draft','v11-account-draft-${a}','${JSON.stringify(base)}',1);
insert into sb_v11_release_candidates(id,owner_id,site_id,revision,snapshot) values('${old}','${a}','${site}',1,'${JSON.stringify(base)}');
insert into sb_movies values('${v1}','${a}','published','A','2026','mux','{}',null),('${v2}','${a}','draft','B','2026','mux',array['__sb_v11_owner_upload_v1'],null),('${v3}','${a}','published','C','2026','mux','{}',null);`);
const load=async p=>db.exec(await readFile(new URL(p,import.meta.url),'utf8'));
await load('../typed-player220/base219/supabase-migrations/20261224133058_sb_v11_creator_groups.sql');
await load('../typed-player220/base219/supabase-migrations/20261224135125_sb_v11_creator_group_titles.sql');
await load('../groups215/studio-group-dependencies.sql');
await load('../release218/release-group-order-hold.sql');
await load('../typed-player220/base219/supabase-migrations/20261223230114_sb_v11_check_release_candidate.sql');
await load('../release-manifest220/manifest.sql');
await load('./capture.sql');
const q=async(s,p=[])=>(await db.query(s,p)).rows;
const cap=async(id,rev,owner=a)=>{await db.exec('set role service_role');try{return (await q('select public.sb_v11_capture_release_candidate($1,$2,$3,$4) n',[owner,site,rev,id]))[0].n;}finally{await db.exec('reset role');}};
const inspect=async(id,owner=a)=>{await db.exec('set role service_role');try{return (await q('select public.sb_v11_check_release_candidate($1,$2,$3) evidence',[owner,site,id]))[0].evidence;}finally{await db.exec('reset role');}};
const get=async(id)=>(await q('select snapshot,group_manifest,group_manifest_key from sb_v11_release_candidates where id=$1',[id]))[0];
const count=async()=>Number((await q('select count(*) n from sb_v11_release_candidates'))[0].n);
assert.equal(await cap(first,1),1);assert.equal(await count(),1);assert.deepEqual(await get(old),{snapshot:base,group_manifest:null,group_manifest_key:'legacy-empty'});assert.equal((await inspect(old)).comparison,'matches');
await q("insert into sb_v11_creator_groups(id,owner_id,kind,name,description,slot) values($1,$2,'channel','Fictional group','',1)",[g,a]);
const order=async(ids)=>{await q('delete from sb_v11_creator_group_titles where group_id=$1',[g]);for(const [i,id] of ids.entries())await q('insert into sb_v11_creator_group_titles(group_id,owner_id,movie_id,sort_order) values($1,$2,$3,$4)',[g,a,id,i]);};
await order([v1,v2]);await q('update sb_site_pages set settings_json=$1,v11_revision=2 where id=$2',[JSON.stringify(typed),site]);
assert.equal(await cap(first,2,b),0);assert.equal(await cap(first,1),0);assert.equal(await cap(first,2),1);assert.equal(await cap(second,2),1);assert.equal(await count(),2);
const initial=await get(first);assert.deepEqual(initial.group_manifest.groups[0].titles.map(x=>x.titleId),[v1,v2]);assert.equal((await inspect(first)).comparison,'matches');
await order([v2,v3]);assert.equal((await inspect(first)).comparison,'mismatch');assert.equal(await cap(second,2),1);assert.equal(await count(),3);assert.deepEqual(await get(first),initial);assert.deepEqual((await get(second)).group_manifest.groups[0].titles.map(x=>x.titleId),[v2,v3]);assert.equal((await inspect(second)).comparison,'matches');
assert.equal(await inspect(second,b),null);
await q("update sb_movies set v11_visibility_intent='public' where id=$1",[v2]);assert.equal((await inspect(second)).comparison,'mismatch');assert.equal(await cap(third,2),1);assert.equal((await get(third)).group_manifest.groups[0].titles[0].audienceIntent,'public');
await q("update sb_movies set tags=array['__sb_v11_owner_upload_v1','__sb_v11_private_removed_v1'] where id=$1",[v2]);assert.equal((await inspect(third)).comparison,'mismatch');assert.equal(await cap(fourth,2),0);
await q("update sb_movies set tags=array['__sb_v11_owner_upload_v1'] where id=$1",[v2]);await order([v3,v1]);assert.equal(await cap(fourth,2),1);assert.equal(await count(),5);
const savedFive=await q('select id,snapshot,group_manifest,group_manifest_key from sb_v11_release_candidates order by id');
const savedDraft=await q('select settings_json,v11_revision from sb_site_pages where id=$1',[site]);
const savedRefs=await q('select scope,reference_id from sb_v11_group_placements where group_id=$1 order by scope,reference_id',[g]);
assert.equal(await cap(fifth,2),1,'identical retry must succeed even at the five-copy cap');
assert.deepEqual(await q('select id,snapshot,group_manifest,group_manifest_key from sb_v11_release_candidates order by id'),savedFive);
assert.deepEqual(await q('select scope,reference_id from sb_v11_group_placements where group_id=$1 order by scope,reference_id',[g]),savedRefs);
await order([v3]);assert.equal(await cap(fifth,2),0,'genuinely changed group cannot evict a saved copy');assert.equal(await count(),5);
assert.deepEqual(await q('select id,snapshot,group_manifest,group_manifest_key from sb_v11_release_candidates order by id'),savedFive);
assert.deepEqual(await q('select settings_json,v11_revision from sb_site_pages where id=$1',[site]),savedDraft);
assert.deepEqual(await q('select scope,reference_id from sb_v11_group_placements where group_id=$1 order by scope,reference_id',[g]),savedRefs);
assert.equal((await inspect(old)).comparison,'earlier');
await assert.rejects(q("update sb_v11_release_candidates set group_manifest='{}' where id=$1",[first]),/Frozen release/);
await assert.rejects(q("insert into sb_v11_release_candidates(id,owner_id,site_id,revision,snapshot,group_manifest,group_manifest_key) values($1,$2,$3,2,$4,$5,'legacy-empty')",[fifth,a,site,JSON.stringify(typed),JSON.stringify({version:1,groups:[]})]),/Group manifest changed/);
const refs=await q("select scope,reference_id from sb_v11_group_placements where group_id=$1",[g]);assert.equal(refs.filter(x=>x.scope==='release').length,4);
await q('delete from sb_v11_release_candidates where id=$1',[second]);assert.equal(await count(),4);assert.equal((await q("select count(*) n from sb_v11_group_placements where reference_id=$1",[second]))[0].n,0);
assert.equal(await cap(fifth,2),1);assert.equal(await count(),5);assert.deepEqual(await get(first),initial);
assert.deepEqual(await q('select id,snapshot,group_manifest,group_manifest_key from sb_v11_release_candidates where id<>$1 order by id',[fifth]),savedFive.filter(x=>x.id!==second));assert.deepEqual(await q('select settings_json,v11_revision from sb_site_pages where id=$1',[site]),savedDraft);assert.deepEqual((await get(fifth)).group_manifest.groups[0].titles.map(x=>x.titleId),[v3]);
for(const role of ['anon','authenticated'])assert.equal((await q("select has_function_privilege($1,'public.sb_v11_capture_release_candidate(uuid,uuid,bigint,uuid)','execute') as ok",[role]))[0].ok,false);
assert.equal((await q("select has_function_privilege('service_role','public.sb_v11_capture_release_candidate(uuid,uuid,bigint,uuid)','execute') as ok"))[0].ok,true);
console.log('PASS legacy preservation, idempotent capture, same-revision immutable recapture, exact order/intent, stale, removed and cross-owner denial, cap, exact discard, dependency protection and service-only execution.');await db.close();

```

## Fictional browser fixture generator
```js
import worker from '../.sites-checkout/dist/server/index.js';import {writeFile} from 'node:fs/promises';
const o='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site',path='/v11/connected/stream-bandit-studio-v11.0.001-build-018-test.html';
const r=await worker.fetch(new Request(o+path,{headers:{'oai-authenticated-user-id':'fictional'}}),{V11_PLAYLIST_DB:{prepare(){throw Error('unused')}}});if(r.status!==200)throw Error(r.status);
const mock=`<script>
sessionStorage.setItem('sb-v11-build018-tab-session-v1',JSON.stringify({token:'a.b.c',until:Date.now()+600000}));
const siteId='55555555-5555-4555-8555-555555555555',page='66666666-6666-4666-8666-666666666666',gid='11111111-1111-4111-8111-111111111111',block='77777777-7777-4777-8777-777777777777',record={ok:true,siteId,revision:2,state:{design:{title:'Fictional garden site',description:'Local test only',nav:'top',theme:{background:'#ffffff',menu:'#123456',menuText:'#ffffff',text:'#111111'},brand:{header:'',footer:'',logo:''}},forms:[],pages:[{id:page,title:'Home',mode:'video',placed:[],blocks:[{id:block,type:'draft-channel',sourceId:gid}]}]}};
let order=0,candidates=[];
window.fetch=async function(u,o={}){const path=new URL(u,location.href).pathname;let v;try{v=JSON.parse(o.body)}catch{};if(path.endsWith('/private-studio-sites')&&v.action==='read')return Response.json(record);
 if(path.endsWith('/studio-release-candidates')){
  if(v.action==='capture'&&!candidates.some(c=>c.order===order)){if(candidates.length>=5)return Response.json({ok:false},{status:409});const c='abcdef'[order];candidates.push({id:c.repeat(8)+'-'+c.repeat(4)+'-4111-8111-'+c.repeat(12),revision:2,createdAt:new Date(Date.now()+order*1000).toISOString(),order});}
  let evidence;if(v.action==='inspect'){const c=candidates.find(x=>x.id===v.id);if(!c)return Response.json({ok:false},{status:404});evidence={revision:2,currentRevision:2,pageCount:1,formCount:0,hasDesign:true,comparison:c.order===order?'matches':'mismatch'};}
  if(v.action==='discard')candidates=candidates.filter(x=>x.id!==v.id);
  return Response.json({ok:true,siteId,revision:2,candidates:candidates.map(({id,revision,createdAt})=>({id,revision,createdAt})),...(evidence?{evidence}:{})});
 }return Response.json({ok:false},{status:404});};
document.addEventListener('DOMContentLoaded',()=>{const b=document.createElement('button');b.textContent='Fictional QA: change group order';b.onclick=()=>{order=Math.min(5,order+1);b.textContent='Fictional group order '+order;};document.body.append(b);});
</script>`;
await writeFile('cap-fixture/dist/index.html',(await r.text()).replace('<head>','<head>'+mock));

```
