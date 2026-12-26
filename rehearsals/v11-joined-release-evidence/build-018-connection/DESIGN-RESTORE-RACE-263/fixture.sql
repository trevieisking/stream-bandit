-- Fictional isolated PG16 schema. No real user rows or service credentials.
create role anon;create role authenticated;create role service_role;
create schema sb_v11_group_guard;
create table public.sb_profiles(id uuid primary key,account_status text,role text,admin_level text);
create table public.sb_site_pages(id uuid primary key,owner_id uuid references sb_profiles(id),page_type text,status text,slug text,settings_json jsonb,v11_revision bigint,updated_at timestamptz default now());
create table public.sb_v11_release_candidates(id uuid primary key,owner_id uuid references sb_profiles(id),site_id uuid references sb_site_pages(id),revision bigint not null,snapshot jsonb not null,group_manifest jsonb,group_manifest_key text not null,unique(owner_id,site_id,revision,group_manifest_key));
alter table sb_v11_release_candidates enable row level security;
revoke all on sb_v11_release_candidates from public,anon,authenticated,service_role;
-- This concurrency fixture uses empty media; existing full PGlite tests cover typed group guards.
create function sb_v11_group_guard.build_release_manifest(p_owner uuid,p_draft jsonb) returns jsonb language sql stable set search_path='' as $$
select case when p_owner is not null and pg_catalog.jsonb_typeof(p_draft->'pages')='array' then '{"version":1,"groups":[]}'::jsonb end
$$;
CREATE OR REPLACE FUNCTION sb_v11_group_guard.release_manifest_key(p_manifest jsonb)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE STRICT
 SET search_path TO ''
AS $function$
 select case when pg_catalog.jsonb_array_length(p_manifest->'groups')=0 then 'legacy-empty'
 else pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(p_manifest::text,'UTF8')),'hex') end;
$function$
;
CREATE OR REPLACE FUNCTION public.sb_v11_capture_release_candidate(p_owner uuid, p_site uuid, p_revision bigint, p_id uuid)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
$function$
;
revoke all on function public.sb_v11_capture_release_candidate(uuid,uuid,bigint,uuid) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_capture_release_candidate(uuid,uuid,bigint,uuid) to service_role;
create function public.fixture_id(n integer) returns uuid language sql immutable as $$select ('00000000-0000-4000-8000-'||lpad(n::text,12,'0'))::uuid$$;
create function public.fixture_doc(t text,p text) returns jsonb language sql immutable as $$select jsonb_build_object('design',jsonb_build_object('title',t,'description','Private fictional site','nav','left','theme',jsonb_build_object('background','#ffffff','menu','#ededed','menuText','#111111','text','#111111'),'brand',jsonb_build_object('header','','footer','','logo','')),'pages',jsonb_build_array(jsonb_build_object('id',fixture_id(999),'title',p,'mode','website','placed','[]'::jsonb,'blocks','[]'::jsonb)),'forms','[]'::jsonb,'address',jsonb_build_object('kind','subdomain','value','fictional'))$$;
do $$declare n int;begin
 for n in 1..3 loop
  insert into sb_profiles values(fixture_id(n),'active','admin','owner');
  insert into sb_site_pages(id,owner_id,page_type,status,slug,settings_json,v11_revision) values(fixture_id(10+n),fixture_id(n),'v11_account_draft','draft','v11-account-draft-'||fixture_id(n)::text,fixture_doc('Old design','Old page'),1);
  if sb_v11_capture_release_candidate(fixture_id(n),fixture_id(10+n),1,fixture_id(20+n))<>1 then raise exception 'initial capture failed';end if;
  update sb_site_pages set settings_json=fixture_doc('Current design','Current page'),v11_revision=2 where id=fixture_id(10+n);
 end loop;
end $$;
