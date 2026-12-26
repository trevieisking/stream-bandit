import fs from 'node:fs/promises';import assert from 'node:assert/strict';import pg from '../shared-group-native-races-20261226/node_modules/pg/lib/index.js';
const pw=(await fs.readFile(new URL('./fixture-pw',import.meta.url),'utf8')).trim(),cfg={host:'127.0.0.1',port:55441,user:'buddy_fixture',database:'postgres',password:pw};
const db=new pg.Client(cfg),user=new pg.Client(cfg);await db.connect();await user.connect();
const q=(c,s,a=[])=>c.query(s,a),scalar=async(c,s,a=[])=>(await q(c,s,a)).rows[0]?.v;
const id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0'),A=id(1),B=id(2),C=id(3),M=id(11),N=id(12),F=id(13),R=id(14),P=id(15),L=id(21),CH=id(22),CO=id(23),GE=id(24),LP=id(25),LC=id(26),LH=id(27),SITE=id(31),OTHER=id(32),OLD=id(33),S1=id(41),S2=id(42),S3=id(43),S4=id(44);
const tags=['__sb_v11_owner_upload_v1'];
const claim=async(a,role='authenticated',email='owner@example.invalid',anon=false)=>{await q(user,'reset role');await q(user,"select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claims',$2,false)",[a??'',JSON.stringify({email,is_anonymous:anon})]);await q(user,'set role '+role);};
const read=x=>scalar(user,'select public.sb_v11_own_private_upload_impact($1) v',[x]);
let count=0;async function test(n,fn){await fn();count++;console.log('PASS '+n);}
let blockNo=100;const block=(type,sourceId)=>({id:id(blockNo++),type,sourceId}),doc=(blocks)=>({pages:[{id:id(50),mode:'video',blocks}]});
const manifest=(rows)=>({version:1,groups:rows.map(ids=>({kind:'private-playlist',titles:ids.map(titleId=>({titleId,title:'Fictional'}))}))});
try{
 const version=(await q(db,'select version(),inet_server_addr()::text address')).rows[0];assert.match(version.version,/PostgreSQL 16\.16/);assert.equal(version.address,'127.0.0.1/32');
 await q(db,`create role anon;create role authenticated;create role service_role;create schema auth;create schema private;
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
 create function auth.jwt() returns jsonb language sql stable as $$select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb$$;
 create table public.sb_profiles(id uuid primary key,role text,admin_level text,account_status text);
 create function private.sb_is_owner_internal() returns boolean language sql stable security definer set search_path='public','private' as $$select lower(coalesce(auth.jwt()->>'email',''))='owner@example.invalid' and exists(select from public.sb_profiles p where p.id=auth.uid() and (p.role='admin' or p.admin_level='owner'))$$;
 create function public.sb_is_owner() returns boolean language sql stable set search_path='public','private' as $$select case when auth.uid() is null then false else private.sb_is_owner_internal() end$$;
 create table sb_movies(id uuid primary key,owner_id uuid,status text,source_type text,tags text[],channel_id uuid,video_url text,title text not null default 'Same fictional title');
 create table sb_v11_private_playlist_drafts(id uuid primary key,owner_id uuid,ordered_ids uuid[]);
 create table sb_v11_creator_groups(id uuid primary key,owner_id uuid,kind text);
 create table sb_v11_creator_group_titles(group_id uuid,owner_id uuid,movie_id uuid);
 create table sb_v11_creator_genres(id uuid primary key,owner_id uuid);
 create table sb_v11_genre_title_links(genre_id uuid,owner_id uuid,movie_id uuid);
 create table sb_playlists(id uuid primary key,owner_id uuid);
 create table sb_playlist_movies(playlist_id uuid,movie_id uuid);
 create table sb_collections(id uuid primary key,created_by uuid);
 create table sb_collection_movies(collection_id uuid,movie_id uuid);
 create table sb_channels(id uuid primary key,owner_id uuid);
 create table sb_site_pages(id uuid primary key,owner_id uuid,page_type text,status text,slug text,settings_json jsonb);
 create table sb_v11_release_candidates(id uuid primary key,owner_id uuid,snapshot jsonb,group_manifest jsonb);
 create table sb_likes(user_id uuid,movie_id uuid);create table sb_favourites(user_id uuid,movie_id uuid);create table sb_watchlist(user_id uuid,movie_id uuid);create table sb_watch_progress(user_id uuid,movie_id uuid);
 revoke all on all tables in schema public from public,anon,authenticated,service_role;`);
 await q(db,await fs.readFile(new URL('./held-upload-impact.sql',import.meta.url),'utf8'));
 for(const a of [A,B])await q(db,"insert into sb_profiles values($1,'admin','owner','active')",[a]);await q(db,"insert into sb_profiles values($1,'member',null,'active')",[C]);
 for(const [m,a,status,source,t,chan] of [[M,A,'draft','mux',tags,LH],[N,B,'draft','mux',tags,null],[F,A,'published','mux',tags,null],[R,A,'draft','mux',[...tags,'__sb_v11_private_removed_v1'],null],[P,A,'draft','mux',[],null]])await q(db,"insert into sb_movies values($1,$2,$3,$4,$5,$6,'https://fictional.invalid/source')",[m,a,status,source,t,chan]);
 await q(db,"insert into sb_v11_private_playlist_drafts values($1,$2,array[$3]::uuid[]),($4,$5,array[$3]::uuid[])",[L,A,M,id(61),B]);
 await q(db,"insert into sb_v11_creator_groups values($1,$2,'channel'),($3,$2,'collection'),($4,$5,'channel')",[CH,A,CO,id(62),B]);
 await q(db,"insert into sb_v11_creator_group_titles values($1,$2,$3),($4,$2,$3),($5,$6,$3),($1,$6,$3)",[CH,A,M,CO,id(62),B]);
 await q(db,"insert into sb_v11_creator_genres values($1,$2),($3,$4)",[GE,A,id(63),B]);await q(db,"insert into sb_v11_genre_title_links values($1,$2,$3),($4,$5,$3),($1,$5,$3)",[GE,A,M,id(63),B]);
 await q(db,"insert into sb_playlists values($1,$2),($3,$4)",[LP,A,id(64),B]);await q(db,"insert into sb_playlist_movies values($1,$2),($3,$2)",[LP,M,id(64)]);
 await q(db,"insert into sb_collections values($1,$2),($3,$4)",[LC,A,id(65),B]);await q(db,"insert into sb_collection_movies values($1,$2),($3,$2)",[LC,M,id(65)]);
 await q(db,"insert into sb_channels values($1,$2)",[LH,A]);
 const site=doc([block('draft-video',M),block('draft-playlist',L),block('draft-channel',CH),block('draft-collection',CO),block('draft-video',N),block('draft-channel',id(62)),block('draft-playlist',id(61)),{type:'text',text:M}]);
 await q(db,"insert into sb_site_pages values($1,$2,'v11_account_draft','draft',$3,$4),($5,$6,'v11_account_draft','draft',$7,$4),($8,$2,'legacy','draft','legacy',$4)",[SITE,A,'v11-account-draft-'+A,site,OTHER,B,'v11-account-draft-'+B,OLD]);
 await q(db,"insert into sb_v11_release_candidates values($1,$2,$3,$4),($5,$2,$6,$7),($8,$9,$3,$4),($10,$2,$6,$11)",[S1,A,doc([block('draft-video',M)]),manifest([[M],[M]]),S2,doc([]),manifest([[M]]),S3,B,S4,manifest([[N]])]);
 for(const t of ['sb_likes','sb_favourites','sb_watchlist','sb_watch_progress'])await q(db,'insert into '+t+' values($1,$2),($3,$2),($1,$4)',[A,M,B,N]);
 await test('Exact own private upload impact counts only owned dependencies, direct/group placements and distinct frozen candidates',async()=>{
  await claim(A);const r=await read(M);assert.deepEqual(r,{movieId:M,privatePlaylists:1,privateChannels:1,privateCollections:1,customGenres:1,legacyPlaylists:1,legacyCollections:1,legacyChannels:1,directWebsitePlacements:1,groupWebsitePlacements:3,savedReleaseCopies:2,ownLikes:1,ownFavourites:1,ownWatchlist:1,ownWatchProgress:1});
  assert.doesNotMatch(JSON.stringify(r),/https:|fictional|title|owner_id|groupId/);
 });
 await test('Foreign, unknown, public, removed, unmarked and null uploads all return no dependency report',async()=>{
  await claim(A);for(const m of [N,F,R,P,id(999),null])assert.equal(await read(m),null);
  await claim(B);assert.equal(await read(M),null);const b=await read(N);assert.equal(b.movieId,N);assert.equal(b.savedReleaseCopies,0);assert.equal(b.ownLikes,0);
 });
 await test('Anonymous, member, unverified owner and service roles denied; clients cannot directly read fixture tables',async()=>{
  await claim(A,'authenticated','wrong@example.invalid');assert.equal(await read(M),null);
  await claim(A,'authenticated','owner@example.invalid',true);assert.equal(await read(M),null);
  await claim(C);assert.equal(await read(M),null);await claim(A,'anon');await assert.rejects(read(M),/permission denied/);
  await claim(A,'service_role');await assert.rejects(read(M),/permission denied/);
  await claim(A);await assert.rejects(q(user,'select * from sb_movies'),/permission denied/);
 });
 await test('Owner suspension fails closed and malformed current draft refuses instead of reporting zero',async()=>{
  await q(db,"update sb_profiles set account_status='suspended' where id=$1",[A]);await claim(A);assert.equal(await read(M),null);
  await q(db,"update sb_profiles set account_status='active' where id=$1",[A]);await q(db,"update sb_site_pages set settings_json='{\"pages\":{}}' where id=$1",[SITE]);assert.equal(await read(M),null);
  await q(db,'update sb_site_pages set settings_json=$2 where id=$1',[SITE,doc([{type:'draft-video'}])]);assert.equal(await read(M),null);await q(db,'update sb_site_pages set settings_json=$2 where id=$1',[SITE,site]);assert.equal((await read(M)).directWebsitePlacements,1);
 });
 await test('Malformed captured manifest refuses; exact title identity only, not title substring or another owner',async()=>{
  await q(db,"update sb_v11_release_candidates set group_manifest='{\"groups\":{}}' where id=$1",[S4]);assert.equal(await read(M),null);await q(db,'update sb_v11_release_candidates set group_manifest=$2 where id=$1',[S4,{version:1,groups:[{titles:[{title:'Missing identity'}]}]}]);assert.equal(await read(M),null);
  await q(db,'update sb_v11_release_candidates set group_manifest=$2 where id=$1',[S4,{version:1,groups:[{titles:[{titleId:N,title:M}]}]}]);assert.equal((await read(M)).savedReleaseCopies,2);
 });
 await test('Removal of current recorded links changes only current counts; immutable saved references and foreign rows remain',async()=>{
  const before=await read(M);await q(db,'update sb_site_pages set settings_json=$2 where id=$1',[SITE,doc([])]);
  await q(db,'delete from sb_v11_creator_group_titles where group_id=$1 and owner_id=$2',[CH,A]);
  const after=await read(M);assert.equal(after.directWebsitePlacements,0);assert.equal(after.groupWebsitePlacements,0);assert.equal(after.privateChannels,0);assert.equal(after.savedReleaseCopies,before.savedReleaseCopies);assert.equal(after.privateCollections,before.privateCollections);
  await q(db,"update sb_movies set tags=array['__sb_v11_owner_upload_v1','__sb_v11_private_removed_v1'] where id=$1",[M]);assert.equal(await read(M),null);
  assert.equal(await scalar(db,'select count(*)::int v from sb_v11_release_candidates'),4);
 });
 await test('Same-title replacement is a distinct upload: removed A cannot be recovered, new B inherits no old recorded references',async()=>{
  const M2=id(16);await claim(A);await q(db,"insert into sb_movies values($1,$2,'draft','mux',$3,null,'https://fictional.invalid/new-source','Same fictional title')",[M2,A,tags]);
  assert.equal(await read(M),null);
  const fresh=await read(M2);assert.equal(fresh.movieId,M2);for(const [k,v] of Object.entries(fresh))if(k!=='movieId')assert.equal(v,0,k);
  assert.equal(await scalar(db,"select title v from sb_movies where id=$1",[M]),await scalar(db,"select title v from sb_movies where id=$1",[M2]));
  assert.equal(await scalar(db,"select count(*)::int v from sb_v11_release_candidates where owner_id=$1 and jsonb_path_exists(group_manifest,'$.groups[*].titles[*] ? (@.titleId == $movie)',jsonb_build_object('movie',$2::text))",[A,M]),2);
 });
 console.log('PASS '+count+' native PG16.16 fictional read-only impact checks.')
}finally{await db.end();await user.end();}
