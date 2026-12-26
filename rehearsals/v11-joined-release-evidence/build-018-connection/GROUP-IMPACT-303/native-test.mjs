import fs from 'node:fs/promises';import assert from 'node:assert/strict';import pg from '../shared-group-native-races-20261226/node_modules/pg/lib/index.js';
const pw=(await fs.readFile(new URL('./fixture-pw',import.meta.url),'utf8')).trim(),cfg={host:'127.0.0.1',port:55441,user:'buddy_fixture',database:'postgres',password:pw};
const db=new pg.Client(cfg),user=new pg.Client(cfg),svc=new pg.Client(cfg);await db.connect();await user.connect();await svc.connect();
const q=(c,s,a=[])=>c.query(s,a),scalar=async(c,s,a=[])=>(await q(c,s,a)).rows[0]?.v;
const id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0'),A=id(1),B=id(2),C=id(3),CH=id(11),CO=id(12),FOREIGN=id(13),EMPTY=id(14),M=id(21),N=id(22),F=id(23),siteA=id(31),siteB=id(32),siteOld=id(33),copy1=id(41),copy2=id(42),copyB=id(43);
const claim=async(a,role='authenticated',email='owner@example.invalid',anon=false)=>{await q(user,'reset role');await q(user,"select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claims',$2,false)",[a??'',JSON.stringify({email,is_anonymous:anon})]);await q(user,'set role '+role);};
const read=(k,g)=>scalar(user,'select public.sb_v11_own_private_group_impact($1,$2) v',[k,g]);
const legacy=(kind)=>scalar(user,"select public.sb_v11_creator_group_editor('read',$1,null,null,null) v",[kind]);
const remove=(kind,g,name)=>scalar(user,"select public.sb_v11_creator_group_editor('delete',$1,$2,$3,null) v",[kind,g,name]);
let count=0;async function test(n,fn){await fn();count++;console.log('PASS '+n);}
const load=p=>fs.readFile(new URL(p,import.meta.url),'utf8').then(sql=>q(db,sql));
const mig='../v11-header-work/.sites-checkout/supabase-migrations/';
let b=100;const block=(type,sourceId)=>({id:id(b++),type,sourceId}),doc=(...blocks)=>({pages:[{id:id(51),title:'Fictional',mode:'video',blocks}],forms:[]});
const setDoc=(site,body)=>q(svc,'update public.sb_site_pages set settings_json=$2 where id=$1',[site,body]);
const expected=(g,k,titleLinks,draftWebsites,savedReleaseCopies)=>({groupId:g,kind:k,titleLinks,draftWebsites,savedReleaseCopies});
try{
 const version=(await q(db,'select version(),inet_server_addr()::text address')).rows[0];assert.match(version.version,/PostgreSQL 16\.16/);assert.equal(version.address,'127.0.0.1/32');
 await q(db,`create role anon;create role authenticated;create role service_role;create schema auth;create schema private;
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
 create function auth.jwt() returns jsonb language sql stable as $$select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb$$;
 create table public.sb_profiles(id uuid primary key,role text,admin_level text,account_status text);
 create function private.sb_is_owner_internal() returns boolean language sql stable security definer set search_path='public','private' as $$select lower(coalesce(auth.jwt()->>'email',''))='owner@example.invalid' and exists(select from public.sb_profiles p where p.id=auth.uid() and (p.role='admin' or p.admin_level='owner'))$$;
 create function public.sb_is_owner() returns boolean language sql stable set search_path='public','private' as $$select case when auth.uid() is null then false else private.sb_is_owner_internal() end$$;
 create table public.sb_movies(id uuid primary key,owner_id uuid,status text,title text,year text,source_type text,tags text[]);
 create table public.sb_site_pages(id uuid primary key,owner_id uuid,page_type text,status text,slug text,settings_json jsonb);
 create table public.sb_v11_release_candidates(id uuid primary key,owner_id uuid,site_id uuid,snapshot jsonb);
 grant usage on schema auth,private to authenticated,anon,service_role;
 grant select on public.sb_profiles,public.sb_movies to authenticated;
 grant select,insert,update,delete on public.sb_site_pages,public.sb_v11_release_candidates to service_role;`);
 for(const a of [A,B])await q(db,"insert into sb_profiles values($1,'admin','owner','active')",[a]);await q(db,"insert into sb_profiles values($1,'member',null,'active')",[C]);
 for(const [m,a] of [[M,A],[N,A],[F,B]])await q(db,"insert into sb_movies values($1,$2,'published','Same fictional title','2026','mux','{}')",[m,a]);
 await load(mig+'20261224133058_sb_v11_creator_groups.sql');await load(mig+'20261224135125_sb_v11_creator_group_titles.sql');
 await load(mig+'20261224135954_sb_v11_group_placements.sql');
 const actual=JSON.parse(await fs.readFile(new URL('./hosted-meta.json',import.meta.url),'utf8'));
 const body=s=>s.slice(s.indexOf('$function$')+10,s.lastIndexOf('$function$')).trim();
 const editor=await scalar(db,"select pg_get_functiondef('public.sb_v11_creator_group_editor(text,text,uuid,text,text)'::regprocedure) v");
 assert.equal(body(editor),body(actual.editor));
 await load('./held-group-removal-impact.sql');
 assert.equal(await scalar(db,"select pg_get_functiondef('public.sb_v11_creator_group_editor(text,text,uuid,text,text)'::regprocedure) v"),editor);
 await test('Fresh hosted group-editor body matches existing native replay; new function invoker/stable, no grants changed on exact protected tables',async()=>{
 const f=(await q(db,"select prosecdef,provolatile,proconfig,has_function_privilege('anon',oid,'execute') anon,has_function_privilege('authenticated',oid,'execute') auth,has_function_privilege('service_role',oid,'execute') service from pg_proc where oid='public.sb_v11_own_private_group_impact(text,uuid)'::regprocedure")).rows[0];
 assert.equal(f.prosecdef,false);assert.equal(f.provolatile,'s');assert.deepEqual(f.proconfig,['search_path=""']);assert.equal(f.anon,false);assert.equal(f.auth,true);assert.equal(f.service,false);
 for(const item of actual.tables){const got=(await q(db,"select relrowsecurity rls,has_table_privilege('authenticated',oid,'select') auth,has_table_privilege('anon',oid,'select') anon,has_table_privilege('service_role',oid,'select') service from pg_class where oid=$1::regclass",['public.'+item.name])).rows[0];assert.deepEqual(got,{rls:item.rls,auth:item.authSelect,anon:item.anonSelect,service:item.serviceSelect});}
 });
 await claim(A);for(const [k,g,n] of [['channel',CH,'Similar'],['collection',CO,'Similar'],['channel',EMPTY,'Empty']])assert.equal((await scalar(user,"select public.sb_v11_creator_group_editor('create',$1,$2,$3,'') v",[k,g,n])).changed,true);
 await claim(B);await scalar(user,"select public.sb_v11_creator_group_editor('create','channel',$1,'Similar','') v",[FOREIGN]);
 const add=(c,k,g,m)=>scalar(c,"select public.sb_v11_creator_group_title_editor('replace',$1,$2,'{}'::uuid[],$3::uuid[]) v",[k,g,m]);
 await claim(A);assert.deepEqual((await add(user,'channel',CH,[M,N])).ordered,[M,N]);assert.deepEqual((await add(user,'collection',CO,[M])).ordered,[M]);await claim(B);await add(user,'channel',FOREIGN,[F]);
 await q(svc,'set role service_role');
 await q(svc,"insert into sb_site_pages values($1,$2,'v11_account_draft','draft',$3,$4),($5,$6,'v11_account_draft','draft',$7,$8),($9,$2,'legacy','published','old',$10)",[siteA,A,'v11-account-draft-'+A,doc(block('draft-channel',CH),block('draft-channel',CH),block('draft-collection',CO),block('channel',FOREIGN)),siteB,B,'v11-account-draft-'+B,doc(block('draft-channel',FOREIGN)),siteOld,doc(block('channel',CH))]);
 await q(svc,'insert into sb_v11_release_candidates values($1,$2,$3,$4),($5,$2,$3,$6),($7,$8,$9,$10)',[copy1,A,siteA,doc(block('draft-channel',CH),block('draft-channel',CH)),copy2,doc(block('draft-channel',CH),block('draft-collection',CO)),copyB,B,siteB,doc(block('draft-channel',FOREIGN))]);
 const frozen=await scalar(svc,'select snapshot v from sb_v11_release_candidates where id=$1',[copy1]);
 await test('Exact owner group read splits existing total into recorded draft websites and immutable saved copies; duplicate blocks count once',async()=>{
  await claim(A);const ch=await read('channel',CH),co=await read('collection',CO);assert.deepEqual(ch,expected(CH,'channel',2,1,2));assert.deepEqual(co,expected(CO,'collection',1,1,1));
  const l=(await legacy('channel')).groups.find(x=>x.id===CH);assert.equal(l.titleCount,ch.titleLinks);assert.equal(l.placementCount,ch.draftWebsites+ch.savedReleaseCopies);assert.doesNotMatch(JSON.stringify(ch),/Similar|Fictional|owner_id|reference_id|movie_id/);
  assert.deepEqual(await read('channel',EMPTY),expected(EMPTY,'channel',0,0,0));
 });
 await test('Exact kind/ID and other owner isolation; no title/site/release IDs and unknown indistinguishable from foreign',async()=>{
  await claim(A);for(const args of [['channel',FOREIGN],['collection',CH],['channel',id(999)],['playlist',CH],[null,CH],['channel',null]])assert.equal(await read(...args),null);
  await claim(B);assert.equal(await read('channel',CH),null);assert.deepEqual(await read('channel',FOREIGN),expected(FOREIGN,'channel',1,1,1));
 });
 await test('RLS, anonymous, nonowner, wrong owner email and suspended account deny; client cannot amend registry',async()=>{
  await claim(A,'authenticated','wrong@example.invalid');assert.equal(await read('channel',CH),null);await claim(A,'authenticated','owner@example.invalid',true);assert.equal(await read('channel',CH),null);
  await claim(C);assert.equal(await read('channel',CH),null);await claim(A,'anon');await assert.rejects(read('channel',CH),/permission denied/);await claim(A,'service_role');await assert.rejects(read('channel',CH),/permission denied/);
  await q(db,"update sb_profiles set account_status='suspended' where id=$1",[A]);await claim(A);assert.equal(await read('channel',CH),null);await q(db,"update sb_profiles set account_status='active' where id=$1",[A]);await claim(A);
  await assert.rejects(q(user,'delete from sb_v11_group_placements where group_id=$1',[CH]),/permission denied/);
 });
 await test('No remove authorization: existing restrictive FKs deny title-linked or registry-referenced group; report has no side effect',async()=>{
  await claim(A);await assert.rejects(remove('channel',CH,'Similar'),/foreign key/);await assert.rejects(remove('collection',CO,'Similar'),/foreign key/);assert.deepEqual(await read('channel',CH),expected(CH,'channel',2,1,2));
  assert.deepEqual(await scalar(svc,'select snapshot v from sb_v11_release_candidates where id=$1',[copy1]),frozen);
  await assert.rejects(setDoc(siteB,doc(block('draft-channel',CH))),/foreign key|conflict/i);
 });
 await test('Current draft detach and title unlink do not touch immutable saved-copy count; later separately discarded candidate still blocks until last reference',async()=>{
  await setDoc(siteA,doc(block('draft-collection',CO)));await claim(A);assert.deepEqual(await read('channel',CH),expected(CH,'channel',2,0,2));
  assert.deepEqual((await scalar(user,"select public.sb_v11_creator_group_title_editor('replace','channel',$1,$2::uuid[],'{}'::uuid[]) v",[CH,[M,N]])).ordered,[]);
  assert.deepEqual(await read('channel',CH),expected(CH,'channel',0,0,2));assert.deepEqual(await scalar(svc,'select snapshot v from sb_v11_release_candidates where id=$1',[copy1]),frozen);await assert.rejects(remove('channel',CH,'Similar'),/foreign key/);
  await q(svc,'delete from sb_v11_release_candidates where id=$1',[copy2]);assert.deepEqual(await read('channel',CH),expected(CH,'channel',0,0,1));await assert.rejects(remove('channel',CH,'Similar'),/foreign key/);
  await q(svc,'delete from sb_v11_release_candidates where id=$1',[copy1]);assert.deepEqual(await read('channel',CH),expected(CH,'channel',0,0,0));assert.deepEqual(await read('collection',CO),expected(CO,'collection',1,1,0));
  assert.equal(await scalar(db,'select count(*)::int v from sb_movies'),3);assert.equal(await scalar(svc,'select count(*)::int v from sb_site_pages'),3);
 });
 console.log('PASS '+count+' native isolated cases, exact existing group/title/registry migrations and restrictive FKs. No real records.');
}finally{await db.end();await user.end();await svc.end();}
