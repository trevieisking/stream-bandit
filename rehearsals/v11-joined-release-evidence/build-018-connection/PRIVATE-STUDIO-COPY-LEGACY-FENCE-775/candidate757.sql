-- LOCAL ONLY: immutable owner-private V3 copy storage, exact current capture/discard, combined quota.
-- Existing V1/V2 rows, readers and 750 hold unchanged. No public API or playback grant yet.
begin;
create table sb_v11_direct_private.studio_direct_candidates757(
 id uuid primary key,owner_id uuid not null,site_id uuid not null references public.sb_site_pages(id) on delete restrict,
 revision bigint not null check(revision between 1 and 9007199254740990),
 snapshot jsonb not null check(jsonb_typeof(snapshot)='object' and octet_length(snapshot::text)<=180000),
 manifest jsonb not null check(jsonb_typeof(manifest)='object' and manifest->'version'='3'::jsonb and manifest->>'audience'='owner-only' and manifest->>'publication'='held' and octet_length(manifest::text)<=180000),
 manifest_key text not null check(manifest_key~'^[a-f0-9]{64}$'),
 review_stamp text not null check(review_stamp~'^[a-f0-9]{64}$'),
 created_at timestamptz not null default clock_timestamp(),
 unique(owner_id,site_id,revision,manifest_key),
 check(manifest_key=encode(sha256(convert_to(manifest::text,'UTF8')),'hex'))
);
create table sb_v11_direct_private.studio_direct_discarded757(
 id uuid primary key,owner_id uuid not null,site_id uuid not null references public.sb_site_pages(id) on delete cascade,
 revision bigint not null check(revision between 1 and 9007199254740990),
 request_id uuid not null,discarded_at timestamptz not null default clock_timestamp(),
 unique(owner_id,site_id,request_id)
);
alter table sb_v11_direct_private.studio_direct_candidates757 enable row level security;
alter table sb_v11_direct_private.studio_direct_discarded757 enable row level security;
revoke all on table sb_v11_direct_private.studio_direct_candidates757,sb_v11_direct_private.studio_direct_discarded757 from public,anon,authenticated,service_role;
create function sb_v11_direct_private.reject_v3_copy_mutation757() returns trigger language plpgsql security definer set search_path='' as $$
begin raise exception 'Private website copy is immutable' using errcode='42501';end$$;
revoke all on function sb_v11_direct_private.reject_v3_copy_mutation757() from public,anon,authenticated,service_role;
create trigger sb_v11_immutable_v3_copy757 before update on sb_v11_direct_private.studio_direct_candidates757 for each row execute function sb_v11_direct_private.reject_v3_copy_mutation757();
create trigger sb_v11_immutable_v3_discard757 before update on sb_v11_direct_private.studio_direct_discarded757 for each row execute function sb_v11_direct_private.reject_v3_copy_mutation757();
-- Keep exact total five across old and new. Existing old path still holds owner 11,
-- with its own old capture hold and validation; this adds only an upper bound and ID collision fence.
create function sb_v11_direct_private.guard_old_copy_quota757() returns trigger language plpgsql security definer set search_path='' as $$
declare old_count bigint;new_count bigint;excluded uuid:=null;
begin
 if tg_table_schema<>'public' or tg_table_name<>'sb_v11_release_candidates' or new.owner_id is null or new.site_id is null or new.id is null or current_setting('transaction_isolation')<>'read committed' then raise exception 'Invalid private copy scope' using errcode='42501';end if;
 if tg_op='UPDATE' then
  if old.id=new.id and old.owner_id=new.owner_id and old.site_id=new.site_id then return new;end if;
  perform pg_advisory_xact_lock(hashtextextended(least(old.owner_id::text,new.owner_id::text),11));perform pg_advisory_xact_lock(hashtextextended(greatest(old.owner_id::text,new.owner_id::text),11));excluded:=old.id;
 else perform pg_advisory_xact_lock(hashtextextended(new.owner_id::text,11));end if;
 perform pg_advisory_xact_lock(hashtextextended(new.id::text,757));
 if exists(select 1 from sb_v11_direct_private.studio_direct_candidates757 c where c.id=new.id) or exists(select 1 from sb_v11_direct_private.studio_direct_discarded757 c where c.id=new.id) then raise exception 'Private copy unavailable' using errcode='42501';end if;
 select count(*) into old_count from public.sb_v11_release_candidates c where c.owner_id=new.owner_id and c.site_id=new.site_id and c.id is distinct from excluded;
 select count(*) into new_count from sb_v11_direct_private.studio_direct_candidates757 c where c.owner_id=new.owner_id and c.site_id=new.site_id;
 if old_count+new_count>=5 then raise exception 'Five saved copies already exist' using errcode='22023';end if;
 return new;
end$$;
revoke all on function sb_v11_direct_private.guard_old_copy_quota757() from public,anon,authenticated,service_role;
create trigger sb_v11_direct_copy_combined_quota757 before insert or update of id,owner_id,site_id on public.sb_v11_release_candidates for each row execute function sb_v11_direct_private.guard_old_copy_quota757();
-- Site edits remain allowed; an existing immutable V3 copy blocks site retirement/deletion/reassignment.
create function sb_v11_direct_private.guard_v3_site_retirement757() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_table_schema<>'public' or tg_table_name<>'sb_site_pages' then raise exception 'Invalid private site scope' using errcode='42501';end if;
 -- Scope this guard to the exact V11 account-draft root. Non-V11 pages
 -- must not inherit its transaction-isolation requirement.
 if old.page_type is distinct from 'v11_account_draft' or old.status is distinct from 'draft' or old.slug is distinct from ('v11-account-draft-'||old.owner_id::text) then
  if tg_op='DELETE' then return old;end if;return new;
 end if;
 if tg_op='UPDATE' and old.id is not distinct from new.id and old.owner_id is not distinct from new.owner_id and old.page_type is not distinct from new.page_type and old.status is not distinct from new.status and old.slug is not distinct from new.slug then return new;end if;
 if current_setting('transaction_isolation')<>'read committed' then raise exception 'Current private copy scope required' using errcode='42501';end if;
 if exists(select 1 from sb_v11_direct_private.studio_direct_candidates757 c where c.site_id=old.id) then raise exception 'Discard saved private website copies before cancellation' using errcode='42501';end if;
 if tg_op='DELETE' then return old;end if;return new;
end$$;
revoke all on function sb_v11_direct_private.guard_v3_site_retirement757() from public,anon,authenticated,service_role;
create trigger sb_v11_hold_v3_copy_site_retirement757 before update of id,owner_id,page_type,status,slug or delete on public.sb_site_pages for each row execute function sb_v11_direct_private.guard_v3_site_retirement757();
create function sb_v11_direct_private.capture_studio_direct_candidate757(p_site uuid,p_revision bigint,p_expected text,p_candidate uuid,p_confirm boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid();prepared jsonb;draft jsonb;r sb_v11_direct_private.studio_direct_candidates757%rowtype;mk text;
begin
 if a is null or p_site is null or p_revision is null or p_revision not between 1 and 9007199254740990 or p_expected is null or p_expected!~'^[a-f0-9]{64}$' or p_candidate is null or p_confirm is distinct from true or current_setting('transaction_isolation')<>'read committed' then raise exception 'Invalid private capture request' using errcode='22023';end if;
 prepared:=sb_v11_direct_private.prepare_studio_direct_capture756(p_site,p_revision,p_expected);mk:=prepared->>'manifestKey';
 if mk is null or prepared->>'reviewStamp' is distinct from p_expected or prepared->'publishEnabled' is distinct from 'false'::jsonb or prepared->'manifest'->'version' is distinct from '3'::jsonb then raise exception 'Private capture unavailable' using errcode='42501';end if;
 select x.settings_json into draft from public.sb_site_pages x where x.id=p_site and x.owner_id=a and x.v11_revision=p_revision and x.page_type='v11_account_draft' and x.status='draft' and x.slug='v11-account-draft-'||a::text for share;
 if not found or prepared->'manifest'->'direct'->>'designSha' is distinct from encode(sha256(convert_to(draft::text,'UTF8')),'hex') then raise exception 'Private capture changed' using errcode='42501';end if;
 perform pg_advisory_xact_lock(hashtextextended(p_candidate::text,757));
 if exists(select 1 from public.sb_v11_release_candidates c where c.id=p_candidate) or exists(select 1 from sb_v11_direct_private.studio_direct_discarded757 c where c.id=p_candidate) or exists(select 1 from sb_v11_direct_private.studio_direct_candidates757 c where c.id=p_candidate and (c.owner_id<>a or c.site_id<>p_site or c.revision<>p_revision or c.manifest_key<>mk or c.review_stamp<>p_expected)) then raise exception 'Private copy unavailable' using errcode='42501';end if;
 select * into r from sb_v11_direct_private.studio_direct_candidates757 c where c.owner_id=a and c.site_id=p_site and c.revision=p_revision and c.manifest_key=mk for share;
 if found then
  if r.id is distinct from p_candidate or r.snapshot is distinct from draft or r.manifest is distinct from prepared->'manifest' or r.review_stamp is distinct from p_expected then raise exception 'Exact private copy already saved; refresh list' using errcode='23505';end if;
  return jsonb_build_object('ok',true,'id',r.id,'revision',p_revision,'version',3,'changed',false,'publishEnabled',false);
 end if;
 if ((select count(*) from public.sb_v11_release_candidates c where c.owner_id=a and c.site_id=p_site)+(select count(*) from sb_v11_direct_private.studio_direct_candidates757 c where c.owner_id=a and c.site_id=p_site))>=5 then raise exception 'Five saved copies already exist' using errcode='22023';end if;
 insert into sb_v11_direct_private.studio_direct_candidates757(id,owner_id,site_id,revision,snapshot,manifest,manifest_key,review_stamp) values(p_candidate,a,p_site,p_revision,draft,prepared->'manifest',mk,p_expected);
 return jsonb_build_object('ok',true,'id',p_candidate,'revision',p_revision,'version',3,'changed',true,'publishEnabled',false);
end$$;
revoke all on function sb_v11_direct_private.capture_studio_direct_candidate757(uuid,bigint,text,uuid,boolean) from public,anon,authenticated,service_role;
-- Discard exact selected copy, not live site/media or any old copy. Scope is current owner/site and revision.
create function sb_v11_direct_private.discard_studio_direct_candidate757(p_site uuid,p_site_revision bigint,p_candidate uuid,p_copy_revision bigint,p_request uuid,p_confirm boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid();r sb_v11_direct_private.studio_direct_candidates757%rowtype;t sb_v11_direct_private.studio_direct_discarded757%rowtype;
begin
 if a is null or p_site is null or p_site_revision is null or p_site_revision not between 1 and 9007199254740990 or p_candidate is null or p_copy_revision is null or p_copy_revision not between 1 and p_site_revision or p_request is null or p_confirm is distinct from true or current_setting('transaction_isolation')<>'read committed' then raise exception 'Invalid private discard request' using errcode='22023';end if;
 perform sb_v11_direct_private.studio_direct_summary751(p_site,p_site_revision);
 perform pg_advisory_xact_lock(hashtextextended(p_candidate::text,757));
 select * into t from sb_v11_direct_private.studio_direct_discarded757 x where x.id=p_candidate for share;
 if found then
  if t.owner_id<>a or t.site_id<>p_site or t.revision<>p_copy_revision or t.request_id<>p_request then raise exception 'Private copy unavailable' using errcode='42501';end if;
  return jsonb_build_object('ok',true,'id',p_candidate,'revision',p_copy_revision,'version',3,'discarded',true,'changed',false);
 end if;
 select * into r from sb_v11_direct_private.studio_direct_candidates757 x where x.id=p_candidate and x.owner_id=a and x.site_id=p_site and x.revision=p_copy_revision for update;
 if not found then raise exception 'Private copy unavailable' using errcode='42501';end if;
 if exists(select 1 from sb_v11_direct_private.studio_direct_discarded757 x where x.owner_id=a and x.site_id=p_site and x.request_id=p_request) then raise exception 'Discard request unavailable' using errcode='42501';end if;
 insert into sb_v11_direct_private.studio_direct_discarded757(id,owner_id,site_id,revision,request_id) values(r.id,a,p_site,r.revision,p_request);
 delete from sb_v11_direct_private.studio_direct_candidates757 where id=r.id;
 return jsonb_build_object('ok',true,'id',p_candidate,'revision',p_copy_revision,'version',3,'discarded',true,'changed',true);
end$$;
revoke all on function sb_v11_direct_private.discard_studio_direct_candidate757(uuid,bigint,uuid,bigint,uuid,boolean) from public,anon,authenticated,service_role;
-- Unified metadata-only list, no raw references or snapshot data.
create function sb_v11_direct_private.list_studio_copies757(p_site uuid,p_site_revision bigint)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid();rows jsonb;
begin
 perform sb_v11_direct_private.studio_direct_summary751(p_site,p_site_revision);
 if exists(select 1 from public.sb_v11_release_candidates x where x.owner_id=a and x.site_id=p_site and (x.revision>p_site_revision or (x.group_manifest is not null and coalesce(x.group_manifest->>'version','') not in('1','2')))) or exists(select 1 from sb_v11_direct_private.studio_direct_candidates757 x where x.owner_id=a and x.site_id=p_site and x.revision>p_site_revision) then raise exception 'Private copy list unavailable' using errcode='42501';end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',v.id,'revision',v.revision,'version',v.version,'createdAt',v.created_at) order by v.created_at desc,v.id),'[]') into rows from (
 select x.id,x.revision,coalesce((x.group_manifest->>'version')::integer,1) version,x.created_at from public.sb_v11_release_candidates x where x.owner_id=a and x.site_id=p_site
 union all select x.id,x.revision,3,x.created_at from sb_v11_direct_private.studio_direct_candidates757 x where x.owner_id=a and x.site_id=p_site) v;
 if jsonb_array_length(rows)>5 or (select count(distinct x->>'id') from jsonb_array_elements(rows) x)<>jsonb_array_length(rows) then raise exception 'Private copy list unavailable' using errcode='42501';end if;
 return jsonb_build_object('ok',true,'siteId',p_site,'revision',p_site_revision,'candidates',rows);
end$$;
revoke all on function sb_v11_direct_private.list_studio_copies757(uuid,bigint) from public,anon,authenticated,service_role;
commit;
