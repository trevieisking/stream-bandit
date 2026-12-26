import pg from 'pg';import fs from 'node:fs/promises';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
const password=(await fs.readFile(new URL('./fixture-pw',import.meta.url),'utf8')).trim(),config={host:'127.0.0.1',port:55441,user:'buddy_fixture',database:'postgres',password};
const open=async name=>{const c=new pg.Client({...config,application_name:name});await c.connect();await c.query("set statement_timeout='10s';set lock_timeout='8s'");return c;};
const admin=await open('fixture-observer'),a=await open('fixture-A'),b=await open('fixture-A2');
const id=n=>n.repeat(8)+'-'+n.repeat(4)+'-4111-8111-'+n.repeat(12),[O,F,D,D2,T,U]=['1','2','3','4','5','6'].map(id),scalar=async(c,sql,args=[])=>(await c.query(sql,args)).rows[0].v;
const load=async(p)=>{const sql=await fs.readFile(new URL(p,import.meta.url),'utf8');console.log('Fixture SQL',p,createHash('sha256').update(sql).digest('hex'));await admin.query(sql);};
const role=async c=>{await c.query('reset role');await c.query("select set_config('test.actor',$1,false)",[O]);await c.query('set role authenticated');};
const rename=(c,d,r,old,name,order)=>scalar(c,'select public.sb_v11_rename_standalone_playlist($1,$2,$3,$4,$5::uuid[]) v',[d,r,old,name,order]);
const save=(c,d,r,order)=>scalar(c,"select public.sb_v11_standalone_playlist_draft('save',$1,null,$2,$3::uuid[]) v",[d,r,order]);
const pause=ms=>new Promise(r=>setTimeout(r,ms));
async function race(holder,held,contender,competing){await holder.query('begin');let pending;try{const first=await held();pending=competing().then(v=>({value:v}),e=>({error:e.code}));let blocked=false;for(let i=0;i<120;i++){if(await scalar(admin,'select $1::integer=any(pg_blocking_pids($2::integer)) v',[holder.processID,contender.processID])){blocked=true;break;}await pause(30);}assert.equal(blocked,true,'actual PostgreSQL blocking not observed');await holder.query('commit');return [first,await pending];}catch(e){await holder.query('rollback').catch(()=>{});if(pending)await pending;throw e;}}
try{
 const ver=(await admin.query('select version(),current_user,inet_server_addr(),inet_server_port()')).rows[0];assert.match(ver.version,/PostgreSQL 16\.16/);assert.equal(ver.current_user,'buddy_fixture');assert.equal(ver.inet_server_addr,'127.0.0.1');assert.equal(ver.inet_server_port,55441);console.log('Disposable native PostgreSQL 16.16, loopback only');
 await admin.query(`create role anon;create role authenticated;create role service_role;create schema auth;create schema sb_v11_group_guard;
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('test.actor',true),'')::uuid$$;
 create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('is_anonymous',false)$$;
 create table public.sb_profiles(id uuid primary key,account_status text,role text,admin_level text);
 create function public.sb_is_owner() returns boolean language sql stable security definer as $$select exists(select 1 from public.sb_profiles where id=auth.uid() and role='admin')$$;
 create table public.sb_movies(id uuid primary key,owner_id uuid,status text,title text,source_type text,tags text[],video_url text,mux_playback_url text,v11_visibility_intent text);
 create table public.sb_playlists(id uuid primary key,owner_id uuid,name text,is_public boolean);create table public.sb_playlist_movies(playlist_id uuid,movie_id uuid,sort_order integer);
 insert into sb_profiles values('${O}','active','admin','owner'),('${F}','active','admin','owner');
 insert into sb_movies values('${T}','${O}','published','Fictional title A','mux','{}',null,null,null),('${U}','${O}','published','Fictional title B','mux','{}',null,null,null);`);
 await load('./base/supabase-migrations/20261225210429_sb_v11_private_playlist_metadata_core.sql');await load('../standalone-rename282/migration.sql');await load('./migration.sql');
 await role(a);await role(b);
 assert.equal((await scalar(a,"select public.sb_v11_standalone_playlist_draft('create',$1,'One',null,null) v",[D])).revision,1);
 assert.equal((await scalar(a,"select public.sb_v11_standalone_playlist_draft('create',$1,'Two',null,null) v",[D2])).revision,1);
 assert.equal((await save(a,D,1,[T])).revision,2);
 const desc=(c,action,d,r,name,order,expected=null,description=null)=>scalar(c,'select public.sb_v11_standalone_playlist_description($1,$2,$3,$4,$5::uuid[],$6,$7) v',[action,d,r,name,order,expected,description]);
 let [first,second]=await race(a,()=>desc(a,'save',D,2,'One',[T],'','First description'),b,()=>save(b,D,2,[U]));assert.equal(first.description,'First description');assert.equal(second.error,'23505');console.log('PASS description wins; stale order cannot overwrite');
 [first,second]=await race(a,()=>rename(a,D,3,'One','Renamed',[T]),b,()=>desc(b,'save',D,3,'One',[T],'First description','Stale'));assert.equal(first.name,'Renamed');assert.equal(second.error,'23505');console.log('PASS rename wins; stale description rejected');
 [first,second]=await race(a,()=>desc(a,'save',D,4,'Renamed',[T],'First description','Changed'),b,()=>desc(b,'save',D,4,'Renamed',[T],'First description','Other change'));assert.equal(first.revision,5);assert.equal(second.error,'23505');console.log('PASS two competing descriptions; exactly one wins');
 [first,second]=await race(admin,async()=>{await admin.query('select 1 from sb_v11_private_playlist_drafts where id=$1 for share',[D]);return scalar(admin,'select sb_v11_group_guard.mixed_playlist_snapshot($1,$2) v',[O,D]);},a,()=>desc(a,'save',D,5,'Renamed',[T],'Changed',''));assert.equal(first.name,'Renamed');assert.equal(second.value.description,'');assert.deepEqual(first,await scalar(admin,'select sb_v11_group_guard.mixed_playlist_snapshot($1,$2) v',[O,D]));console.log('PASS capture share lock serializes; historical title snapshot remains identical');
 assert.equal((await desc(a,'read',D,6,'Renamed',[T])).description,'');
 assert.equal(await scalar(admin,'select count(*)::int v from sb_movies'),2);assert.equal(await scalar(admin,'select count(*)::int v from sb_playlists'),0);
 console.log('Four native lock race cases PASS.');
}finally{await Promise.allSettled([admin.end(),a.end(),b.end()]);}
