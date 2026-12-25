import {PGlite} from '../release218/node_modules/@electric-sql/pglite/dist/index.js';import fs from 'node:fs';import assert from 'node:assert/strict';
const db=new PGlite(),u=n=>n.repeat(8)+'-'+n.repeat(4)+'-4111-8111-'+n.repeat(12),a=u('1'),b=u('2'),c=u('3'),v1=u('4'),v2=u('5'),v3=u('6'),v4=u('7'),v5=u('8'),source='https://stream.mux.com/fictional-A.m3u8',source2='https://stream.mux.com/fictional-B.m3u8';
await db.exec(`create role anon;create role authenticated;create role service_role;create schema auth;
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('test.actor',true),'')::uuid$$;
create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('is_anonymous',coalesce(nullif(current_setting('test.anonymous',true),''),'false'))$$;
grant usage on schema auth to authenticated,anon,service_role;
create table public.sb_profiles(id uuid primary key,account_status text,owner boolean);
create function public.sb_is_owner() returns boolean language sql stable as $$select coalesce((select owner from public.sb_profiles where id=auth.uid()),false)$$;
create table public.sb_movies(id uuid primary key,owner_id uuid,title text,status text,source_type text,tags text[],video_url text,mux_playback_url text,duration_seconds numeric,v11_visibility_intent text);
insert into sb_profiles values('${a}','active',true),('${b}','active',true),('${c}','active',false);
insert into sb_movies values
('${v1}','${a}','Own A','draft','mux',array['__sb_v11_owner_upload_v1'],'${source}','${source}',5,'public'),
('${v2}','${a}','Own B','draft','mux',array['__sb_v11_owner_upload_v1'],'${source}','${source}',5,'private'),
('${v3}','${b}','Other','draft','mux',array['__sb_v11_owner_upload_v1'],'${source}','${source}',5,'public'),
('${v4}','${a}','Removed','draft','mux',array['__sb_v11_owner_upload_v1','__sb_v11_private_removed_v1'],'${source}','${source}',5,'public'),
('${v5}','${a}','Legacy','published','mux','{}','${source}','${source}',5,'public');`);
await db.exec(fs.readFileSync(new URL('./migration.sql',import.meta.url),'utf8'));
const q=async(s,p=[])=>(await db.query(s,p)).rows,auth=async(id,anon='false')=>q("select set_config('test.actor',$1,false),set_config('test.anonymous',$2,false)",[id,anon]),rpc=async(action='read',movie=null,rev=null,src=null,confirm=null)=>(await q('select public.sb_v11_video_rights_draft($1,$2,$3,$4,$5) result',[action,movie,rev,src,confirm]))[0].result;
const initial=await q('select * from sb_movies order by id');
for(const role of ['anon','authenticated','service_role']){assert.equal((await q("select has_table_privilege($1,'public.sb_v11_video_rights_declarations','select') ok",[role]))[0].ok,false);assert.equal((await q("select has_function_privilege($1,'public.sb_v11_video_rights_draft(text,uuid,integer,text,boolean)','execute') ok",[role]))[0].ok,role==='authenticated');}
await db.exec('set role authenticated');await auth(a);
let r=await rpc();assert.deepEqual(r.items.map(x=>x.id),[v1,v2]);assert.equal(r.items[0].state,'not-recorded');assert.equal(r.more,false);const s=r.items[0].sourceVersion;assert.match(s,/^[0-9a-f]{64}$/);assert.ok(!JSON.stringify(r).includes(source));
await assert.rejects(rpc('declare',v1,0,s,false));await assert.rejects(rpc('declare',v2,0,s,true));await assert.rejects(rpc('declare',v3,0,s,true));await assert.rejects(rpc('declare',v4,0,s,true));await assert.rejects(rpc('declare',v5,0,s,true));
let d=await rpc('declare',v1,0,s,true);assert.deepEqual(d,{ok:true,id:v1,revision:1,state:'declared'});assert.deepEqual(await rpc('declare',v1,0,s,true),d);assert.equal((await rpc()).items[0].state,'declared');
await auth(b);assert.deepEqual((await rpc()).items.map(x=>x.id),[v3]);await assert.rejects(rpc('withdraw',v1,1,s,true));await auth(c);await assert.rejects(rpc());await auth(a,'true');await assert.rejects(rpc());
await auth(a);await assert.rejects(rpc('withdraw',v1,0,s,true));d=await rpc('withdraw',v1,1,s,true);assert.equal(d.state,'withdrawn');assert.deepEqual(await rpc('withdraw',v1,1,s,true),d);assert.equal((await rpc()).items[0].state,'withdrawn');await assert.rejects(rpc('declare',v1,0,s,true));await rpc('declare',v1,2,s,true);
await db.exec('reset role');assert.deepEqual(await q('select * from sb_movies order by id'),initial);await q('update sb_movies set video_url=$1,mux_playback_url=$1 where id=$2',[source2,v1]);await db.exec('set role authenticated');await auth(a);r=await rpc();assert.equal(r.items[0].state,'needs-review');assert.notEqual(r.items[0].sourceVersion,s);await assert.rejects(rpc('declare',v1,3,s,true));const ns=r.items[0].sourceVersion;await rpc('declare',v1,3,ns,true);assert.equal((await rpc()).items[0].state,'declared');
await db.exec('reset role');await q('update sb_profiles set account_status=$1 where id=$2',['suspended',a]);await db.exec('set role authenticated');await assert.rejects(rpc());await db.close();console.log('PASS explicit owner declaration, pending/removed/private/legacy/foreign denial, stale CAS, exact retry and withdrawal, source change invalidates, no raw URL, no film changes, direct table denied.');
