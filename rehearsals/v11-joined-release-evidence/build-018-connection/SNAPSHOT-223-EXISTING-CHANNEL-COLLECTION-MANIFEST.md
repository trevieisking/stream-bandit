# Snapshot 223 — existing channel and collection release manifests

Actual migration 20261225151302_sb_v11_freeze_existing_channel_and_collection applied on original project: two validated constraints, one old null candidate and one draft unchanged; RLS and existing service-only capture privileges unchanged. Fictional SQL replay includes previous 220 and 222 tests, exact existing source identity/ownership and order, historical copy preservation, retired/foreign/draft and unowned rejection. Isolated browser mocked mixed page and saved copy check. 218/218 worker checks, 45 routes, Studio sole change, CSP and 33 unsigned API denial pass. All media block kinds now bind eligible metadata in private copies; actual playback/public access/source bytes are separate gates. No real user records changed, no new playback grants or publish. Rollback UI 222 while preserving newer database schema and helper.

## Exact SQL
```sql
-- Preserve historical copies; include exact owned existing channel and collection link sets.
alter table public.sb_v11_release_candidates add constraint sb_v11_release_manifest_shape_v3
check (
 (group_manifest is null and group_manifest_key='legacy-empty' and not pg_catalog.jsonb_path_exists(snapshot,'$.pages[*].blocks[*] ? (@.type == "draft-channel" || @.type == "draft-collection")'))
 or (group_manifest is not null and pg_catalog.jsonb_typeof(group_manifest)='object'
  and group_manifest->'version'='1'::jsonb and pg_catalog.jsonb_typeof(group_manifest->'groups')='array'
  and pg_catalog.octet_length(group_manifest::text)<=180000
  and ((pg_catalog.jsonb_array_length(group_manifest->'groups')=0 and group_manifest_key='legacy-empty'
        and not pg_catalog.jsonb_path_exists(snapshot,'$.pages[*].blocks[*] ? (@.type == "draft-channel" || @.type == "draft-collection")'))
       or (pg_catalog.jsonb_array_length(group_manifest->'groups')>0 and group_manifest_key~'^[0-9a-f]{64}$'
        and pg_catalog.jsonb_path_exists(snapshot,'$.pages[*].blocks[*] ? (@.type == "draft-channel" || @.type == "draft-collection" || @.type == "video" || @.type == "playlist" || @.type == "channel" || @.type == "collection")'))))
);
alter table public.sb_v11_release_candidates drop constraint sb_v11_release_manifest_shape_v2;
-- Internal release-manifest projection only. No capture/publication access is enabled.
-- Called from a future atomic capture/check transaction after owner and site scope checks.
create or replace function sb_v11_group_guard.build_release_manifest(p_owner uuid,p_draft jsonb)
returns jsonb language plpgsql stable security invoker set search_path='' as $$
declare
 page jsonb; block jsonb; p_id uuid; b_id uuid; g_id uuid; group_kind text; label text;
 total int; eligible int; distinct_count int; playlist_public boolean; channel_official boolean; entries jsonb; manifest jsonb:='[]'::jsonb;
 uuid_re constant text:='^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$';
 retired constant uuid[]:=array['b9ba8709-0e35-41a4-85b8-9ac9bf7517fe','78bb561d-f07a-4aef-acf7-7a786c483e52','7e69d80f-3638-428c-a3af-300d93c3d830','aa8095a4-f7e0-44db-acf2-8a574bda121f','5012fffd-215c-4b2e-8f0b-415322a130cb','18e3e997-2b5a-44b9-8dba-73d8af60c22d','9b6b9247-30db-448c-94a6-8ffea47ba21b','547e7b4c-cc1e-418a-a54a-ffe496e8c342','96f0a890-6072-4b1e-89fc-bf04f062a425','73ae8ec7-063d-4d2e-9b75-cc572085310b','2cf89c8e-764e-4f59-90a3-47e0253da3ac','752b521d-1f3b-4952-a8d0-c4040704e525','6643a40f-139c-44cd-9bee-0b3796856ce3','f60673c0-731c-458f-8d05-e2398242b3c1','2ff7578c-68e9-4cf3-8b9d-29f8560053c2','2a51a07b-c48a-4994-82ad-f35b23722722']::uuid[];
begin
 if p_owner is null or p_draft is null then return null; end if;
 if pg_catalog.jsonb_typeof(p_draft) is distinct from 'object' or pg_catalog.jsonb_typeof(p_draft->'pages') is distinct from 'array' or pg_catalog.jsonb_array_length(p_draft->'pages')>12 or pg_catalog.octet_length(p_draft::text)>180000 then return null; end if;
 if not exists(select 1 from public.sb_profiles p where p.id=p_owner and p.account_status='active' and (p.role='admin' or p.admin_level='owner')) then return null; end if;
 for page in select value from pg_catalog.jsonb_array_elements(p_draft->'pages') loop
  if pg_catalog.jsonb_typeof(page) is distinct from 'object' then return null; end if;
  if not (page ? 'blocks') then continue; end if;
  if pg_catalog.jsonb_typeof(page->'blocks') is distinct from 'array' or pg_catalog.jsonb_array_length(page->'blocks')>100 then return null; end if;
  for block in select value from pg_catalog.jsonb_array_elements(page->'blocks') loop
   if pg_catalog.jsonb_typeof(block) is distinct from 'object' then return null; end if;
   if coalesce(block->>'type','') not in ('draft-channel','draft-collection','video','playlist','channel','collection') then continue; end if;
   if page->>'mode' is distinct from 'video' or coalesce(page->>'id','')!~*uuid_re or coalesce(block->>'id','')!~*uuid_re or coalesce(block->>'sourceId','')!~*uuid_re or (select count(*) from pg_catalog.jsonb_object_keys(block))<>3 then return null; end if;
   p_id:=(page->>'id')::uuid;b_id:=(block->>'id')::uuid;g_id:=(block->>'sourceId')::uuid;group_kind:=case when block->>'type' in ('video','playlist') then block->>'type' when block->>'type' in ('channel','collection') then 'existing-'||(block->>'type') else substring(block->>'type' from 7) end;
   if exists(select 1 from pg_catalog.jsonb_array_elements(manifest) x where x->>'pageId'=p_id::text and x->>'blockId'=b_id::text) then return null; end if;
   if group_kind='video' then
    select m.title,pg_catalog.jsonb_build_array(pg_catalog.jsonb_build_object('titleId',m.id,'title',m.title,'privateUpload',false,'audienceIntent',m.v11_visibility_intent)) into label,entries
    from public.sb_movies m where m.id=g_id and m.owner_id=p_owner and m.status='published' and not(m.id=any(retired))
      and char_length(m.title) between 1 and 240 and m.title !~ '[[:cntrl:]]' and char_length(pg_catalog.btrim(m.title))>0;
    if not found then return null; end if;
    manifest:=manifest||pg_catalog.jsonb_build_array(pg_catalog.jsonb_build_object('pageId',p_id,'blockId',b_id,'groupId',g_id,'kind','video','name',label,'titles',entries));
    if pg_catalog.octet_length(manifest::text)>180000 then return null; end if;
    continue;
   elsif group_kind='playlist' then
    select p.name,p.is_public into label,playlist_public from public.sb_playlists p where p.id=g_id and p.owner_id=p_owner;
    if not found or label is null or char_length(label) not between 1 and 200 or label~'[[:cntrl:]]' or char_length(pg_catalog.btrim(label))=0 then return null; end if;
    select count(*),count(m.id),count(distinct l.movie_id),coalesce(pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('titleId',m.id,'title',m.title,'privateUpload',false,'audienceIntent',m.v11_visibility_intent) order by l.sort_order,l.movie_id) filter(where m.id is not null),'[]'::jsonb)
     into total,eligible,distinct_count,entries
     from public.sb_playlist_movies l left join public.sb_movies m on m.id=l.movie_id and m.owner_id=p_owner and m.status='published' and not(m.id=any(retired))
       and char_length(m.title) between 1 and 240 and m.title !~ '[[:cntrl:]]' and char_length(pg_catalog.btrim(m.title))>0
      where l.playlist_id=g_id;
    if total<>eligible or total<>distinct_count or total>200 then return null; end if;
    manifest:=manifest||pg_catalog.jsonb_build_array(pg_catalog.jsonb_build_object('pageId',p_id,'blockId',b_id,'groupId',g_id,'kind','playlist','name',label,'groupAudience',case when playlist_public then 'public' else 'private' end,'titles',entries));
    if pg_catalog.octet_length(manifest::text)>180000 then return null; end if;
    continue;
   end if;
   if group_kind='existing-channel' then
    select c.name,c.is_official into label,channel_official from public.sb_channels c where c.id=g_id and c.owner_id=p_owner;
    if not found or label is null or char_length(label) not between 1 and 200 or label~'[[:cntrl:]]' or char_length(pg_catalog.btrim(label))=0 then return null; end if;
    -- Existing browse route selects only published channel links in created_at DESC, id ASC order.
    -- A foreign-owned, retired or invalid published link is not silently shortened.
    select count(*),count(*) filter(where m.owner_id=p_owner and not(m.id=any(retired)) and char_length(m.title) between 1 and 240 and m.title !~ '[[:cntrl:]]' and char_length(pg_catalog.btrim(m.title))>0),
     coalesce(pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('titleId',m.id,'title',m.title,'privateUpload',false,'audienceIntent',m.v11_visibility_intent) order by m.created_at desc nulls last,m.id),'[]'::jsonb)
     into total,eligible,entries from public.sb_movies m where m.channel_id=g_id and m.status='published';
    if total<>eligible or total>200 then return null; end if;
    manifest:=manifest||pg_catalog.jsonb_build_array(pg_catalog.jsonb_build_object('pageId',p_id,'blockId',b_id,'groupId',g_id,'kind',group_kind,'name',label,'official',channel_official,'titles',entries));
    if pg_catalog.octet_length(manifest::text)>180000 then return null; end if;
    continue;
   elsif group_kind='existing-collection' then
    select c.name into label from public.sb_collections c where c.id=g_id and c.created_by=p_owner;
    if not found or label is null or char_length(label) not between 1 and 200 or label~'[[:cntrl:]]' or char_length(pg_catalog.btrim(label))=0 then return null; end if;
    select count(*),count(m.id),count(distinct l.movie_id),coalesce(pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('titleId',m.id,'title',m.title,'privateUpload',false,'audienceIntent',m.v11_visibility_intent) order by l.sort_order,l.movie_id) filter(where m.id is not null),'[]'::jsonb)
     into total,eligible,distinct_count,entries from public.sb_collection_movies l left join public.sb_movies m on m.id=l.movie_id and m.owner_id=p_owner and m.status='published'
      and not(m.id=any(retired)) and char_length(m.title) between 1 and 240 and m.title !~ '[[:cntrl:]]' and char_length(pg_catalog.btrim(m.title))>0 where l.collection_id=g_id;
    if total<>eligible or total<>distinct_count or total>200 then return null; end if;
    manifest:=manifest||pg_catalog.jsonb_build_array(pg_catalog.jsonb_build_object('pageId',p_id,'blockId',b_id,'groupId',g_id,'kind',group_kind,'name',label,'titles',entries));
    if pg_catalog.octet_length(manifest::text)>180000 then return null; end if;
    continue;
   end if;
   select g.name into label from public.sb_v11_creator_groups g where g.id=g_id and g.owner_id=p_owner and g.kind=group_kind;
   if not found or label is null or char_length(label) not between 1 and 80 or label~'[[:cntrl:]]' then return null; end if;
   -- All membership rows are retained or none: never silently shorten an ordered group.
   select count(*),count(m.id),coalesce(pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('titleId',m.id,'title',m.title,'privateUpload',m.status='draft','audienceIntent',case when m.status='draft' then coalesce(m.v11_visibility_intent,'private') else m.v11_visibility_intent end) order by l.sort_order) filter(where m.id is not null),'[]'::jsonb)
   into total,eligible,entries
   from public.sb_v11_creator_group_titles l left join public.sb_movies m
     on m.id=l.movie_id and m.owner_id=p_owner and not(m.id=any(retired))
     and char_length(m.title) between 1 and 240 and m.title !~ '[[:cntrl:]]'
     and (m.status='published' or (m.status='draft' and m.source_type='mux' and '__sb_v11_owner_upload_v1'=any(m.tags) and not('__sb_v11_private_removed_v1'=any(m.tags))))
   where l.group_id=g_id and l.owner_id=p_owner;
   if total<>eligible or total>100 then return null; end if;
   manifest:=manifest||pg_catalog.jsonb_build_array(pg_catalog.jsonb_build_object('pageId',p_id,'blockId',b_id,'groupId',g_id,'kind',group_kind,'name',label,'titles',entries));
   if pg_catalog.octet_length(manifest::text)>180000 then return null; end if;
  end loop;
 end loop;
 return pg_catalog.jsonb_build_object('version',1,'groups',manifest);
end;
$$;
revoke all on function sb_v11_group_guard.build_release_manifest(uuid,jsonb) from public,anon,authenticated,service_role;


```

## Disposable regression
Paths refer to earlier private source and rehearsal folders.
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
await load('../release-capture221/capture.sql');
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

// Isolated legacy source schema from actual column inventory; no real records.
await db.exec(`create table public.sb_playlists(id uuid primary key,owner_id uuid,name text not null,is_public boolean not null);create table public.sb_playlist_movies(playlist_id uuid references public.sb_playlists, movie_id uuid references public.sb_movies,sort_order integer not null, unique(playlist_id,movie_id));`);
await q('delete from sb_v11_release_candidates');
const pl=u('0'),vb='10101010-1010-4111-8111-101010101010',pb='20202020-2020-4111-8111-202020202020',foreign='30303030-3030-4111-8111-303030303030',removed='b9ba8709-0e35-41a4-85b8-9ac9bf7517fe';
await q('insert into sb_playlists values($1,$2,$3,false)',[pl,a,'Own list']);
await q('insert into sb_playlist_movies values($1,$2,0),($1,$3,1)',[pl,v1,v3]);
await q('insert into sb_movies values($1,$2,$3,$4,$5,$6,$7,$8)',[foreign,b,'published','Foreign','2026','mux',[],null]);
await q('insert into sb_movies values($1,$2,$3,$4,$5,$6,$7,$8)',[removed,a,'published','Removed','2026','mux',[],null]);
const mixed={...base,pages:[{id:p,mode:'video',blocks:[{id:vb,type:'video',sourceId:v1},{id:pb,type:'playlist',sourceId:pl},{id:block,type:'draft-channel',sourceId:g}]}]};
const legacyOnly={...base,pages:[{id:p,mode:'video',blocks:[{id:vb,type:'video',sourceId:v1},{id:pb,type:'playlist',sourceId:pl}]}]};
await q('update sb_site_pages set settings_json=$1,v11_revision=3 where id=$2',[JSON.stringify(legacyOnly),site]);assert.equal(await cap(old,3),1);const prior=await get(old);assert.deepEqual(prior.group_manifest,{version:1,groups:[]});
await load('../legacy-manifest222/extend.sql');assert.equal((await inspect(old)).comparison,'mismatch');assert.deepEqual(await get(old),prior);
assert.equal(await cap(first,3),1);const frozen=await get(first);assert.deepEqual(frozen.group_manifest.groups.map(x=>x.kind),['video','playlist']);assert.deepEqual(frozen.group_manifest.groups[1].titles.map(x=>x.titleId),[v1,v3]);assert.equal(frozen.group_manifest.groups[1].groupAudience,'private');assert.equal((await inspect(first)).comparison,'matches');assert.equal(await cap(second,3),1);assert.equal(await count(),2);
await q('update sb_playlist_movies set sort_order=case when movie_id=$1 then 2 else 0 end where playlist_id=$2',[v1,pl]);assert.equal((await inspect(first)).comparison,'mismatch');assert.equal(await cap(second,3),1);assert.deepEqual((await get(second)).group_manifest.groups[1].titles.map(x=>x.titleId),[v3,v1]);assert.deepEqual(await get(first),frozen);
await q('update sb_playlists set is_public=true where id=$1',[pl]);assert.equal((await inspect(second)).comparison,'mismatch');assert.equal(await cap(third,3),1);assert.equal((await get(third)).group_manifest.groups[1].groupAudience,'public');
await q('insert into sb_playlist_movies values($1,$2,5)',[pl,foreign]);assert.equal(await cap(fourth,3),0);assert.equal((await inspect(third)).comparison,'mismatch');await q('delete from sb_playlist_movies where movie_id=$1',[foreign]);
await q('insert into sb_playlist_movies values($1,$2,5)',[pl,removed]);assert.equal(await cap(fourth,3),0);await q('delete from sb_playlist_movies where movie_id=$1',[removed]);
await q('update sb_playlists set owner_id=$1 where id=$2',[b,pl]);assert.equal(await cap(fourth,3),0);await q('update sb_playlists set owner_id=$1 where id=$2',[a,pl]);
await q("update sb_movies set status='draft' where id=$1",[v1]);assert.equal(await cap(fourth,3),0);await q("update sb_movies set status='published',v11_visibility_intent='private' where id=$1",[v1]);assert.equal(await cap(fourth,3),1);assert.equal((await get(fourth)).group_manifest.groups[0].titles[0].audienceIntent,'private');assert.equal(await cap(fifth,3),1);assert.equal(await count(),5);
await q('delete from sb_v11_release_candidates where id=$1',[second]);await q('update sb_site_pages set settings_json=$1,v11_revision=4 where id=$2',[JSON.stringify(mixed),site]);assert.equal(await cap(fifth,4),1);assert.deepEqual((await get(fifth)).group_manifest.groups.map(x=>x.kind),['video','playlist','channel']);assert.deepEqual(await get(first),frozen);assert.equal((await inspect(fifth)).comparison,'matches');assert.equal(await cap(u('a'),4,b),0);
for(const role of ['anon','authenticated','service_role'])assert.equal((await q("select has_function_privilege($1,'sb_v11_group_guard.build_release_manifest(uuid,jsonb)','execute') as ok",[role]))[0].ok,false);
assert.equal((await q("select has_function_privilege('service_role','public.sb_v11_capture_release_candidate(uuid,uuid,bigint,uuid)','execute') as ok"))[0].ok,true);

// Exact table/column model for published legacy channel and collection links.
await db.exec(`alter table public.sb_movies add column channel_id uuid,add column created_at timestamptz not null default now();create table public.sb_channels(id uuid primary key,owner_id uuid,name text not null,is_official boolean not null);create table public.sb_collections(id uuid primary key,created_by uuid,name text not null);create table public.sb_collection_movies(collection_id uuid references public.sb_collections,movie_id uuid references public.sb_movies,sort_order int not null,unique(collection_id,movie_id));`);
await q('delete from sb_v11_release_candidates');
const ch='11112222-3333-4111-8111-111122223333',co='22223333-4444-4222-8222-222233334444',chb='33334444-5555-4333-8333-333344445555',cob='44445555-6666-4444-8444-444455556666';
await q('insert into sb_channels values($1,$2,$3,false)',[ch,a,'Own channel']);await q('insert into sb_collections values($1,$2,$3)',[co,a,'Own collection']);
await q("update sb_movies set channel_id=$1,created_at=case when id=$2 then '2026-01-02'::timestamptz else '2026-01-01'::timestamptz end where id in ($2,$3,$4)",[ch,v1,v2,v3]);
await q('insert into sb_collection_movies values($1,$2,1),($1,$3,0)',[co,v1,v3]);
const legacyGroups={...base,pages:[{id:p,mode:'video',blocks:[{id:chb,type:'channel',sourceId:ch},{id:cob,type:'collection',sourceId:co}]}]};
const allKinds={...base,pages:[{id:p,mode:'video',blocks:[{id:vb,type:'video',sourceId:v1},{id:pb,type:'playlist',sourceId:pl},{id:block,type:'draft-channel',sourceId:g},{id:chb,type:'channel',sourceId:ch},{id:cob,type:'collection',sourceId:co}]}]};
await q('update sb_site_pages set settings_json=$1,v11_revision=5 where id=$2',[JSON.stringify(legacyGroups),site]);assert.equal(await cap(old,5),1);const oldGroups=await get(old);assert.deepEqual(oldGroups.group_manifest,{version:1,groups:[]});
await load('./extend.sql');assert.equal((await inspect(old)).comparison,'mismatch');assert.deepEqual(await get(old),oldGroups);
assert.equal(await cap(first,5),1);const groups=await get(first);assert.deepEqual(groups.group_manifest.groups.map(x=>x.kind),['existing-channel','existing-collection']);assert.deepEqual(groups.group_manifest.groups[0].titles.map(x=>x.titleId),[v1,v3]);assert.equal(groups.group_manifest.groups[0].official,false);assert.deepEqual(groups.group_manifest.groups[1].titles.map(x=>x.titleId),[v3,v1]);assert.equal((await inspect(first)).comparison,'matches');assert.equal(await cap(second,5),1);assert.equal(await count(),2);
// No draft title was linked into the published-channel projection; change read order then collection order.
await q("update sb_movies set created_at='2026-01-03' where id=$1",[v3]);assert.equal((await inspect(first)).comparison,'mismatch');assert.equal(await cap(second,5),1);assert.deepEqual((await get(second)).group_manifest.groups[0].titles.map(x=>x.titleId),[v3,v1]);assert.deepEqual(await get(first),groups);
await q('update sb_collection_movies set sort_order=case when movie_id=$1 then 0 else 1 end where collection_id=$2',[v1,co]);assert.equal((await inspect(second)).comparison,'mismatch');assert.equal(await cap(third,5),1);assert.deepEqual((await get(third)).group_manifest.groups[1].titles.map(x=>x.titleId),[v1,v3]);
// Strict whole-group eligibility and explicit ownership checks.
await q('update sb_movies set channel_id=$1 where id=$2',[ch,foreign]);assert.equal(await cap(fourth,5),0);await q('update sb_movies set channel_id=null where id=$1',[foreign]);
await q('insert into sb_collection_movies values($1,$2,2)',[co,foreign]);assert.equal(await cap(fourth,5),0);await q('delete from sb_collection_movies where movie_id=$1',[foreign]);
await q('update sb_movies set channel_id=$1 where id=$2',[ch,removed]);assert.equal(await cap(fourth,5),0);await q('update sb_movies set channel_id=null where id=$1',[removed]);
await q('insert into sb_collection_movies values($1,$2,2)',[co,v2]);assert.equal(await cap(fourth,5),0);await q('delete from sb_collection_movies where movie_id=$1',[v2]);
await q('update sb_channels set owner_id=null,is_official=true where id=$1',[ch]);assert.equal(await cap(fourth,5),0);await q('update sb_channels set owner_id=$1 where id=$2',[a,ch]);
await q('update sb_collections set created_by=$1 where id=$2',[b,co]);assert.equal(await cap(fourth,5),0);await q('update sb_collections set created_by=$1 where id=$2',[a,co]);
assert.equal(await cap(fourth,5),1);assert.equal((await get(fourth)).group_manifest.groups[0].official,true);assert.equal(await cap(fifth,5),1);assert.equal(await count(),5);
await q('delete from sb_v11_release_candidates where id=$1',[old]);await q('update sb_site_pages set settings_json=$1,v11_revision=6 where id=$2',[JSON.stringify(allKinds),site]);assert.equal(await cap(fifth,6),1);assert.deepEqual((await get(fifth)).group_manifest.groups.map(x=>x.kind),['video','playlist','channel','existing-channel','existing-collection']);assert.deepEqual(await get(first),groups);assert.equal((await inspect(fifth)).comparison,'matches');assert.equal(await cap(old,6,b),0);
assert.equal((await q("select has_function_privilege('authenticated','sb_v11_group_guard.build_release_manifest(uuid,jsonb)','execute') as ok"))[0].ok,false);assert.equal((await q("select has_function_privilege('service_role','public.sb_v11_capture_release_candidate(uuid,uuid,bigint,uuid)','execute') as ok"))[0].ok,true);
console.log('PASS all prior cases and exact existing channel/collection owner, order, public-only channel scope, old immutable copy, invalid/foreign/retired refusal, mixed-kind identities, cap and privileges.');await db.close();

```
