import {PGlite} from '../release218/node_modules/@electric-sql/pglite/dist/index.js';import fs from 'node:fs';import assert from 'node:assert/strict';
const db=new PGlite(),u=n=>n.repeat(8)+'-'+n.repeat(4)+'-4111-8111-'+n.repeat(12),a=u('1'),b=u('2'),c=u('3'),g1=u('4'),g2=u('5'),g3=u('6'),v1=u('7'),v2=u('8'),v3=u('9'),v4=u('a'),v5=u('b'),v6=u('c'),source='https://stream.mux.com/fictional-A.m3u8';
await db.exec(`create role anon;create role authenticated;create role service_role;create schema auth;
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('test.actor',true),'')::uuid$$;
create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('is_anonymous',coalesce(nullif(current_setting('test.anonymous',true),''),'false'))$$;
grant usage on schema auth to authenticated,anon,service_role;
create table public.sb_profiles(id uuid primary key,account_status text,owner boolean);
create function public.sb_is_owner() returns boolean language sql stable as $$select coalesce((select owner from public.sb_profiles where id=auth.uid()),false)$$;
create table public.sb_movies(id uuid primary key,owner_id uuid,status text,title text,year text,source_type text,tags text[],video_url text,mux_playback_url text);
insert into sb_profiles values('${a}','active',true),('${b}','active',true),('${c}','active',false);
grant select on sb_profiles,sb_movies to authenticated;
insert into sb_movies values
('${v1}','${a}','draft','Own private','2026','mux',array['__sb_v11_owner_upload_v1'],'${source}','${source}'),
('${v2}','${a}','published','Existing one','2026','mux','{}','${source}','${source}'),
('${v3}','${a}','published','Existing two','2026','mux','{}','${source}','${source}'),
('${v4}','${b}','draft','Other private','2026','mux',array['__sb_v11_owner_upload_v1'],'${source}','${source}'),
('${v5}','${a}','draft','Removed','2026','mux',array['__sb_v11_owner_upload_v1','__sb_v11_private_removed_v1'],'${source}','${source}'),
('${v6}','${a}','pending','Pending','2026','mux',array['__sb_v11_owner_upload_v1'],null,null);`);

for(const f of ['20261224131342_sb_v11_creator_genres.sql','20261224132239_sb_v11_genre_title_links.sql'])await db.exec(fs.readFileSync(new URL('../.sites-checkout/supabase-migrations/'+f,import.meta.url),'utf8'));
await db.exec(fs.readFileSync(new URL('./migration.sql',import.meta.url),'utf8'));
const q=async(s,p=[])=>(await db.query(s,p)).rows,auth=async(id,anon='false')=>q("select set_config('test.actor',$1,false),set_config('test.anonymous',$2,false)",[id,anon]),rpc=async(action,movie,genre=null,n=null)=>(await q('select public.sb_v11_private_upload_genre_append($1,$2,$3,$4) result',[action,movie,genre,n]))[0].result;
const genre=async(action,id,n)=>(await q('select public.sb_v11_creator_genre_editor($1,$2,$3) result',[action,id,n]))[0].result;
const title=async(id,add,remove)=>(await q('select public.sb_v11_creator_genre_titles($1,$2,$3::uuid[],$4::uuid[]) result',['update',id,'{'+add.join(',')+'}','{'+remove.join(',')+'}']))[0].result;
const initial=await q('select * from sb_movies order by id');await db.exec('set role authenticated');await auth(a);await genre('create',g1,'My genre');await genre('create',g2,'Second genre');await title(g1,[v3,v2],[]);await auth(b);await genre('create',g3,'Other genre');
await auth(a);let r=await rpc('read',v1);assert.deepEqual(r.groups.map(x=>x.id),[g1,g2]);assert.equal(r.groups[0].count,2);assert.equal(r.groups[0].linked,false);await assert.rejects(rpc('append',v1,g3,'Other genre'));await assert.rejects(rpc('append',v1,g1,'Wrong name'));for(const id of [v2,v4,v5,v6])await assert.rejects(rpc('read',id));
r=await rpc('append',v1,g1,'My genre');assert.equal(r.groups[0].linked,true);assert.equal(r.groups[0].count,3);assert.deepEqual(await rpc('append',v1,g1,'My genre'),r);assert.deepEqual((await q('select movie_id from sb_v11_genre_title_links where genre_id=$1 order by movie_id',[g1])).map(x=>x.movie_id),[v1,v2,v3]);
await rpc('append',v1,g2,'Second genre');assert.deepEqual((await q('select movie_id from sb_v11_genre_title_links where genre_id=$1',[g2])).map(x=>x.movie_id),[v1]);await title(g2,[],[v1]);assert.equal((await rpc('read',v1)).groups[1].linked,false);await assert.rejects(genre('delete',g1,'My genre'));
await auth(b);await assert.rejects(rpc('read',v1));await auth(c);await assert.rejects(rpc('read',v1));await auth(a,'true');await assert.rejects(rpc('read',v1));await db.exec('reset role');assert.deepEqual(await q('select * from sb_movies order by id'),initial);
await q('update sb_profiles set account_status=$1 where id=$2',['suspended',a]);await db.exec('set role authenticated');await auth(a);await assert.rejects(rpc('read',v1));await db.exec('reset role');for(const role of ['anon','service_role'])assert.equal((await q("select has_function_privilege($1,'public.sb_v11_private_upload_genre_append(text,uuid,uuid,text)','execute') ok",[role]))[0].ok,false);await db.close();console.log('PASS saved private upload custom genre append; duplicate retry and other account denial; existing detach and deletion restrictions preserved; original movies unchanged.');
