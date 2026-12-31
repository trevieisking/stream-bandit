# Snapshot 222 — existing owned video and playlist manifests

Actual migration 20261225150824_sb_v11_freeze_existing_video_and_playlist applied on original project, two constraints validated, one historical null candidate and one draft unchanged; current draft valid, RLS and capture privileges unchanged. Fictional database replay and mixed media browser fixture passed. 218/218 worker tests; 45 routes, only Studio changed; CSP hashes and 33 unsigned denials passed. No live capture with owner data, no playback grants or publication. Existing channels and collections remain references pending exact ownership mapping; source bytes/URLs are not frozen. Historical candidates immutable. UI rollback 221 safe with newer manifest retained; don't narrow constraints or downgrade manifest helper if newer records exist.

## Exact SQL
```sql
-- Preserve historical empty manifests; expand current capture to exact owned published videos and playlists.
alter table public.sb_v11_release_candidates add constraint sb_v11_release_manifest_shape_v2
check (
 (group_manifest is null and group_manifest_key='legacy-empty' and not pg_catalog.jsonb_path_exists(snapshot,'$.pages[*].blocks[*] ? (@.type == "draft-channel" || @.type == "draft-collection")'))
 or (group_manifest is not null and pg_catalog.jsonb_typeof(group_manifest)='object'
  and group_manifest->'version'='1'::jsonb and pg_catalog.jsonb_typeof(group_manifest->'groups')='array'
  and pg_catalog.octet_length(group_manifest::text)<=180000
  and ((pg_catalog.jsonb_array_length(group_manifest->'groups')=0 and group_manifest_key='legacy-empty'
        and not pg_catalog.jsonb_path_exists(snapshot,'$.pages[*].blocks[*] ? (@.type == "draft-channel" || @.type == "draft-collection")'))
       or (pg_catalog.jsonb_array_length(group_manifest->'groups')>0 and group_manifest_key~'^[0-9a-f]{64}$'
        and pg_catalog.jsonb_path_exists(snapshot,'$.pages[*].blocks[*] ? (@.type == "draft-channel" || @.type == "draft-collection" || @.type == "video" || @.type == "playlist")'))))
);
alter table public.sb_v11_release_candidates drop constraint sb_v11_release_manifest_shape;
-- Internal release-manifest projection only. No capture/publication access is enabled.
-- Called from a future atomic capture/check transaction after owner and site scope checks.
create or replace function sb_v11_group_guard.build_release_manifest(p_owner uuid,p_draft jsonb)
returns jsonb language plpgsql stable security invoker set search_path='' as $$
declare
 page jsonb; block jsonb; p_id uuid; b_id uuid; g_id uuid; group_kind text; label text;
 total int; eligible int; distinct_count int; playlist_public boolean; entries jsonb; manifest jsonb:='[]'::jsonb;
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
   if coalesce(block->>'type','') not in ('draft-channel','draft-collection','video','playlist') then continue; end if;
   if page->>'mode' is distinct from 'video' or coalesce(page->>'id','')!~*uuid_re or coalesce(block->>'id','')!~*uuid_re or coalesce(block->>'sourceId','')!~*uuid_re or (select count(*) from pg_catalog.jsonb_object_keys(block))<>3 then return null; end if;
   p_id:=(page->>'id')::uuid;b_id:=(block->>'id')::uuid;g_id:=(block->>'sourceId')::uuid;group_kind:=case when block->>'type' in ('video','playlist') then block->>'type' else substring(block->>'type' from 7) end;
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

create or replace function public.sb_v11_capture_release_candidate(p_owner uuid,p_site uuid,p_revision bigint,p_id uuid)
returns integer language plpgsql security definer set search_path='' as $function$
declare draft jsonb; actual bigint; manifest jsonb; manifest_key text; existing record;
begin
 if p_owner is null or p_site is null or p_id is null or p_revision is null or p_revision<1 then return 0; end if;
 perform 1 from public.sb_profiles where id=p_owner and account_status='active' and (role='admin' or admin_level='owner'); if not found then return 0; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_owner::text,11));
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_owner::text,23));
 perform 1 from public.sb_profiles where id=p_owner and account_status='active' and (role='admin' or admin_level='owner') for update; if not found then return 0; end if;
 select settings_json,v11_revision into draft,actual from public.sb_site_pages where id=p_site and owner_id=p_owner and status='draft' and page_type='v11_account_draft' and slug='v11-account-draft-'||p_owner::text for update;
 if not found or actual is distinct from p_revision or draft is null or pg_catalog.jsonb_typeof(draft->'design') is distinct from 'object' or pg_catalog.jsonb_typeof(draft->'pages') is distinct from 'array' then return 0; end if;
 if pg_catalog.jsonb_array_length(draft->'pages')=0 or pg_catalog.octet_length(draft::text)>180000 then return 0; end if;
 manifest:=sb_v11_group_guard.build_release_manifest(p_owner,draft);if manifest is null then return 0; end if;
 manifest_key:=sb_v11_group_guard.release_manifest_key(manifest);
 select c.snapshot,c.group_manifest into existing from public.sb_v11_release_candidates c where c.owner_id=p_owner and c.site_id=p_site and c.revision=p_revision and c.group_manifest_key=manifest_key;
 if found then return case when existing.snapshot=draft and coalesce(existing.group_manifest,'{"version":1,"groups":[]}'::jsonb)=manifest then 1 else 0 end; end if;
 if (select pg_catalog.count(*) from public.sb_v11_release_candidates where owner_id=p_owner and site_id=p_site)>=5 then return 0; end if;
 insert into public.sb_v11_release_candidates(id,owner_id,site_id,revision,snapshot,group_manifest,group_manifest_key) values(p_id,p_owner,p_site,p_revision,draft,manifest,manifest_key);
 return 1;
end;
$function$;


```

## Disposable PGlite test
Paths refer to previous saved checkout and test folders.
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
await load('./extend.sql');assert.equal((await inspect(old)).comparison,'mismatch');assert.deepEqual(await get(old),prior);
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
console.log('PASS old immutable candidate, video + playlist exact ownership/order/audience, legacy/typed mix, stale/foreign/retired/draft refusal, duplicate retry at cap, exact discard, privileges.');await db.close();

```
