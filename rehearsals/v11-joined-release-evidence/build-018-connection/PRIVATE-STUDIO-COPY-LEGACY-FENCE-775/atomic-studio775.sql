-- Candidate atomic owner-private V11 Studio direct-inclusive copy connection. NOT INSTALLED.
-- Previous tested SQL stages, including SB775 canonical root fence and owner binding FK.
begin;
set local lock_timeout = '5s';
set local statement_timeout = '30s';

-- SOURCE candidate750.sql cee15e9d931005664fe702a1570e554b65f97a002637da00a80756bd2fb48763
-- SB750 local-only: separate typed direct-inclusive Studio binding.
-- No activation on the actual host until capture, visitor and exact browser contracts verified.
do $$begin
 if md5(pg_get_functiondef('sb_v11_external_private.studio_mixed_summary(uuid,bigint)'::regprocedure)) is distinct from '3cac520af10ef46d92be11a2af4a6383' or md5(pg_get_functiondef('sb_v11_direct_private.mixed_order747(text,text,uuid,text,bigint,jsonb,uuid,boolean)'::regprocedure)) is distinct from '769c3ef09233c17ba6ac47715a3a6b77' or md5(pg_get_functiondef('sb_v11_direct_private.mixed_queue748(text,text,uuid,text,bigint,integer,jsonb,boolean)'::regprocedure)) is distinct from '1f6f18f2d7efdd021255a0490f906457' then raise exception 'Exact group/Studio projection changed';end if;
end$$;
create table sb_v11_direct_private.studio_direct_bindings750(
 owner_id uuid not null,site_id uuid not null,page_id uuid not null,block_id uuid not null,
 site_revision bigint not null check(site_revision between 1 and 9007199254740990),
 site_stamp text not null check(site_stamp~'^[a-f0-9]{64}$'),
 group_kind text not null check(group_kind in('playlist','channel','collection')),group_id uuid not null,
 group_scope text not null check(group_scope~'^[a-f0-9]{64}$'),group_revision bigint not null check(group_revision between 1 and 9007199254740990),
 revision bigint not null check(revision between 1 and 9007199254740990),active boolean not null,
 last_request uuid not null,last_digest text not null check(last_digest~'^[a-f0-9]{64}$'),
 primary key(owner_id,site_id,page_id,block_id),unique(owner_id,last_request)
);
alter table sb_v11_direct_private.studio_direct_bindings750 enable row level security;
revoke all on sb_v11_direct_private.studio_direct_bindings750 from public,anon,authenticated,service_role;
create function sb_v11_direct_private.studio_direct_binding750(p_action text,p_site uuid,p_page uuid,p_block uuid,p_site_revision bigint,p_site_stamp text,p_expected bigint,p_group_scope text,p_group_revision bigint,p_request uuid,p_confirm boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid();j jsonb:=auth.jwt();sid uuid;t timestamptz:=clock_timestamp();s record;
 pg jsonb;b jsonb;kind text;gid uuid;stamp text;candidate jsonb;queue jsonb;rec sb_v11_direct_private.studio_direct_bindings750%rowtype;present boolean;valid_current boolean:=false;dg text;result jsonb;changed boolean:=false;
begin
 if a is null or j->>'role' is distinct from 'authenticated' or j->>'is_anonymous' is distinct from 'false' or coalesce(j->>'session_id','')!~'^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$' or public.sb_is_owner() is distinct from true or current_setting('transaction_isolation')<>'read committed' then raise exception 'Denied' using errcode='42501';end if;
 if p_action is null or p_action not in('read','bind','detach','queue') or p_site is null or p_page is null or p_block is null or p_site_revision is null or p_site_revision not between 1 and 9007199254740990 then raise exception 'Invalid request' using errcode='22023';end if;
 if p_action='read' then
  if p_site_stamp is not null or p_expected is not null or p_group_scope is not null or p_group_revision is not null or p_request is not null or p_confirm is distinct from false then raise exception 'Invalid read' using errcode='22023';end if;
 elsif p_action='queue' then
  if p_site_stamp is null or p_site_stamp!~'^[a-f0-9]{64}$' or p_expected is null or p_expected not between 1 and 9007199254740990 or p_group_scope is not null or p_group_revision is not null or p_request is not null or p_confirm is distinct from true then raise exception 'Invalid queue' using errcode='22023';end if;
 else
  if p_site_stamp is null or p_site_stamp!~'^[a-f0-9]{64}$' or p_expected is null or p_expected not between 0 and 9007199254740989 or p_request is null or p_confirm is distinct from true then raise exception 'Invalid write' using errcode='22023';end if;
  if p_action='bind' and (p_group_scope is null or p_group_scope!~'^[a-f0-9]{64}$' or p_group_revision is null or p_group_revision not between 1 and 9007199254740990) or p_action='detach' and (p_group_scope is not null or p_group_revision is not null) then raise exception 'Invalid binding' using errcode='22023';end if;
 end if;
 -- Serialize with existing capture (11 then 23) and group order (23 then 713).
 perform pg_advisory_xact_lock(hashtextextended(a::text,11));perform pg_advisory_xact_lock(hashtextextended(a::text,23));
 sid:=(j->>'session_id')::uuid;
 perform 1 from auth.users u where u.id=a and u.deleted_at is null and not u.is_anonymous and u.email_confirmed_at is not null and lower(u.email)=lower(j->>'email') and (u.banned_until is null or u.banned_until<=t) for share;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 perform 1 from auth.sessions x where x.id=sid and x.user_id=a and (x.not_after is null or x.not_after>t) for share;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 perform 1 from public.sb_profiles x where x.id=a and x.account_status='active' and public.sb_is_owner() for share;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 select x.id,x.created_at,x.settings_json,x.xmin,x.ctid into s from public.sb_site_pages x
 where x.id=p_site and x.owner_id=a and x.page_type='v11_account_draft' and x.status='draft' and x.slug='v11-account-draft-'||a::text and x.v11_revision=p_site_revision for share;
 if not found or jsonb_typeof(s.settings_json) is distinct from 'object' or jsonb_typeof(s.settings_json->'pages') is distinct from 'array' or jsonb_array_length(s.settings_json->'pages')>12 then raise exception 'Site changed' using errcode='42501';end if;
 stamp:=sb_v11_external_private.destination_fingerprint('studio-site',p_site,a,s.created_at,p_page::text,p_block::text,p_site_revision,s.xmin,s.ctid,pg_current_xact_id());
 if stamp is null or (p_action<>'read' and stamp is distinct from p_site_stamp) then raise exception 'Site changed' using errcode='42501';end if;
 if (select count(*) from jsonb_array_elements(s.settings_json->'pages') x where x->>'id'=p_page::text)=1 then
  select x into pg from jsonb_array_elements(s.settings_json->'pages') x where x->>'id'=p_page::text;
  if pg->>'mode'='video' and jsonb_typeof(pg->'blocks')='array' and jsonb_array_length(pg->'blocks')<=30 and (select count(*) from jsonb_array_elements(pg->'blocks') x where x->>'id'=p_block::text)=1 then
   select x into b from jsonb_array_elements(pg->'blocks') x where x->>'id'=p_block::text;
   if jsonb_typeof(b)='object' and (select count(*) from jsonb_object_keys(b))=3 and b->>'type' in('draft-playlist','draft-channel','draft-collection') and coalesce(b->>'sourceId','')~'^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$' then
    kind:=substring(b->>'type' from 7);gid:=(b->>'sourceId')::uuid;
   end if;
  end if;
 end if;
 select * into rec from sb_v11_direct_private.studio_direct_bindings750 x where x.owner_id=a and x.site_id=p_site and x.page_id=p_page and x.block_id=p_block for update;present:=found;
 if gid is null and (not present or p_action in('bind','queue')) then raise exception 'Block unavailable' using errcode='42501';end if;
 if gid is not null and p_action<>'detach' then
  begin candidate:=sb_v11_direct_private.mixed_order747('read',kind,gid,null,null,null,null,false);exception when sqlstate '42501' then candidate:=null;end;
  valid_current:=candidate is not null and candidate->>'orderKind'='direct-mixed' and candidate->>'state'='saved' and (candidate->>'staleCount')::int=0 and (candidate->>'missingNativeCount')::int=0 and jsonb_typeof(candidate->'order')='array' and jsonb_array_length(candidate->'order') between 1 and 200 and exists(select 1 from jsonb_array_elements(candidate->'order') r where r->>'kind'='direct');
 end if;
 if p_action='queue' then
  if not present or not rec.active or rec.revision<>p_expected or rec.site_revision<>p_site_revision or rec.site_stamp<>stamp or rec.group_kind<>kind or rec.group_id<>gid or not valid_current or rec.group_scope is distinct from candidate->>'scope' or rec.group_revision is distinct from (candidate->>'revision')::bigint then raise exception 'Binding unavailable; reopen' using errcode='42501';end if;
  queue:=sb_v11_direct_private.mixed_queue748('queue',kind,gid,rec.group_scope,rec.group_revision,null,null,true);
  return jsonb_build_object('ok',true,'siteId',p_site,'pageId',p_page,'blockId',p_block,'siteRevision',p_site_revision,'siteStamp',stamp,'bindingRevision',rec.revision,'queue',queue);
 end if;
 if p_action in('bind','detach') then
  if p_action='bind' then
   if not valid_current or p_group_scope is distinct from candidate->>'scope' or p_group_revision is distinct from (candidate->>'revision')::bigint then raise exception 'Group changed; reopen' using errcode='42501';end if;
   queue:=sb_v11_direct_private.mixed_queue748('queue',kind,gid,p_group_scope,p_group_revision,null,null,true);
   if queue is null or queue->>'ok' is distinct from 'true' then raise exception 'Group unavailable' using errcode='42501';end if;
  elsif not present then raise exception 'Binding unavailable' using errcode='42501';end if;
  dg:=encode(sha256(convert_to(jsonb_build_array(p_action,p_site,p_page,p_block,p_site_revision,p_site_stamp,p_expected,p_group_scope,p_group_revision,p_request)::text,'UTF8')),'hex');
  if present and rec.last_request=p_request then
   if rec.last_digest<>dg then raise exception 'Request changed' using errcode='23505';end if;
  else
   if (present and rec.revision<>p_expected) or (not present and p_expected<>0) then raise exception 'Binding changed; reopen' using errcode='23505';end if;
   if not present then
    if (select count(*) from sb_v11_direct_private.studio_direct_bindings750 where owner_id=a)>=300 then raise exception 'Binding limit' using errcode='22023';end if;
    insert into sb_v11_direct_private.studio_direct_bindings750 values(a,p_site,p_page,p_block,p_site_revision,stamp,kind,gid,p_group_scope,p_group_revision,1,true,p_request,dg) returning * into rec;
   elsif p_action='bind' then
    update sb_v11_direct_private.studio_direct_bindings750 x set site_revision=p_site_revision,site_stamp=stamp,group_kind=kind,group_id=gid,group_scope=p_group_scope,group_revision=p_group_revision,revision=rec.revision+1,active=true,last_request=p_request,last_digest=dg where x.owner_id=a and x.site_id=p_site and x.page_id=p_page and x.block_id=p_block returning * into rec;
   else
    update sb_v11_direct_private.studio_direct_bindings750 x set revision=rec.revision+1,active=false,last_request=p_request,last_digest=dg where x.owner_id=a and x.site_id=p_site and x.page_id=p_page and x.block_id=p_block returning * into rec;
   end if;
   present:=true;changed:=true;
  end if;
 end if;
 result:=jsonb_build_object('ok',true,'siteId',p_site,'pageId',p_page,'blockId',p_block,'siteRevision',p_site_revision,'siteStamp',stamp,'bindingRevision',case when present then rec.revision else 0 end,'status',case when not present or not rec.active then 'not-bound' when rec.site_revision=p_site_revision and rec.site_stamp=stamp and rec.group_kind=kind and rec.group_id=gid and valid_current and rec.group_scope=candidate->>'scope' and rec.group_revision=(candidate->>'revision')::bigint then 'bound' else 'needs-review' end,'candidate',case when valid_current then jsonb_build_object('kind',kind,'groupId',gid,'scope',candidate->>'scope','revision',(candidate->>'revision')::bigint,'count',jsonb_array_length(candidate->'order'),'directCount',(select count(*) from jsonb_array_elements(candidate->'order') r where r->>'kind'='direct')) else null end);
 if p_action<>'read' then result:=result||jsonb_build_object('changed',changed);end if;
 return result;
end$$;
revoke all on function sb_v11_direct_private.studio_direct_binding750(text,uuid,uuid,uuid,bigint,text,bigint,text,bigint,uuid,boolean) from public,anon,authenticated,service_role;
grant execute on function sb_v11_direct_private.studio_direct_binding750(text,uuid,uuid,uuid,bigint,text,bigint,text,bigint,uuid,boolean) to authenticated;
create function public.sb_v11_private_studio_direct_binding(p_action text,p_site uuid,p_page uuid,p_block uuid,p_site_revision bigint,p_site_stamp text,p_expected bigint,p_group_scope text,p_group_revision bigint,p_request uuid,p_confirm boolean)
returns jsonb language sql security invoker set search_path='' as $$select sb_v11_direct_private.studio_direct_binding750(p_action,p_site,p_page,p_block,p_site_revision,p_site_stamp,p_expected,p_group_scope,p_group_revision,p_request,p_confirm)$$;
revoke all on function public.sb_v11_private_studio_direct_binding(text,uuid,uuid,uuid,bigint,text,bigint,text,bigint,uuid,boolean) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_private_studio_direct_binding(text,uuid,uuid,uuid,bigint,text,bigint,text,bigint,uuid,boolean) to authenticated;
create function sb_v11_direct_private.hold_studio_direct_capture750() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if TG_TABLE_SCHEMA<>'public' or TG_TABLE_NAME<>'sb_v11_release_candidates' then raise exception 'Invalid trigger scope';end if;
 -- Existing release capture already holds owner 11. Direct service insertion must serialize too.
 if new.owner_id is null or new.site_id is null or current_setting('transaction_isolation')<>'read committed' then raise exception 'Invalid capture scope' using errcode='42501';end if;
 if TG_OP='UPDATE' and old.owner_id is distinct from new.owner_id then
  perform pg_advisory_xact_lock(hashtextextended(least(old.owner_id::text,new.owner_id::text),11));perform pg_advisory_xact_lock(hashtextextended(greatest(old.owner_id::text,new.owner_id::text),11));
 else perform pg_advisory_xact_lock(hashtextextended(new.owner_id::text,11));end if;
 if exists(select 1 from sb_v11_direct_private.studio_direct_bindings750 x where x.owner_id=new.owner_id and x.site_id=new.site_id and x.active) then raise exception 'Private direct-inclusive placement release capture unavailable' using errcode='42501';end if;
 if TG_OP='UPDATE' then
  if exists(select 1 from sb_v11_direct_private.studio_direct_bindings750 x where x.owner_id=old.owner_id and x.site_id=old.site_id and x.active) then raise exception 'Private direct-inclusive placement release capture unavailable' using errcode='42501';end if;
 end if;
 return new;
end$$;
revoke all on function sb_v11_direct_private.hold_studio_direct_capture750() from public,anon,authenticated,service_role;
create trigger sb_v11_00_direct_studio_capture_hold750 before insert or update of snapshot,owner_id,site_id,revision on public.sb_v11_release_candidates for each row execute function sb_v11_direct_private.hold_studio_direct_capture750();
create function sb_v11_direct_private.hold_active_studio_direct_retirement750() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if old.page_type is distinct from 'v11_account_draft' or old.status is distinct from 'draft' or old.slug is distinct from ('v11-account-draft-'||old.owner_id::text) then
  if tg_op='DELETE' then return old;end if;return new;
 end if;
 if tg_op='UPDATE' then
  if new.page_type is distinct from 'v11_account_retired' and coalesce(new.slug,'') not like 'v11-account-draft-retired-%' then return new;end if;
 end if;
 if current_setting('transaction_isolation') is distinct from 'read committed' then raise exception 'Current private placement state required' using errcode='42501';end if;
 -- Binding mutations lock the same profile then the exact root for share; retirement locks the profile/root for update.
 -- This root fence needs no new advisory lock or data mutation, and sees current active references under READ COMMITTED.
 if exists(select 1 from sb_v11_direct_private.studio_direct_bindings750 b where b.owner_id=old.owner_id and b.site_id=old.id and b.active) then
  raise exception 'Detach active direct-inclusive playback placements before cancellation' using errcode='42501';
 end if;
 if tg_op='DELETE' then return old;end if;return new;
end$$;
revoke all on function sb_v11_direct_private.hold_active_studio_direct_retirement750() from public,anon,authenticated,service_role;
create trigger sb_v11_hold_active_studio_direct_retirement750 before update of page_type,status,slug or delete on public.sb_site_pages for each row execute function sb_v11_direct_private.hold_active_studio_direct_retirement750();

-- SOURCE candidate751.sql 979480c6f501b48fd1430a65622b37c26ed7507b578fb1e34190e9ba9fe0f549
-- Local-only summary for active direct-inclusive private Studio bindings, including removed blocks.
do $$begin if md5(pg_get_functiondef('sb_v11_external_private.studio_mixed_summary(uuid,bigint)'::regprocedure)) is distinct from '3cac520af10ef46d92be11a2af4a6383' then raise exception 'Original summary changed';end if;end$$;
create function sb_v11_direct_private.studio_direct_summary751(p_site uuid,p_site_revision bigint)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid();j jsonb:=auth.jwt();sid uuid;t timestamptz:=clock_timestamp();s record;rec sb_v11_direct_private.studio_direct_bindings750%rowtype;pg jsonb;b jsonb;stamp text;present boolean;out jsonb:='[]'::jsonb;
begin
 if a is null or j->>'role' is distinct from 'authenticated' or j->>'is_anonymous' is distinct from 'false' or coalesce(j->>'session_id','')!~'^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$' or public.sb_is_owner() is distinct from true or current_setting('transaction_isolation')<>'read committed' then raise exception 'Denied' using errcode='42501';end if;
 if p_site is null or p_site_revision is null or p_site_revision not between 1 and 9007199254740990 then raise exception 'Invalid request' using errcode='22023';end if;
 -- Serialize with existing capture (11 then 23) and group order (23 then 713).
 perform pg_advisory_xact_lock(hashtextextended(a::text,11));perform pg_advisory_xact_lock(hashtextextended(a::text,23));
 sid:=(j->>'session_id')::uuid;
 perform 1 from auth.users u where u.id=a and u.deleted_at is null and not u.is_anonymous and u.email_confirmed_at is not null and lower(u.email)=lower(j->>'email') and (u.banned_until is null or u.banned_until<=t) for share;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 perform 1 from auth.sessions x where x.id=sid and x.user_id=a and (x.not_after is null or x.not_after>t) for share;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 perform 1 from public.sb_profiles x where x.id=a and x.account_status='active' and public.sb_is_owner() for share;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 select x.id,x.created_at,x.settings_json,x.xmin,x.ctid into s from public.sb_site_pages x
 where x.id=p_site and x.owner_id=a and x.page_type='v11_account_draft' and x.status='draft' and x.slug='v11-account-draft-'||a::text and x.v11_revision=p_site_revision for share;
 if not found or jsonb_typeof(s.settings_json) is distinct from 'object' or jsonb_typeof(s.settings_json->'pages') is distinct from 'array' or jsonb_array_length(s.settings_json->'pages')>12 then raise exception 'Site changed' using errcode='42501';end if;
 -- Return only current owner/site active binding identities and current design state.
 if (select count(*) from sb_v11_direct_private.studio_direct_bindings750 x where x.owner_id=a and x.site_id=p_site and x.active)>300 then raise exception 'Binding limit' using errcode='22023';end if;
 for rec in select x.* from sb_v11_direct_private.studio_direct_bindings750 x where x.owner_id=a and x.site_id=p_site and x.active order by x.page_id,x.block_id for share loop
  pg:=null;b:=null;present:=false;
  if (select count(*) from jsonb_array_elements(s.settings_json->'pages') x where x->>'id'=rec.page_id::text)=1 then
   select x into pg from jsonb_array_elements(s.settings_json->'pages') x where x->>'id'=rec.page_id::text;
   if pg->>'mode'='video' and jsonb_typeof(pg->'blocks')='array' and jsonb_array_length(pg->'blocks')<=30 and (select count(*) from jsonb_array_elements(pg->'blocks') x where x->>'id'=rec.block_id::text)=1 then
    select x into b from jsonb_array_elements(pg->'blocks') x where x->>'id'=rec.block_id::text;
    if jsonb_typeof(b)='object' and (select count(*) from jsonb_object_keys(b))=3 and b->>'type'='draft-'||rec.group_kind and b->>'sourceId'=rec.group_id::text then present:=true;end if;
   end if;
  end if;
  stamp:=sb_v11_external_private.destination_fingerprint('studio-site',p_site,a,s.created_at,rec.page_id::text,rec.block_id::text,p_site_revision,s.xmin,s.ctid,pg_current_xact_id());
  if stamp is null then raise exception 'Site changed' using errcode='42501';end if;
  out:=out||jsonb_build_array(jsonb_build_object('pageId',rec.page_id,'blockId',rec.block_id,'bindingRevision',rec.revision,'placementPresent',present,'designCurrent',present and rec.site_revision=p_site_revision and rec.site_stamp=stamp));
 end loop;
 return jsonb_build_object('ok',true,'siteId',p_site,'siteRevision',p_site_revision,'bindings',out);
end$$;
revoke all on function sb_v11_direct_private.studio_direct_summary751(uuid,bigint) from public,anon,authenticated,service_role;
grant execute on function sb_v11_direct_private.studio_direct_summary751(uuid,bigint) to authenticated;
create function public.sb_v11_private_studio_direct_summary(p_site uuid,p_site_revision bigint)
returns jsonb language sql security invoker set search_path='' as $$select sb_v11_direct_private.studio_direct_summary751(p_site,p_site_revision)$$;
revoke all on function public.sb_v11_private_studio_direct_summary(uuid,bigint) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_private_studio_direct_summary(uuid,bigint) to authenticated;

-- SOURCE candidate752.sql 11fec807875d99d3a724efc3fa7c173e13e5c1d01ba57dc1371906ef33794cd1
-- LOCAL ONLY exact private saved Studio direct queue selection and deliberate source load.
create function sb_v11_direct_private.studio_direct_play752(p_action text,p_site uuid,p_page uuid,p_block uuid,p_site_revision bigint,p_site_stamp text,p_binding_revision bigint,p_kind text,p_group uuid,p_group_scope text,p_group_revision bigint,p_index integer,p_ref jsonb,p_confirm boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare scoped jsonb;q jsonb;selected jsonb;
begin
 if p_action is null or p_action not in('queue','select','load') or p_confirm is distinct from true or p_kind is null or p_kind not in('playlist','channel','collection') or p_group is null or p_group_scope is null or p_group_scope!~'^[a-f0-9]{64}$' or p_group_revision is null or p_group_revision not between 1 and 9007199254740990 then raise exception 'Invalid queue request' using errcode='22023';end if;
 if p_action='queue' then
  if p_index is not null or p_ref is not null then raise exception 'Invalid queue request' using errcode='22023';end if;
 else
  if p_index is null or p_index not between 0 and 199 or p_ref is null or jsonb_typeof(p_ref) is distinct from 'object' then raise exception 'Invalid selected position' using errcode='22023';end if;
 end if;
 -- Same transaction: this holds current owner/account/session, site generation,
 -- exact saved block, binding CAS, and current 747/748 group fences.
 scoped:=sb_v11_direct_private.studio_direct_binding750('queue',p_site,p_page,p_block,p_site_revision,p_site_stamp,p_binding_revision,null,null,null,true);
 if scoped is null or scoped->>'ok' is distinct from 'true' or scoped->>'siteId' is distinct from p_site::text or scoped->>'pageId' is distinct from p_page::text or scoped->>'blockId' is distinct from p_block::text or scoped->>'siteStamp' is distinct from p_site_stamp or (scoped->>'siteRevision')::bigint is distinct from p_site_revision or (scoped->>'bindingRevision')::bigint is distinct from p_binding_revision then raise exception 'Studio binding unavailable' using errcode='42501';end if;
 q:=scoped->'queue';
 if q is null or q->>'ok' is distinct from 'true' or q->>'kind' is distinct from p_kind or q->>'groupId' is distinct from p_group::text or q->>'scope' is distinct from p_group_scope or (q->>'revision')::bigint is distinct from p_group_revision then raise exception 'Studio group scope unavailable' using errcode='42501';end if;
 if p_action='queue' then return scoped;end if;
 selected:=sb_v11_direct_private.mixed_queue748(p_action,p_kind,p_group,p_group_scope,p_group_revision,p_index,p_ref,true);
 if selected is null or selected->>'ok' is distinct from 'true' or selected->>'kind' is distinct from p_kind or selected->>'groupId' is distinct from p_group::text or selected->>'scope' is distinct from p_group_scope or (selected->>'revision')::bigint is distinct from p_group_revision or (selected->>'index')::int is distinct from p_index or selected->'entry' is distinct from (q->'entries'->p_index) then raise exception 'Studio queue position unavailable' using errcode='42501';end if;
 return scoped||jsonb_build_object('queue',selected);
end$$;
revoke all on function sb_v11_direct_private.studio_direct_play752(text,uuid,uuid,uuid,bigint,text,bigint,text,uuid,text,bigint,integer,jsonb,boolean) from public,anon,authenticated,service_role;
grant execute on function sb_v11_direct_private.studio_direct_play752(text,uuid,uuid,uuid,bigint,text,bigint,text,uuid,text,bigint,integer,jsonb,boolean) to authenticated;
create function public.sb_v11_private_studio_direct_play(p_action text,p_site uuid,p_page uuid,p_block uuid,p_site_revision bigint,p_site_stamp text,p_binding_revision bigint,p_kind text,p_group uuid,p_group_scope text,p_group_revision bigint,p_index integer,p_ref jsonb,p_confirm boolean)
returns jsonb language sql security invoker set search_path='' as $$select sb_v11_direct_private.studio_direct_play752(p_action,p_site,p_page,p_block,p_site_revision,p_site_stamp,p_binding_revision,p_kind,p_group,p_group_scope,p_group_revision,p_index,p_ref,p_confirm)$$;
revoke all on function public.sb_v11_private_studio_direct_play(text,uuid,uuid,uuid,bigint,text,bigint,text,uuid,text,bigint,integer,jsonb,boolean) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_private_studio_direct_play(text,uuid,uuid,uuid,bigint,text,bigint,text,uuid,text,bigint,integer,jsonb,boolean) to authenticated;
-- SB722 private read-only current saved-site active placement index; no stale source details.

-- SOURCE candidate754.sql 0d5206226f2914c32b7ecee07009c46a6643661db4ebb9a9b1b742f44211a484
-- Local preparation only. Internal typed, rights-scoped projection; no capture write or new API.
-- Existing old manifests and capture/retirement holds unchanged.
create function sb_v11_direct_private.project_studio_direct_capture754(p_site uuid,p_revision bigint,p_expected text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid();s jsonb;b jsonb;r jsonb;q jsonb;e jsonb;ref jsonb;entries jsonb;placements jsonb:='[]';proof jsonb:='[]';rights_proof jsonb;site jsonb;m record;d record;src record;source_version text;rights text;intent text;audience text;hold text;pos int;n int:=0;body jsonb;stamp text;
begin
 if p_site is null or p_revision is null or p_revision not between 1 and 9007199254740990 or (p_expected is not null and p_expected!~'^[a-f0-9]{64}$') or current_setting('transaction_isolation')<>'read committed' then raise exception 'Invalid private capture review' using errcode='22023';end if;
 s:=sb_v11_direct_private.studio_direct_summary751(p_site,p_revision);
 if s->>'ok' is distinct from 'true' or jsonb_typeof(s->'bindings') is distinct from 'array' or jsonb_array_length(s->'bindings') not between 1 and 32 then raise exception 'Direct binding unavailable' using errcode='42501';end if;
 select x.settings_json into site from public.sb_site_pages x where x.id=p_site and x.owner_id=a and x.page_type='v11_account_draft' and x.status='draft' and x.v11_revision=p_revision for share;
 if not found or jsonb_typeof(site) is distinct from 'object' or octet_length(site::text)>180000 then raise exception 'Site changed' using errcode='42501';end if;
 for b in select value from jsonb_array_elements(s->'bindings') loop
  if b->>'designCurrent' is distinct from 'true' or b->>'placementPresent' is distinct from 'true' then raise exception 'Direct placement needs review' using errcode='42501';end if;
  r:=sb_v11_direct_private.studio_direct_binding750('read',p_site,(b->>'pageId')::uuid,(b->>'blockId')::uuid,p_revision,null,null,null,null,null,false);
  if r->>'status' is distinct from 'bound' or r->'bindingRevision' is distinct from b->'bindingRevision' then raise exception 'Direct placement changed' using errcode='42501';end if;
  q:=sb_v11_direct_private.studio_direct_binding750('queue',p_site,(b->>'pageId')::uuid,(b->>'blockId')::uuid,p_revision,r->>'siteStamp',(b->>'bindingRevision')::bigint,null,null,null,true);
  if q->>'ok' is distinct from 'true' or q->'queue'->>'ok' is distinct from 'true' or q->'queue'->>'orderKind' is distinct from 'direct-mixed' or q->'queue'->'scope' is distinct from r->'candidate'->'scope' or q->'queue'->'revision' is distinct from r->'candidate'->'revision' or q->'queue'->'kind' is distinct from r->'candidate'->'kind' or q->'queue'->'groupId' is distinct from r->'candidate'->'groupId' or jsonb_typeof(q->'queue'->'entries') is distinct from 'array' or jsonb_array_length(q->'queue'->'entries') not between 1 and 200 then raise exception 'Direct order changed' using errcode='42501';end if;
  pos:=0;entries:='[]';
  for e in select value from jsonb_array_elements(q->'queue'->'entries') loop
   n:=n+1;if n>400 then raise exception 'Capture review limit' using errcode='22023';end if;
   if coalesce(e->>'id','')!~'^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$' or coalesce(length(e->>'title'),0) not between 1 and 240 or e->>'title'~'[[:cntrl:]]' then raise exception 'Invalid entry' using errcode='42501';end if;
   rights_proof:=null;intent:='private';audience:='owner-only';
   if e->>'kind'='direct' then
    if (select count(*) from jsonb_object_keys(e))<>6 or not(e?'sourceRevision' and e?'assignmentRevision' and e?'provider' and e?'title' and e?'id' and e?'kind') or e->>'provider' not in('mp4','webm','hls') or (e->>'sourceRevision')::bigint not between 1 and 9007199254740990 or (e->>'assignmentRevision')::bigint not between 1 and 9007199254740990 then raise exception 'Invalid direct entry' using errcode='42501';end if;
    select x.revision,x.provider,x.title,x.rights_confirmed_at into src from sb_v11_direct_private.drafts x where x.id=(e->>'id')::uuid and x.owner_id=a and x.active and x.revision=(e->>'sourceRevision')::bigint and sb_v11_direct_private.source_kind(x.provider_id)=x.provider for share;
    if not found or src.rights_confirmed_at is null or src.provider is distinct from e->>'provider' or src.title is distinct from e->>'title' then raise exception 'Direct rights or source changed' using errcode='42501';end if;
    ref:=jsonb_build_object('kind','direct','id',e->'id','sourceRevision',e->'sourceRevision','assignmentRevision',e->'assignmentRevision');rights:='private-link-confirmed';hold:='private-direct-link';rights_proof:=jsonb_build_array(src.revision,src.rights_confirmed_at);
   elsif e->>'kind'='external' then
    if (select count(*) from jsonb_object_keys(e))<>6 or e->>'provider' not in('youtube','vimeo') or (e->>'sourceRevision')::bigint not between 1 and 9007199254740990 or (e->>'assignmentRevision')::bigint not between 1 and 9007199254740990 then raise exception 'Invalid external entry' using errcode='42501';end if;
    ref:=jsonb_build_object('kind','external','id',e->'id','sourceRevision',e->'sourceRevision','assignmentRevision',e->'assignmentRevision');rights:='private-link-only';hold:='private-external-link';
   elsif e->>'kind'='video' then
    if (select count(*) from jsonb_object_keys(e))<>5 or coalesce(e->>'stamp','')!~'^[a-f0-9]{64}$' or jsonb_typeof(e->'privateUpload') is distinct from 'boolean' then raise exception 'Invalid native reference' using errcode='42501';end if;
    select x.status,x.source_type,x.video_url,x.mux_playback_url,x.duration_seconds,x.tags,x.v11_visibility_intent into m from public.sb_movies x where x.id=(e->>'id')::uuid and x.owner_id=a for share;
    if not found then raise exception 'Native source changed' using errcode='42501';end if;
    intent:=case when m.v11_visibility_intent in('private','public') then m.v11_visibility_intent else 'unrecorded' end;rights:='not-eligible';
    if m.status='draft' and m.source_type='mux' and '__sb_v11_owner_upload_v1'=any(m.tags) and not('__sb_v11_private_removed_v1'=any(m.tags)) and m.video_url=m.mux_playback_url and m.video_url~'^https://stream[.]mux[.]com/[A-Za-z0-9_-]{5,128}[.]m3u8$' then
     source_version:=encode(sha256(convert_to(jsonb_build_array(m.source_type,m.video_url,m.mux_playback_url,m.duration_seconds)::text,'UTF8')),'hex');
     select x.owner_id,x.source_version,x.revision,x.state,x.declaration_version into d from public.sb_v11_video_rights_declarations x where x.movie_id=(e->>'id')::uuid for share;
     if not found then rights:='not-recorded';rights_proof:=jsonb_build_array(source_version,null);
     else
      if d.owner_id<>a or d.declaration_version<>1 or d.state not in('declared','withdrawn') then raise exception 'Rights review unavailable' using errcode='42501';end if;
      rights:=case when d.state='withdrawn' then 'withdrawn' when d.source_version=source_version then 'current-declaration' else 'source-changed' end;rights_proof:=jsonb_build_array(source_version,d.source_version,d.revision,d.state,d.declaration_version);
     end if;
    end if;
    audience:=case when e->>'privateUpload'='true' or intent='private' then 'owner-only' when intent='public' then 'public-intent' else 'unrecorded' end;
    hold:=case audience when 'owner-only' then 'private-native' when 'public-intent' then 'separate-public-proof-required' else 'audience-unrecorded' end;
    ref:=jsonb_build_object('kind','video','id',e->'id','stamp',e->'stamp','privateUpload',e->'privateUpload');
   else raise exception 'Unknown source type' using errcode='42501';end if;
   if exists(select 1 from jsonb_array_elements(entries) v where v->'ref'->'id'=ref->'id' and v->'ref'->'kind'=ref->'kind') then raise exception 'Duplicate reference' using errcode='42501';end if;
   entries:=entries||jsonb_build_array(jsonb_build_object('ref',ref,'position',pos,'title',e->'title','reviewAudience',audience,'requestedVisibility',intent,'rightsState',rights,'hold',hold,'audience','owner-only'));
   proof:=proof||jsonb_build_array(jsonb_build_array(b->'pageId',b->'blockId',ref,rights_proof));pos:=pos+1;
  end loop;
  if not exists(select 1 from jsonb_array_elements(entries) v where v->'ref'->>'kind'='direct') then raise exception 'Missing direct entry' using errcode='42501';end if;
  placements:=placements||jsonb_build_array(jsonb_build_object('pageId',b->'pageId','blockId',b->'blockId','bindingRevision',b->'bindingRevision','siteStamp',r->'siteStamp','kind',q->'queue'->'kind','groupId',q->'queue'->'groupId','groupScope',q->'queue'->'scope','groupRevision',q->'queue'->'revision','entries',entries));
 end loop;
 body:=jsonb_build_object('version',1,'scope','direct-bindings-only','siteId',p_site,'siteRevision',p_revision,'designSha',encode(sha256(convert_to(site::text,'UTF8')),'hex'),'audience','owner-only','publication','held','placements',placements);
 if octet_length(body::text)>180000 then raise exception 'Review limit' using errcode='22023';end if;
 stamp:=encode(sha256(convert_to(jsonb_build_array('sb754-direct-private-review-v1',body,proof)::text,'UTF8')),'hex');
 if p_expected is not null and p_expected is distinct from stamp then raise exception 'Direct review changed' using errcode='42501';end if;
 body:=body||jsonb_build_object('reviewStamp',stamp);
 return jsonb_build_object('manifest',body,'manifestKey',encode(sha256(convert_to(body::text,'UTF8')),'hex'));
end$$;
revoke all on function sb_v11_direct_private.project_studio_direct_capture754(uuid,bigint,text) from public,anon,authenticated,service_role;

-- SOURCE candidate755-rebased.sql 30d2614211845ab442f0aae4b4f6fefaec797a400c8b55506d00f29547858c1f
-- LOCAL ONLY. Compose a new V3 private copy, never mutate existing V1/V2.
-- This internal pure function accepts only independently locked and verified projections.
-- No new route, storage, grant, trigger, public/native capture or release changes.
create function sb_v11_direct_private.combine_studio_direct_capture755(p_snapshot jsonb,p_native jsonb,p_mixed jsonb,p_direct jsonb,p_readiness jsonb)
returns jsonb language plpgsql immutable security invoker set search_path='' as $$
declare d jsonb;m jsonb;old jsonb;g jsonb;pg jsonb;b jsonb;placement jsonb;entry jsonb;ref jsonb;match_title jsonb;ready jsonb;old_placement jsonb;native_ids jsonb;non_direct jsonb;old_entries jsonb;body jsonb;routes jsonb:='[]';kind text;expected_kind text;design_sha text;uuid_re text:='^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$';n int:=0;pos int;groups_n int:=0;draft_n int:=0;d_n int:=0;old_n int:=0;total_n int:=0;
begin
 if jsonb_typeof(p_snapshot) is distinct from 'object' or octet_length(p_snapshot::text)>180000 or jsonb_typeof(p_snapshot->'pages') is distinct from 'array' or jsonb_array_length(p_snapshot->'pages') not between 1 and 12 then return null;end if;
 if jsonb_typeof(p_native) is distinct from 'object' or (select count(*) from jsonb_object_keys(p_native))<>2 or p_native->'version' is distinct from '1'::jsonb or jsonb_typeof(p_native->'groups') is distinct from 'array' or jsonb_array_length(p_native->'groups') not between 1 and 120 or octet_length(p_native::text)>180000 then return null;end if;
 if (select count(distinct (v->>'pageId',v->>'blockId')) from jsonb_array_elements(p_native->'groups') v)<>jsonb_array_length(p_native->'groups') then return null;end if;
 design_sha:=encode(sha256(convert_to(p_snapshot::text,'UTF8')),'hex');
 if jsonb_typeof(p_direct) is distinct from 'object' or (select count(*) from jsonb_object_keys(p_direct))<>2 or jsonb_typeof(p_direct->'manifest') is distinct from 'object' then return null;end if;
 d:=p_direct->'manifest';
 if (select count(*) from jsonb_object_keys(d))<>9 or p_direct->>'manifestKey' is distinct from encode(sha256(convert_to(d::text,'UTF8')),'hex') or d->'version' is distinct from '1'::jsonb or d->>'scope' is distinct from 'direct-bindings-only' or d->>'audience' is distinct from 'owner-only' or d->>'publication' is distinct from 'held' or d->>'designSha' is distinct from design_sha or coalesce(d->>'siteId','')!~uuid_re or coalesce(d->>'reviewStamp','')!~'^[0-9a-f]{64}$' or jsonb_typeof(d->'siteRevision') is distinct from 'number' or (d->>'siteRevision')::numeric not between 1 and 9007199254740990 or trunc((d->>'siteRevision')::numeric)<>(d->>'siteRevision')::numeric or jsonb_typeof(d->'placements') is distinct from 'array' or jsonb_array_length(d->'placements') not between 1 and 32 then return null;end if;
 if (select count(distinct (v->>'pageId',v->>'blockId')) from jsonb_array_elements(d->'placements') v)<>jsonb_array_length(d->'placements') then return null;end if;
 if jsonb_typeof(p_readiness) is distinct from 'object' or p_readiness->>'ok' is distinct from 'true' or p_readiness->'siteId' is distinct from d->'siteId' or p_readiness->'siteRevision' is distinct from d->'siteRevision' or p_readiness->'publishEnabled' is distinct from 'false'::jsonb or coalesce(p_readiness->>'reviewStamp','')!~'^[0-9a-f]{64}$' or jsonb_typeof(p_readiness->'placements') is distinct from 'array' or jsonb_array_length(p_readiness->'placements') not between 1 and 120 then return null;end if;
 if (select count(distinct (v->>'pageId',v->>'blockId')) from jsonb_array_elements(p_readiness->'placements') v)<>jsonb_array_length(p_readiness->'placements') then return null;end if;
 if p_mixed is not null then
  old:=sb_v11_external_private.combine_studio_mixed_capture(p_snapshot,p_native,p_mixed);
  if old is null then return null;end if;
  m:=p_mixed->'manifest';
  if m->'siteId' is distinct from d->'siteId' or m->'siteRevision' is distinct from d->'siteRevision' or (select count(*) from jsonb_object_keys(m))<>9 or coalesce(m->>'reviewStamp','')!~'^[0-9a-f]{64}$' then return null;end if;
  -- Validate every old placement too; no unknown ref fields or source locators in V3.
  for old_placement in select value from jsonb_array_elements(m->'placements') loop
   if (select count(*) from jsonb_object_keys(old_placement))<>9 or coalesce(old_placement->>'siteStamp','')!~'^[0-9a-f]{64}$' or coalesce(old_placement->>'groupScope','')!~'^[0-9a-f]{64}$' or coalesce(old_placement->>'bindingRevision','')!~'^[1-9][0-9]{0,15}$' or coalesce(old_placement->>'groupRevision','')!~'^[1-9][0-9]{0,15}$' or (old_placement->>'bindingRevision')::numeric>9007199254740990 or (old_placement->>'groupRevision')::numeric>9007199254740990 then return null;end if;
   if (select count(distinct (v->'ref'->>'kind',v->'ref'->>'id')) from jsonb_array_elements(old_placement->'entries') v)<>jsonb_array_length(old_placement->'entries') then return null;end if;
   for entry in select value from jsonb_array_elements(old_placement->'entries') loop
    ref:=entry->'ref';kind:=ref->>'kind';
    if not(entry?'ref' and entry?'position' and entry?'title' and entry?'reviewAudience' and entry?'requestedVisibility' and entry?'rightsState' and entry?'hold' and entry?'audience') or coalesce(length(entry->>'title'),0) not between 1 and 240 or entry->>'title'~'[[:cntrl:]]' then return null;end if;
    if kind='video' then
     if (select count(*) from jsonb_object_keys(ref))<>4 or not(ref?'kind' and ref?'id' and ref?'stamp' and ref?'privateUpload') or coalesce(ref->>'stamp','')!~'^[0-9a-f]{64}$' or jsonb_typeof(ref->'privateUpload') is distinct from 'boolean' or coalesce(entry->>'rightsState','') not in('not-recorded','not-eligible','current-declaration','withdrawn','source-changed') or coalesce(entry->>'reviewAudience','') not in('owner-only','public-intent','unrecorded') or coalesce(entry->>'hold','') not in('private-native','separate-public-proof-required','audience-unrecorded') then return null;end if;
    elsif kind='external' then
     if (select count(*) from jsonb_object_keys(ref))<>4 or not(ref?'kind' and ref?'id' and ref?'sourceRevision' and ref?'assignmentRevision') or coalesce(ref->>'sourceRevision','')!~'^[1-9][0-9]{0,15}$' or coalesce(ref->>'assignmentRevision','')!~'^[1-9][0-9]{0,15}$' or (ref->>'sourceRevision')::numeric>9007199254740990 or (ref->>'assignmentRevision')::numeric>9007199254740990 or entry->>'reviewAudience' is distinct from 'owner-only' then return null;end if;
    else return null;end if;
   end loop;
  end loop;
 else m:=null;end if;
 -- Verify exactly one native group for each recognized saved video block, and every draft group
 -- appears once in the direct readiness projection (even if zero direct links).
 for pg in select value from jsonb_array_elements(p_snapshot->'pages') loop
  if jsonb_typeof(pg) is distinct from 'object' then return null;end if;
  if not(pg?'blocks') then continue;end if;
  if jsonb_typeof(pg->'blocks') is distinct from 'array' or jsonb_array_length(pg->'blocks')>100 then return null;end if;
  for b in select value from jsonb_array_elements(pg->'blocks') loop
   if jsonb_typeof(b) is distinct from 'object' then return null;end if;
   expected_kind:=case b->>'type' when 'draft-playlist' then 'private-playlist' when 'draft-video' then 'private-video' when 'draft-channel' then 'channel' when 'draft-collection' then 'collection' when 'video' then 'video' when 'playlist' then 'playlist' when 'channel' then 'existing-channel' when 'collection' then 'existing-collection' else null end;
   if expected_kind is null then continue;end if;
   if pg->>'mode' is distinct from 'video' or coalesce(pg->>'id','')!~uuid_re or coalesce(b->>'id','')!~uuid_re or coalesce(b->>'sourceId','')!~uuid_re then return null;end if;
   if (select count(*) from jsonb_array_elements(p_native->'groups') v where v->'pageId'=pg->'id' and v->'blockId'=b->'id' and v->'groupId'=b->'sourceId' and v->>'kind'=expected_kind)<>1 then return null;end if;
   groups_n:=groups_n+1;
   if b->>'type' in('draft-playlist','draft-channel','draft-collection') then
    draft_n:=draft_n+1;
    select v into ready from jsonb_array_elements(p_readiness->'placements') v where v->'pageId'=pg->'id' and v->'blockId'=b->'id' and v->>'kind'=substring(b->>'type' from 7);
    if not found or (select count(*) from jsonb_object_keys(ready))<>6 or ready->'unavailable' is distinct from 'false'::jsonb or ready->'staleCount' is distinct from '0'::jsonb or jsonb_typeof(ready->'directCount') is distinct from 'number' or (ready->>'directCount')::numeric not between 0 and 200 or trunc((ready->>'directCount')::numeric)<>(ready->>'directCount')::numeric then return null;end if;
    if (select count(*) from jsonb_array_elements(d->'placements') v where v->'pageId'=pg->'id' and v->'blockId'=b->'id' and v->'groupId'=b->'sourceId' and v->>'kind'=substring(b->>'type' from 7)) is distinct from (case when (ready->>'directCount')::int>0 then 1 else 0 end)::bigint then return null;end if;
   end if;
  end loop;
 end loop;
 if groups_n<>jsonb_array_length(p_native->'groups') or draft_n<>jsonb_array_length(p_readiness->'placements') or p_readiness->>'state' is distinct from 'needs-review' or p_readiness->'issueCount' is distinct from to_jsonb(jsonb_array_length(d->'placements')) then return null;end if;
 for g in select value from jsonb_array_elements(p_native->'groups') loop
  if jsonb_typeof(g) is distinct from 'object' or not(g?'pageId' and g?'blockId' and g?'groupId' and g?'kind' and g?'name' and g?'titles') or exists(select 1 from jsonb_object_keys(g) k where k not in('pageId','blockId','groupId','kind','name','titles','groupAudience','official')) or coalesce(length(g->>'name'),0) not between 1 and 240 or g->>'name'~'[[:cntrl:]]' or jsonb_typeof(g->'titles') is distinct from 'array' or jsonb_array_length(g->'titles')>200 then return null;end if;
  if g?'groupAudience' and coalesce(g->>'groupAudience','') not in('private','public') or g?'official' and jsonb_typeof(g->'official') is distinct from 'boolean' then return null;end if;
  for match_title in select value from jsonb_array_elements(g->'titles') loop
   if jsonb_typeof(match_title) is distinct from 'object' or (select count(*) from jsonb_object_keys(match_title))<>5 or not(match_title?'titleId' and match_title?'title' and match_title?'privateUpload' and match_title?'audienceIntent' and match_title?'sourceVersion') or (match_title->'sourceVersion' is distinct from 'null'::jsonb and (jsonb_typeof(match_title->'sourceVersion') is distinct from 'string' or coalesce(match_title->>'sourceVersion','')!~'^[0-9a-f]{64}$')) or coalesce(match_title->>'titleId','')!~uuid_re or coalesce(length(match_title->>'title'),0) not between 1 and 240 or match_title->>'title'~'[[:cntrl:]]' or jsonb_typeof(match_title->'privateUpload') is distinct from 'boolean' or coalesce(match_title->>'audienceIntent','unrecorded') not in('private','public','unrecorded') then return null;end if;
  end loop;
  if (select count(distinct v->>'titleId') from jsonb_array_elements(g->'titles') v)<>jsonb_array_length(g->'titles') then return null;end if;
  placement:=null;old_placement:=null;
  select v into placement from jsonb_array_elements(d->'placements') v where v->'pageId'=g->'pageId' and v->'blockId'=g->'blockId';
  if m is not null then select v into old_placement from jsonb_array_elements(m->'placements') v where v->'pageId'=g->'pageId' and v->'blockId'=g->'blockId';end if;
  if old_placement is not null then old_n:=old_n+1;end if;
  if placement is null then
   routes:=routes||jsonb_build_array(jsonb_build_object('pageId',g->'pageId','blockId',g->'blockId','source',case when old_placement is null then 'native' else 'mixed' end));
   total_n:=total_n+case when old_placement is null then jsonb_array_length(g->'titles') else jsonb_array_length(old_placement->'entries') end;
   continue;
  end if;
  d_n:=d_n+1;
  expected_kind:=case placement->>'kind' when 'playlist' then 'private-playlist' when 'channel' then 'channel' when 'collection' then 'collection' else null end;
  if expected_kind is null or g->>'kind' is distinct from expected_kind or g->'groupId' is distinct from placement->'groupId' or (select count(*) from jsonb_object_keys(placement))<>9 or jsonb_typeof(placement->'entries') is distinct from 'array' or jsonb_array_length(placement->'entries') not between 1 and 200 or coalesce(placement->>'siteStamp','')!~'^[a-f0-9]{64}$' or coalesce(placement->>'groupScope','')!~'^[a-f0-9]{64}$' or coalesce(placement->>'bindingRevision','')!~'^[1-9][0-9]{0,15}$' or coalesce(placement->>'groupRevision','')!~'^[1-9][0-9]{0,15}$' or (placement->>'bindingRevision')::numeric>9007199254740990 or (placement->>'groupRevision')::numeric>9007199254740990 then return null;end if;
  select v into ready from jsonb_array_elements(p_readiness->'placements') v where v->'pageId'=g->'pageId' and v->'blockId'=g->'blockId';
  if not found or (select count(*) from jsonb_array_elements(placement->'entries') v where v->'ref'->>'kind'='direct') is distinct from (ready->>'directCount')::bigint or (ready->>'directCount')::int<1 then return null;end if;
  native_ids:=coalesce((select jsonb_agg(v->'ref'->'id') from jsonb_array_elements(placement->'entries') v where v->'ref'->>'kind'='video'),'[]');
  if jsonb_array_length(native_ids)<>jsonb_array_length(g->'titles') or (select count(distinct v) from jsonb_array_elements(native_ids) v)<>jsonb_array_length(native_ids) then return null;end if;
  if (select count(distinct (v->'ref'->>'kind',v->'ref'->>'id')) from jsonb_array_elements(placement->'entries') v)<>jsonb_array_length(placement->'entries') then return null;end if;
  pos:=0;
  for entry in select value from jsonb_array_elements(placement->'entries') loop
   ref:=entry->'ref';kind:=ref->>'kind';
   if jsonb_typeof(entry) is distinct from 'object' or (select count(*) from jsonb_object_keys(entry))<>8 or not(entry?'ref' and entry?'position' and entry?'title' and entry?'reviewAudience' and entry?'requestedVisibility' and entry?'rightsState' and entry?'hold' and entry?'audience') or entry->'position' is distinct from to_jsonb(pos) or entry->>'audience' is distinct from 'owner-only' or coalesce(length(entry->>'title'),0) not between 1 and 240 or entry->>'title'~'[[:cntrl:]]' or jsonb_typeof(ref) is distinct from 'object' or coalesce(ref->>'id','')!~uuid_re then return null;end if;
   if kind='video' then
    if (select count(*) from jsonb_object_keys(ref))<>4 or not(ref?'kind' and ref?'id' and ref?'stamp' and ref?'privateUpload') or coalesce(ref->>'stamp','')!~'^[0-9a-f]{64}$' or jsonb_typeof(ref->'privateUpload') is distinct from 'boolean' or coalesce(entry->>'rightsState','') not in('not-recorded','not-eligible','current-declaration','withdrawn','source-changed') or coalesce(entry->>'requestedVisibility','') not in('private','public','unrecorded') or coalesce(entry->>'reviewAudience','') not in('owner-only','public-intent','unrecorded') or coalesce(entry->>'hold','') not in('private-native','separate-public-proof-required','audience-unrecorded') then return null;end if;
    select v into match_title from jsonb_array_elements(g->'titles') v where v->'titleId'=ref->'id';
    if not found or match_title->'title' is distinct from entry->'title' or match_title->'privateUpload' is distinct from ref->'privateUpload' then return null;end if;
    if match_title->>'audienceIntent' is distinct from entry->>'requestedVisibility' and not(entry->>'requestedVisibility'='unrecorded' and (match_title->>'audienceIntent' is null or (match_title->'privateUpload'='true'::jsonb and match_title->>'audienceIntent'='private'))) then return null;end if;
   elsif kind in('direct','external') then
    if (select count(*) from jsonb_object_keys(ref))<>4 or not(ref?'kind' and ref?'id' and ref?'sourceRevision' and ref?'assignmentRevision') or coalesce(ref->>'sourceRevision','')!~'^[1-9][0-9]{0,15}$' or coalesce(ref->>'assignmentRevision','')!~'^[1-9][0-9]{0,15}$' or (ref->>'sourceRevision')::numeric>9007199254740990 or (ref->>'assignmentRevision')::numeric>9007199254740990 or entry->>'reviewAudience' is distinct from 'owner-only' or entry->>'requestedVisibility' is distinct from 'private' or entry->>'rightsState' is distinct from (case kind when 'direct' then 'private-link-confirmed' else 'private-link-only' end) or entry->>'hold' is distinct from (case kind when 'direct' then 'private-direct-link' else 'private-external-link' end) then return null;end if;
   else return null;end if;
   pos:=pos+1;
  end loop;
  if old_placement is not null then
   non_direct:=coalesce((select jsonb_agg(v-'position' order by i) from jsonb_array_elements(placement->'entries') with ordinality z(v,i) where v->'ref'->>'kind'<>'direct'),'[]');
   old_entries:=coalesce((select jsonb_agg(v-'position' order by i) from jsonb_array_elements(old_placement->'entries') with ordinality z(v,i)),'[]');
   if non_direct is distinct from old_entries then return null;end if;
  end if;
  total_n:=total_n+pos;
  routes:=routes||jsonb_build_array(jsonb_build_object('pageId',g->'pageId','blockId',g->'blockId','source','direct'));
 end loop;
 if d_n<>jsonb_array_length(d->'placements') or (m is not null and old_n<>jsonb_array_length(m->'placements')) or total_n>800 then return null;end if;
 body:=jsonb_build_object('version',3,'groups',p_native->'groups','mixed',m,'mixedManifestKey',p_mixed->'manifestKey','direct',d,'directManifestKey',p_direct->'manifestKey','placementKinds',routes,'readinessStamp',p_readiness->'reviewStamp','audience','owner-only','publication','held');
 if octet_length(body::text)>180000 then return null;end if;
 return jsonb_build_object('manifest',body,'manifestKey',encode(sha256(convert_to(body::text,'UTF8')),'hex'));
end$$;
revoke all on function sb_v11_direct_private.combine_studio_direct_capture755(jsonb,jsonb,jsonb,jsonb,jsonb) from public,anon,authenticated,service_role;

-- SOURCE candidate756.sql b632ab5b6796a93d9209299a78e1b44590c0eb9b6486f8da4399dccee495655a
-- LOCAL ONLY: exact current owner-private capture preparation.
-- No candidate write, API, provider contact, grant or hold removal.
create function sb_v11_direct_private.prepare_studio_direct_capture756(p_site uuid,p_revision bigint,p_expected text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid();direct jsonb;ready jsonb;old_summary jsonb;old_review jsonb;mixed jsonb;draft jsonb;native jsonb;combined jsonb;again_direct jsonb;again_ready jsonb;again_old_summary jsonb;again_mixed jsonb;stamp text;
begin
 if a is null or p_site is null or p_revision is null or p_revision not between 1 and 9007199254740990 or (p_expected is not null and p_expected!~'^[a-f0-9]{64}$') or current_setting('transaction_isolation')<>'read committed' then raise exception 'Invalid private copy scope' using errcode='22023';end if;
 -- Exact 751 signed owner/site/actor checks and lock order 11 -> 23.
 -- All remaining reads share the same transaction, owner locks and row fences.
 perform sb_v11_direct_private.studio_direct_summary751(p_site,p_revision);
 perform pg_advisory_xact_lock(hashtextextended(a::text,713));
 direct:=sb_v11_direct_private.project_studio_direct_capture754(p_site,p_revision,null);
 ready:=sb_v11_direct_private.studio_direct_readiness749(p_site,p_revision);
 old_summary:=sb_v11_external_private.studio_mixed_summary(p_site,p_revision);
 if old_summary->>'ok' is distinct from 'true' or jsonb_typeof(old_summary->'bindings') is distinct from 'array' or jsonb_array_length(old_summary->'bindings')>32 then raise exception 'Old mixed binding unavailable' using errcode='42501';end if;
 if jsonb_array_length(old_summary->'bindings')>0 then
  old_review:=sb_v11_external_private.studio_mixed_rights_review(p_site,p_revision,null);
  if old_review->>'state' is distinct from 'current' or coalesce(old_review->>'reviewStamp','')!~'^[a-f0-9]{64}$' or old_review->'publishEnabled' is distinct from 'false'::jsonb then raise exception 'Old mixed binding needs review' using errcode='42501';end if;
  mixed:=sb_v11_external_private.project_studio_mixed_capture(p_site,p_revision,old_review->>'reviewStamp');
 end if;
 select x.settings_json into draft from public.sb_site_pages x where x.id=p_site and x.owner_id=a and x.v11_revision=p_revision and x.page_type='v11_account_draft' and x.status='draft' and x.slug='v11-account-draft-'||a::text for share;
 if not found or jsonb_typeof(draft) is distinct from 'object' or jsonb_typeof(draft->'design') is distinct from 'object' or jsonb_typeof(draft->'pages') is distinct from 'array' or jsonb_array_length(draft->'pages') not between 1 and 12 or octet_length(draft::text)>180000 then raise exception 'Saved site changed' using errcode='42501';end if;
 native:=sb_v11_group_guard.build_release_manifest(a,draft);
 native:=sb_v11_external_private.lock_studio_native_capture(a,draft,native);
 if native is null then raise exception 'Native content changed; private copy held' using errcode='42501';end if;
 combined:=sb_v11_direct_private.combine_studio_direct_capture755(draft,native,mixed,direct,ready);
 if combined is null then raise exception 'Exact direct-inclusive private copy unavailable' using errcode='42501';end if;
 -- Repeat the full projections after native locks (not just visible labels).
 again_direct:=sb_v11_direct_private.project_studio_direct_capture754(p_site,p_revision,direct->'manifest'->>'reviewStamp');
 again_ready:=sb_v11_direct_private.studio_direct_readiness749(p_site,p_revision);
 again_old_summary:=sb_v11_external_private.studio_mixed_summary(p_site,p_revision);
 if mixed is not null then again_mixed:=sb_v11_external_private.project_studio_mixed_capture(p_site,p_revision,old_review->>'reviewStamp');end if;
 if again_direct is distinct from direct or again_ready is distinct from ready or again_old_summary is distinct from old_summary or again_mixed is distinct from mixed or sb_v11_group_guard.build_release_manifest(a,draft) is distinct from native then raise exception 'Private copy review changed' using errcode='42501';end if;
 stamp:=encode(sha256(convert_to(jsonb_build_array('sb756-current-private-copy-v3',p_site,p_revision,combined->'manifestKey',again_ready->'reviewStamp',again_direct->'manifest'->'reviewStamp',old_review->'reviewStamp')::text,'UTF8')),'hex');
 if p_expected is not null and p_expected is distinct from stamp then raise exception 'Private copy review changed; reopen review' using errcode='42501';end if;
 return combined||jsonb_build_object('reviewStamp',stamp,'publishEnabled',false);
end$$;
revoke all on function sb_v11_direct_private.prepare_studio_direct_capture756(uuid,bigint,text) from public,anon,authenticated,service_role;

-- SOURCE candidate757.sql 737547140194a5e3632cf45c1d2bcd9119decc137b61597deaf7c1b63fe04645
-- LOCAL ONLY: immutable owner-private V3 copy storage, exact current capture/discard, combined quota.
-- Existing V1/V2 rows, readers and 750 hold unchanged. No public API or playback grant yet.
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

-- SOURCE candidate758.sql a679363d60002db3b6d1f173208922533b1bd49f9feb0831b825c61144de7fb3
-- LOCAL ONLY: validate frozen V3 using its capture schema; disclose only ordered labels.
-- Reconstructed readiness is structural evidence, never a current rights/permission assertion.
create function sb_v11_direct_private.frozen_copy_labels758(p_snapshot jsonb,p_manifest jsonb,p_key text,p_site uuid,p_revision bigint,p_stamp text)
returns jsonb language plpgsql immutable security invoker set search_path='' as $$
declare rr jsonb:='[]';pg jsonb;b jsonb;dp jsonb;ready jsonb;combined jsonb;g jsonb;route jsonb;p jsonb;e jsonb;labels jsonb:='[]';es jsonb;pos int;cnt int;
begin
 if p_key is distinct from encode(sha256(convert_to(p_manifest::text,'UTF8')),'hex') or p_manifest->'version' is distinct from '3'::jsonb or p_manifest->'direct'->>'siteId' is distinct from p_site::text or p_manifest->'direct'->'siteRevision' is distinct from to_jsonb(p_revision) then return null;end if;
 if p_stamp is distinct from encode(sha256(convert_to(jsonb_build_array('sb756-current-private-copy-v3',p_site,p_revision,to_jsonb(p_key),p_manifest->'readinessStamp',p_manifest->'direct'->'reviewStamp',p_manifest->'mixed'->'reviewStamp')::text,'UTF8')),'hex') then return null;end if;
 for pg in select value from jsonb_array_elements(p_snapshot->'pages') loop
  for b in select value from jsonb_array_elements(pg->'blocks') loop
   if b->>'type' not in('draft-playlist','draft-channel','draft-collection') then continue;end if;
   select value into dp from jsonb_array_elements(p_manifest->'direct'->'placements') where value->'pageId'=pg->'id' and value->'blockId'=b->'id';
   select count(*) into cnt from jsonb_array_elements(dp->'entries') where value->'ref'->>'kind'='direct';
   rr:=rr||jsonb_build_array(jsonb_build_object('pageId',pg->'id','blockId',b->'id','kind',substring(b->>'type' from 7),'directCount',cnt,'staleCount',0,'unavailable',false));
  end loop;
 end loop;
 ready:=jsonb_build_object('ok',true,'siteId',p_site,'siteRevision',p_revision,'reviewStamp',p_manifest->'readinessStamp','placements',rr,'issueCount',jsonb_array_length(p_manifest->'direct'->'placements'),'state','needs-review','publishEnabled',false);
 combined:=sb_v11_direct_private.combine_studio_direct_capture755(p_snapshot,jsonb_build_object('version',1,'groups',p_manifest->'groups'),case when p_manifest->'mixed'='null'::jsonb then null else jsonb_build_object('manifest',p_manifest->'mixed','manifestKey',p_manifest->'mixedManifestKey') end,jsonb_build_object('manifest',p_manifest->'direct','manifestKey',p_manifest->'directManifestKey'),ready);
 if combined is null or combined->'manifest' is distinct from p_manifest or combined->>'manifestKey' is distinct from p_key then return null;end if;
 for route in select value from jsonb_array_elements(p_manifest->'placementKinds') loop
  select value into g from jsonb_array_elements(p_manifest->'groups') where value->'pageId'=route->'pageId' and value->'blockId'=route->'blockId';
  es:='[]';pos:=0;
  if route->>'source'='native' then
   for e in select value from jsonb_array_elements(g->'titles') loop
    es:=es||jsonb_build_array(jsonb_build_object('position',pos,'kind','video','title',e->'title','audienceIntent',coalesce(e->>'audienceIntent','unrecorded'),'rightsAtCapture','not-verified'));pos:=pos+1;
   end loop;
  else
   select value into p from jsonb_array_elements(p_manifest->(route->>'source')->'placements') where value->'pageId'=route->'pageId' and value->'blockId'=route->'blockId';
   for e in select value from jsonb_array_elements(p->'entries') loop
    es:=es||jsonb_build_array(jsonb_build_object('position',pos,'kind',e->'ref'->>'kind','title',e->'title','audienceIntent',e->>'requestedVisibility','rightsAtCapture',e->>'rightsState'));pos:=pos+1;
   end loop;
  end if;
  labels:=labels||jsonb_build_array(jsonb_build_object('pageId',route->'pageId','blockId',route->'blockId','groupName',g->'name','kind',g->'kind','source',route->'source','entries',es));
 end loop;
 return labels;
exception when data_exception then return null;
end $$;
revoke all on function sb_v11_direct_private.frozen_copy_labels758(jsonb,jsonb,text,uuid,bigint,text) from public,anon,authenticated,service_role;
create function sb_v11_direct_private.read_studio_copy758(p_site uuid,p_site_revision bigint,p_candidate uuid,p_copy_revision bigint)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid();r sb_v11_direct_private.studio_direct_candidates757%rowtype;labels jsonb;fresh jsonb;state text:='review-required';
begin
 if a is null or p_site is null or p_candidate is null or p_site_revision is null or p_copy_revision is null or p_copy_revision not between 1 and p_site_revision or current_setting('transaction_isolation')<>'read committed' then raise exception 'Invalid private copy scope' using errcode='22023';end if;
 perform sb_v11_direct_private.studio_direct_summary751(p_site,p_site_revision);
 select * into r from sb_v11_direct_private.studio_direct_candidates757 x where x.id=p_candidate and x.owner_id=a and x.site_id=p_site and x.revision=p_copy_revision for share;
 if not found then raise exception 'Private copy unavailable' using errcode='42501';end if;
 labels:=sb_v11_direct_private.frozen_copy_labels758(r.snapshot,r.manifest,r.manifest_key,r.site_id,r.revision,r.review_stamp);
 if labels is null then raise exception 'Private copy evidence unavailable' using errcode='42501';end if;
 if p_site_revision<>p_copy_revision then state:='historical';
 else
  begin
   fresh:=sb_v11_direct_private.prepare_studio_direct_capture756(p_site,p_site_revision,r.review_stamp);
   if fresh->'manifest' is not distinct from r.manifest and fresh->>'manifestKey'=r.manifest_key and fresh->>'reviewStamp'=r.review_stamp then state:='matches-current-private-draft';end if;
  exception when insufficient_privilege then state:='review-required';
  end;
 end if;
 return jsonb_build_object('ok',true,'id',r.id,'siteId',r.site_id,'revision',r.revision,'siteRevision',p_site_revision,'version',3,'createdAt',r.created_at,'state',state,'audience','owner-only','publishEnabled',false,'playbackEnabled',false,'placements',labels);
end $$;
revoke all on function sb_v11_direct_private.read_studio_copy758(uuid,bigint,uuid,bigint) from public,anon,authenticated,service_role;

-- SOURCE candidate759.sql 0b707010b5f17e1ddc589903d3216052fe061f88366ff68ef8937338d59aa8e9
-- LOCAL ONLY: read-only exact V3 private copy dependencies, never a removal permission.
-- Separate scoped count, to be added to each existing legacy impact projection exactly once.
create function sb_v11_direct_private.actor_copy_impact759()
returns uuid language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid();j jsonb:=auth.jwt();sid uuid;t timestamptz:=clock_timestamp();
begin
 if a is null or j->>'role' is distinct from 'authenticated' or j->>'is_anonymous' is distinct from 'false' or coalesce(j->>'session_id','')!~'^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$' or public.sb_is_owner() is distinct from true or current_setting('transaction_isolation')<>'read committed' then raise exception 'Denied' using errcode='42501';end if;
 perform pg_advisory_xact_lock(hashtextextended(a::text,11));perform pg_advisory_xact_lock(hashtextextended(a::text,23));perform pg_advisory_xact_lock(hashtextextended(a::text,713));
 sid:=(j->>'session_id')::uuid;
 perform 1 from auth.users u where u.id=a and u.deleted_at is null and not u.is_anonymous and u.email_confirmed_at is not null and lower(u.email)=lower(j->>'email') and (u.banned_until is null or u.banned_until<=t) for share;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 perform 1 from auth.sessions x where x.id=sid and x.user_id=a and (x.not_after is null or x.not_after>t) for share;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 perform 1 from public.sb_profiles x where x.id=a and x.account_status='active' and public.sb_is_owner() for share;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 return a;
end $$;
revoke all on function sb_v11_direct_private.actor_copy_impact759() from public,anon,authenticated,service_role;
create function sb_v11_direct_private.copy_impact759(p_kind text,p_target uuid,p_revision bigint)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=sb_v11_direct_private.actor_copy_impact759();r sb_v11_direct_private.studio_direct_candidates757%rowtype;g jsonb;route jsonb;p jsonb;e jsonb;match_copy boolean;cnt bigint:=0;total bigint:=0;legacy bigint:=null;
begin
 if p_kind not in('account','site','video','direct','external','playlist','channel','collection') or p_kind is null
 or (p_kind='account' and (p_target is not null or p_revision is not null))
 or (p_kind<>'account' and p_target is null)
 or (p_kind in('site','direct','external','playlist') and (p_revision is null or p_revision not between 1 and 9007199254740990))
 or (p_kind in('video','channel','collection') and p_revision is not null) then raise exception 'Invalid private impact scope' using errcode='22023';end if;
 if p_kind='site' then
  perform sb_v11_direct_private.studio_direct_summary751(p_target,p_revision);
 elsif p_kind='video' then
  perform 1 from public.sb_movies m where m.id=p_target and m.owner_id=a for share;if not found then raise exception 'Private title unavailable' using errcode='42501';end if;
 elsif p_kind='direct' then
  perform 1 from sb_v11_direct_private.drafts d where d.id=p_target and d.owner_id=a and d.revision=p_revision for share;if not found then raise exception 'Private source unavailable' using errcode='42501';end if;
 elsif p_kind='external' then
  perform 1 from sb_v11_external_private.drafts d where d.id=p_target and d.owner_id=a and d.revision=p_revision for share;if not found then raise exception 'Private source unavailable' using errcode='42501';end if;
 elsif p_kind='playlist' then
  perform 1 from public.sb_v11_private_playlist_drafts d where d.id=p_target and d.owner_id=a and d.revision=p_revision for share;if not found then raise exception 'Private playlist unavailable' using errcode='42501';end if;
 elsif p_kind in('channel','collection') then
  perform 1 from public.sb_v11_creator_groups d where d.id=p_target and d.owner_id=a and d.kind=p_kind for share;if not found then raise exception 'Private group unavailable' using errcode='42501';end if;
 end if;
 -- Strictly validate all own candidate identities and stored frozen evidence before any count.
 -- Do not pretend an unexpected/malformed record is zero impact.
 for r in select c.* from sb_v11_direct_private.studio_direct_candidates757 c where c.owner_id=a order by c.site_id,c.id for share loop
  total:=total+1;if total>500 then raise exception 'Private inventory too large' using errcode='22023';end if;
  perform 1 from public.sb_site_pages s where s.id=r.site_id and s.owner_id=a and s.page_type='v11_account_draft' and s.status='draft' and s.slug='v11-account-draft-'||a::text and s.v11_revision>=r.revision for share;
  if not found or sb_v11_direct_private.frozen_copy_labels758(r.snapshot,r.manifest,r.manifest_key,r.site_id,r.revision,r.review_stamp) is null then raise exception 'Private copy evidence unavailable' using errcode='42501';end if;
  match_copy:=p_kind='account' or (p_kind='site' and r.site_id=p_target);
  if p_kind in('video','playlist','channel','collection','direct','external') then
   for route in select value from jsonb_array_elements(r.manifest->'placementKinds') loop
    select value into g from jsonb_array_elements(r.manifest->'groups') where value->'pageId'=route->'pageId' and value->'blockId'=route->'blockId';
    if p_kind in('playlist','channel','collection') and g->>'groupId'=p_target::text and g->>'kind'=(case p_kind when 'playlist' then 'private-playlist' else p_kind end) then match_copy:=true;end if;
    if p_kind='video' and exists(select from jsonb_array_elements(g->'titles') v where v->>'titleId'=p_target::text) then match_copy:=true;end if;
    if p_kind in('direct','external') and route->>'source' in('mixed','direct') then
     select value into p from jsonb_array_elements(r.manifest->(route->>'source')->'placements') where value->'pageId'=route->'pageId' and value->'blockId'=route->'blockId';
     if exists(select from jsonb_array_elements(p->'entries') v where v->'ref'->>'kind'=p_kind and v->'ref'->>'id'=p_target::text) then match_copy:=true;end if;
    end if;
   end loop;
  end if;
  if match_copy then cnt:=cnt+1;end if;
 end loop;
 -- Account/site can also prove combined V1/V2 plus V3 in a single owner-lock scope.
 if p_kind in('account','site') then
  select count(*) into legacy from public.sb_v11_release_candidates c where c.owner_id=a and (p_kind='account' or c.site_id=p_target);
  if p_kind='site' and legacy+cnt>5 then raise exception 'Private copy quota inconsistent' using errcode='42501';end if;
 end if;
 return jsonb_build_object('ok',true,'kind',p_kind,'targetId',p_target,'revision',p_revision,'directInclusiveSavedCopies',cnt,'legacySavedCopies',legacy,'combinedSavedCopies',case when legacy is not null then legacy+cnt else null end,'removalEnabled',false,'publishEnabled',false);
end $$;
revoke all on function sb_v11_direct_private.copy_impact759(text,uuid,bigint) from public,anon,authenticated,service_role;
-- Export only explicit metadata labels from the previously verified exact reader.
-- This is not an executable website or media download, and never contains locators.
create function sb_v11_direct_private.export_copy_metadata759(p_site uuid,p_site_revision bigint,p_candidate uuid,p_copy_revision bigint)
returns jsonb language plpgsql security definer set search_path='' as $$
declare x jsonb;
begin
 x:=sb_v11_direct_private.read_studio_copy758(p_site,p_site_revision,p_candidate,p_copy_revision);
 if x->>'ok' is distinct from 'true' or x->'version' is distinct from '3'::jsonb or x->'publishEnabled' is distinct from 'false'::jsonb or x->'playbackEnabled' is distinct from 'false'::jsonb then raise exception 'Private export unavailable' using errcode='42501';end if;
 return jsonb_build_object('format','stream-bandit-private-copy-metadata-v3','copyRevision',x->'revision','currentState',x->'state','createdAt',x->'createdAt','audience','owner-only','publication','held','playbackEnabled',false,'placements',x->'placements');
end $$;
revoke all on function sb_v11_direct_private.export_copy_metadata759(uuid,bigint,uuid,bigint) from public,anon,authenticated,service_role;

-- SOURCE candidate760.sql 457b93d965aaed8ba22b50e1f1ec676fad4b1337dc5f7a6c3ecccf0d54d6c293
-- LOCAL ONLY: exact old site/group/playlist impact with V3 delta once.
-- New internal read-only functions; no old contract/grant, lifecycle, or trigger changes.
do $$begin
 if md5(pg_get_functiondef('public.sb_v11_own_private_site_impact(uuid,bigint)'::regprocedure)) is distinct from '1378d1a8f69b0663441b270abd4ad4f5'
 or md5(pg_get_functiondef('public.sb_v11_own_private_group_impact(text,uuid)'::regprocedure)) is distinct from '6eb0d4f6064e5202d6c1f1555b31a1f7'
 or md5(pg_get_functiondef('public.sb_v11_own_private_playlist_impact(uuid,bigint)'::regprocedure)) is distinct from 'd4fe7e763c2c9626a3c2fa737336dccf'
 then raise exception 'Exact old private impact contract changed';end if;
end$$;
create function sb_v11_direct_private.merge_impact760(old jsonb,new_count jsonb)
returns jsonb language plpgsql immutable security invoker set search_path='' as $$
declare o numeric;n numeric;
begin
 if jsonb_typeof(old) is distinct from 'object' or old?'directInclusiveSavedCopies' or old?'legacySavedCopies' or old?'combinedSavedCopies' or new_count->'ok' is distinct from 'true'::jsonb or new_count->'removalEnabled' is distinct from 'false'::jsonb or new_count->'publishEnabled' is distinct from 'false'::jsonb or jsonb_typeof(old->'savedReleaseCopies') is distinct from 'number' or jsonb_typeof(new_count->'directInclusiveSavedCopies') is distinct from 'number' then return null;end if;
 o:=(old->>'savedReleaseCopies')::numeric;n:=(new_count->>'directInclusiveSavedCopies')::numeric;
 if o<0 or n<0 or o<>trunc(o) or n<>trunc(n) or o+n>9007199254740990 then return null;end if;
 if new_count->'legacySavedCopies' is distinct from 'null'::jsonb and (new_count->'legacySavedCopies' is distinct from to_jsonb(o) or new_count->'combinedSavedCopies' is distinct from to_jsonb(o+n)) then return null;end if;
 return old||jsonb_build_object('savedReleaseCopies',o+n);
end$$;
revoke all on function sb_v11_direct_private.merge_impact760(jsonb,jsonb) from public,anon,authenticated,service_role;
create function sb_v11_direct_private.site_impact760(p_site uuid,p_revision bigint)
returns jsonb language plpgsql security definer set search_path='' as $$
declare delta jsonb;old jsonb;out jsonb;
begin
 delta:=sb_v11_direct_private.copy_impact759('site',p_site,p_revision);
 old:=public.sb_v11_own_private_site_impact(p_site,p_revision);
 if old->>'siteId' is distinct from p_site::text or old->'revision' is distinct from to_jsonb(p_revision) or old->'removalEnabled' is distinct from 'false'::jsonb then raise exception 'Private website impact unavailable' using errcode='42501';end if;
 out:=sb_v11_direct_private.merge_impact760(old,delta);
 if out is null then raise exception 'Private website impact inconsistent' using errcode='42501';end if;
 return out;
end$$;
revoke all on function sb_v11_direct_private.site_impact760(uuid,bigint) from public,anon,authenticated,service_role;
create function sb_v11_direct_private.group_impact760(p_kind text,p_group uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare delta jsonb;old jsonb;out jsonb;
begin
 if p_kind is null or p_kind not in('channel','collection') then raise exception 'Invalid private group scope' using errcode='22023';end if;
 delta:=sb_v11_direct_private.copy_impact759(p_kind,p_group,null);
 old:=public.sb_v11_own_private_group_impact(p_kind,p_group);
 if old->>'groupId' is distinct from p_group::text or old->>'kind' is distinct from p_kind then raise exception 'Private group impact unavailable' using errcode='42501';end if;
 out:=sb_v11_direct_private.merge_impact760(old,delta);
 if out is null then raise exception 'Private group impact inconsistent' using errcode='42501';end if;
 return out;
end$$;
revoke all on function sb_v11_direct_private.group_impact760(text,uuid) from public,anon,authenticated,service_role;
create function sb_v11_direct_private.playlist_impact760(p_draft uuid,p_revision bigint)
returns jsonb language plpgsql security definer set search_path='' as $$
declare delta jsonb;old jsonb;out jsonb;
begin
 delta:=sb_v11_direct_private.copy_impact759('playlist',p_draft,p_revision);
 old:=public.sb_v11_own_private_playlist_impact(p_draft,p_revision);
 if old->>'draftId' is distinct from p_draft::text or old->'revision' is distinct from to_jsonb(p_revision) then raise exception 'Private playlist impact unavailable' using errcode='42501';end if;
 out:=sb_v11_direct_private.merge_impact760(old,delta);
 if out is null then raise exception 'Private playlist impact inconsistent' using errcode='42501';end if;
 return out;
end$$;
revoke all on function sb_v11_direct_private.playlist_impact760(uuid,bigint) from public,anon,authenticated,service_role;

-- SOURCE candidate761.sql 076b421c8b5d68ebca6b83704721f7ac2d9fd0da0c4ab29c0262a35719fa5079
do $$begin if md5(pg_get_functiondef('public.sb_v11_own_closure_impact()'::regprocedure)) is distinct from 'b8548616693195d6b89db0dcbb00ec3b'
 or md5(pg_get_functiondef('public.sb_v11_own_closure_impact_v2()'::regprocedure)) is distinct from 'ee23d5539c533bc31a352c046f0d3b7b'
 or md5(pg_get_functiondef('public.sb_v11_own_closure_impact_v3()'::regprocedure)) is distinct from 'fdd93bbad47ce622bc5140ab12ab5719'
 or md5(pg_get_functiondef('public.sb_v11_own_closure_impact_v4()'::regprocedure)) is distinct from 'e81683bbfae586dc84fd849281cc4218'
 or md5(pg_get_functiondef('public.sb_v11_own_closure_impact_v5()'::regprocedure)) is distinct from '7ef098833dcbe4834edd48a510f1cd16'
 or md5(pg_get_functiondef('public.sb_v11_own_closure_impact_v7()'::regprocedure)) is distinct from '36dabd58995aa1c348ac01de922c8cd3'
 or md5(pg_get_functiondef('public.sb_v11_own_form_image_inventory()'::regprocedure)) is distinct from 'bf228410fb4cdb65f11d441d83239f99'
 or md5(pg_get_functiondef('public.sb_v11_own_private_upload_impact(uuid)'::regprocedure)) is distinct from '34aa83e2632a7c7795ea175d34afbe83'
 or md5(pg_get_functiondef('public.sb_v11_own_channel_image_usage()'::regprocedure)) is distinct from '33a0689af76b9132ef2645f305eef6f0' then raise exception 'Exact legacy closure/upload impact contracts changed';end if;end$$;
-- LOCAL ONLY, exact old contracts plus V3 delta; no closure, deletion, grant or old API change.
create function sb_v11_direct_private.closure_impact761()
returns jsonb language plpgsql security definer set search_path='' as $$
declare delta jsonb;old jsonb;out jsonb;
begin
 delta:=sb_v11_direct_private.copy_impact759('account',null,null);
 old:=public.sb_v11_own_closure_impact_v7();
 out:=sb_v11_direct_private.merge_impact760(old,delta);
 if out is null then raise exception 'Private account inventory unavailable' using errcode='42501';end if;
 return out;
end$$;
revoke all on function sb_v11_direct_private.closure_impact761() from public,anon,authenticated,service_role;
create function sb_v11_direct_private.upload_impact761(p_movie uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare delta jsonb;old jsonb;out jsonb;
begin
 delta:=sb_v11_direct_private.copy_impact759('video',p_movie,null);
 old:=public.sb_v11_own_private_upload_impact(p_movie);
 if old->>'movieId' is distinct from p_movie::text then raise exception 'Private upload impact unavailable' using errcode='42501';end if;
 out:=sb_v11_direct_private.merge_impact760(old,delta);
 if out is null then raise exception 'Private upload impact inconsistent' using errcode='42501';end if;
 return out;
end$$;
revoke all on function sb_v11_direct_private.upload_impact761(uuid) from public,anon,authenticated,service_role;

-- SOURCE candidate762.sql 6fdeff8b48b2a337e5592fa89abd76865ab09786cd7bc63b62add1664f21ff79
-- LOCAL ONLY. Isolated immutable V3 dependency registry. Do not alter old group/playlist
-- removal functions, visibility, membership, source rights or older placement rows.
do $$begin
 if not exists(select 1 from pg_constraint where conrelid='public.sb_v11_creator_groups'::regclass and conname='sb_v11_creator_groups_id_owner_kind_unique' and contype='u' and pg_get_constraintdef(oid)='UNIQUE (id, owner_id, kind)')
 or not exists(select 1 from pg_constraint where conrelid='public.sb_v11_private_playlist_drafts'::regclass and conname='sb_v11_private_playlist_drafts_id_owner_unique' and contype='u' and pg_get_constraintdef(oid)='UNIQUE (id, owner_id)')
 or not exists(select 1 from pg_constraint where conrelid='public.sb_v11_group_placements'::regclass and conname='sb_v11_group_placements_group_id_owner_id_kind_fkey' and confrelid='public.sb_v11_creator_groups'::regclass and confdeltype='r' and confupdtype='a' and pg_get_constraintdef(oid)='FOREIGN KEY (group_id, owner_id, kind) REFERENCES sb_v11_creator_groups(id, owner_id, kind) ON DELETE RESTRICT')
 or not exists(select 1 from pg_constraint where conrelid='public.sb_v11_private_playlist_placements'::regclass and conname='sb_v11_private_playlist_placements_draft_id_owner_id_fkey' and confrelid='public.sb_v11_private_playlist_drafts'::regclass and confdeltype='r' and confupdtype='a' and pg_get_constraintdef(oid)='FOREIGN KEY (draft_id, owner_id) REFERENCES sb_v11_private_playlist_drafts(id, owner_id) ON DELETE RESTRICT')
 or exists(select 1 from sb_v11_direct_private.studio_direct_candidates757) then raise exception 'V3 group and playlist placement prerequisites changed';end if;
end$$;
alter table sb_v11_direct_private.studio_direct_candidates757 add constraint studio_direct_candidates762_id_owner unique(id,owner_id);
create table sb_v11_direct_private.studio_v3_group_refs762(
 candidate_id uuid not null,owner_id uuid not null,group_id uuid not null,kind text not null check(kind in('channel','collection')),
 primary key(candidate_id,group_id,kind),
 foreign key(candidate_id,owner_id) references sb_v11_direct_private.studio_direct_candidates757(id,owner_id) on delete cascade,
 foreign key(group_id,owner_id,kind) references public.sb_v11_creator_groups(id,owner_id,kind) on delete restrict
);
create table sb_v11_direct_private.studio_v3_playlist_refs762(
 candidate_id uuid not null,owner_id uuid not null,draft_id uuid not null,
 primary key(candidate_id,draft_id),
 foreign key(candidate_id,owner_id) references sb_v11_direct_private.studio_direct_candidates757(id,owner_id) on delete cascade,
 foreign key(draft_id,owner_id) references public.sb_v11_private_playlist_drafts(id,owner_id) on delete restrict
);
create index studio_v3_group_refs762_target on sb_v11_direct_private.studio_v3_group_refs762(group_id,owner_id,kind);
create index studio_v3_playlist_refs762_target on sb_v11_direct_private.studio_v3_playlist_refs762(draft_id,owner_id);
alter table sb_v11_direct_private.studio_v3_group_refs762 enable row level security;
alter table sb_v11_direct_private.studio_v3_playlist_refs762 enable row level security;
revoke all on table sb_v11_direct_private.studio_v3_group_refs762,sb_v11_direct_private.studio_v3_playlist_refs762 from public,anon,authenticated,service_role;
create function sb_v11_direct_private.register_v3_placement_refs762()
returns trigger language plpgsql security definer set search_path='' as $$
declare g record;p record;groups_n int;playlists_n int;
begin
 if tg_op<>'INSERT' or tg_table_schema<>'sb_v11_direct_private' or tg_table_name<>'studio_direct_candidates757' or new.owner_id is null or new.id is null
 or sb_v11_direct_private.frozen_copy_labels758(new.snapshot,new.manifest,new.manifest_key,new.site_id,new.revision,new.review_stamp) is null then raise exception 'V3 placement evidence unavailable' using errcode='42501';end if;
 -- Exact one registry row per owned private group/playlist identity, not per placement.
 -- Older official/legacy group IDs and native single videos are not private group IDs.
 for g in select distinct (v->>'groupId')::uuid id,v->>'kind' kind from jsonb_array_elements(new.manifest->'groups') v where v->>'kind' in('channel','collection') order by id,kind loop
  insert into sb_v11_direct_private.studio_v3_group_refs762(candidate_id,owner_id,group_id,kind) values(new.id,new.owner_id,g.id,g.kind);
 end loop;
 for p in select distinct (v->>'groupId')::uuid id from jsonb_array_elements(new.manifest->'groups') v where v->>'kind'='private-playlist' order by id loop
  insert into sb_v11_direct_private.studio_v3_playlist_refs762(candidate_id,owner_id,draft_id) values(new.id,new.owner_id,p.id);
 end loop;
 select count(*) into groups_n from sb_v11_direct_private.studio_v3_group_refs762 where candidate_id=new.id and owner_id=new.owner_id;
 select count(*) into playlists_n from sb_v11_direct_private.studio_v3_playlist_refs762 where candidate_id=new.id and owner_id=new.owner_id;
 if groups_n<>(select count(distinct (v->>'groupId',v->>'kind')) from jsonb_array_elements(new.manifest->'groups') v where v->>'kind' in('channel','collection')) or playlists_n<>(select count(distinct v->>'groupId') from jsonb_array_elements(new.manifest->'groups') v where v->>'kind'='private-playlist') then raise exception 'V3 placement evidence incomplete' using errcode='42501';end if;
 return new;
end$$;
revoke all on function sb_v11_direct_private.register_v3_placement_refs762() from public,anon,authenticated,service_role;
create trigger studio_v3_placement_registry762 after insert on sb_v11_direct_private.studio_direct_candidates757 for each row execute function sb_v11_direct_private.register_v3_placement_refs762();

-- SOURCE candidate763.sql 72c3c54ce1a6576b55b3c5fb9a8f62f62a33b4ac645ec33a3a3dcb87211995d5
-- LOCAL ONLY: frozen owner-private source availability status; no source locator,
-- playback authorization, change to existing source removal, or new FK to source rows.
do $$begin
 if md5(pg_get_functiondef('sb_v11_direct_private.command(text,uuid,bigint,uuid,text,text,text,text,boolean,boolean)'::regprocedure)) is distinct from '0b64a6fe4a180451b579fd95fff50473'
 or md5(pg_get_functiondef('sb_v11_direct_private.group_assignment(text,uuid,bigint,bigint,jsonb,uuid,boolean)'::regprocedure)) is distinct from 'a4fb359abae47d85ad2e0245c7002f9b'
 or md5(pg_get_functiondef('sb_v11_direct_private.mixed_queue748(text,text,uuid,text,bigint,integer,jsonb,boolean)'::regprocedure)) is distinct from '1f6f18f2d7efdd021255a0490f906457'
 or md5(pg_get_functiondef('sb_v11_direct_private.retire_group_assignment745()'::regprocedure)) is distinct from '6fd5fe61433198dcbd051e14faf0b70e'
 or md5(pg_get_functiondef('sb_v11_external_private.command(text,uuid,bigint,uuid,text,text,text,text,boolean,boolean)'::regprocedure)) is distinct from 'd1bfaf1288b58db28ff7a978338c2f12'
 or md5(pg_get_functiondef('sb_v11_external_private.group_assignment(text,uuid,bigint,bigint,jsonb,uuid,boolean)'::regprocedure)) is distinct from 'f9bca0d4a35b568b57a1c425c20c6143'
 then raise exception 'Exact installed source retirement prerequisites changed';end if;
end$$;
create function sb_v11_direct_private.frozen_source_status763(p_site uuid,p_site_revision bigint,p_candidate uuid,p_copy_revision bigint)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid();checked jsonb;r sb_v11_direct_private.studio_direct_candidates757%rowtype;route jsonb;p jsonb;e jsonb;ref jsonb;out jsonb:='[]';kind text;s record;asgn record;state text;
begin
 -- Existing reader proves current owner/session/site and frozen digest/shape,
 -- even when historical, but explicitly never authorizes playback.
 checked:=sb_v11_direct_private.read_studio_copy758(p_site,p_site_revision,p_candidate,p_copy_revision);
 if checked->'ok' is distinct from 'true'::jsonb or checked->'publishEnabled' is distinct from 'false'::jsonb or checked->'playbackEnabled' is distinct from 'false'::jsonb then raise exception 'Private copy unavailable' using errcode='42501';end if;
 select * into r from sb_v11_direct_private.studio_direct_candidates757 c where c.id=p_candidate and c.owner_id=a and c.site_id=p_site and c.revision=p_copy_revision for share;
 if not found then raise exception 'Private copy unavailable' using errcode='42501';end if;
 for route in select value from jsonb_array_elements(r.manifest->'placementKinds') loop
  if route->>'source' not in('direct','mixed') then continue;end if;
  select value into p from jsonb_array_elements(r.manifest->(route->>'source')->'placements') where value->'pageId'=route->'pageId' and value->'blockId'=route->'blockId';
  for e in select value from jsonb_array_elements(p->'entries') loop
   ref:=e->'ref';kind:=ref->>'kind';if kind not in('direct','external') then continue;end if;
   state:='unavailable';s:=null;asgn:=null;
   if kind='direct' then
    select d.active,d.revision,d.rights_confirmed_at into s from sb_v11_direct_private.drafts d where d.id=(ref->>'id')::uuid and d.owner_id=a for share;
    if found then
     if not s.active or s.rights_confirmed_at is null then state:='withdrawn';
     elsif s.revision<>(ref->>'sourceRevision')::bigint then state:='review-required';
     else
      select d.revision,d.source_revision,d.refs into asgn from sb_v11_direct_private.group_assignments d where d.source_id=(ref->>'id')::uuid and d.owner_id=a for share;
      if found and asgn.revision=(ref->>'assignmentRevision')::bigint and asgn.source_revision=s.revision and exists(select from jsonb_array_elements(asgn.refs) q where q->>'id'=p->>'groupId' and q->>'kind'=p->>'kind') then state:='reference-recorded';else state:='review-required';end if;
     end if;
    end if;
   else
    select d.active,d.revision,d.rights_confirmed_at into s from sb_v11_external_private.drafts d where d.id=(ref->>'id')::uuid and d.owner_id=a for share;
    if found then
     if not s.active or s.rights_confirmed_at is null then state:='withdrawn';
     elsif s.revision<>(ref->>'sourceRevision')::bigint then state:='review-required';
     else
      select d.revision,d.source_revision,d.refs into asgn from sb_v11_external_private.group_assignments d where d.source_id=(ref->>'id')::uuid and d.owner_id=a for share;
      if found and asgn.revision=(ref->>'assignmentRevision')::bigint and asgn.source_revision=s.revision and exists(select from jsonb_array_elements(asgn.refs) q where q->>'id'=p->>'groupId' and q->>'kind'=p->>'kind') then state:='reference-recorded';else state:='review-required';end if;
     end if;
    end if;
   end if;
   -- Only location + position + status. No source ID, locator, grant, or claim of playability.
   out:=out||jsonb_build_array(jsonb_build_object('pageId',route->'pageId','blockId',route->'blockId','position',e->'position','kind',kind,'state',state));
  end loop;
 end loop;
 return jsonb_build_object('ok',true,'id',r.id,'revision',r.revision,'currentState',checked->'state','sourceStates',out,'publishEnabled',false,'playbackEnabled',false);
end$$;
revoke all on function sb_v11_direct_private.frozen_source_status763(uuid,bigint,uuid,bigint) from public,anon,authenticated,service_role;

-- SOURCE candidate764.sql f09211c3e1934a6dbed28cd9b30c5b6206eec8deb15439b4bce8e145491185fc
-- LOCAL ONLY: current video rights/eligibility state for historical private copy.
-- Never a playback grant, public declaration, source locator or mutation.
do $$begin
 if md5(pg_get_functiondef('sb_v11_group_guard.private_video_eligible(uuid,uuid)'::regprocedure)) is distinct from 'ecc64a812fccd6c0bbdf60870c5a7503'
 or md5(pg_get_functiondef('public.sb_v11_video_rights_draft(text,uuid,integer,text,boolean)'::regprocedure)) is distinct from 'dc55cdeeedb11202d6e2c695c5df1960'
 then raise exception 'Exact installed video rights prerequisites changed';end if;
end$$;
create function sb_v11_direct_private.frozen_video_status764(p_site uuid,p_site_revision bigint,p_candidate uuid,p_copy_revision bigint)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid();checked jsonb;r sb_v11_direct_private.studio_direct_candidates757%rowtype;route jsonb;p jsonb;e jsonb;ref jsonb;out jsonb:='[]';mid uuid;pos int;was_private boolean;m record;d record;eligibility text;rights text;intent text;source_version text;
begin
 checked:=sb_v11_direct_private.read_studio_copy758(p_site,p_site_revision,p_candidate,p_copy_revision);
 if checked->'ok' is distinct from 'true'::jsonb or checked->'publishEnabled' is distinct from 'false'::jsonb or checked->'playbackEnabled' is distinct from 'false'::jsonb then raise exception 'Private copy unavailable' using errcode='42501';end if;
 select * into r from sb_v11_direct_private.studio_direct_candidates757 c where c.id=p_candidate and c.owner_id=a and c.site_id=p_site and c.revision=p_copy_revision for share;
 if not found then raise exception 'Private copy unavailable' using errcode='42501';end if;
 for route in select value from jsonb_array_elements(r.manifest->'placementKinds') loop
  if route->>'source'='native' then
   select value into p from jsonb_array_elements(r.manifest->'groups') where value->'pageId'=route->'pageId' and value->'blockId'=route->'blockId';
  else
   select value into p from jsonb_array_elements(r.manifest->(route->>'source')->'placements') where value->'pageId'=route->'pageId' and value->'blockId'=route->'blockId';
  end if;
  pos:=-1;
  for e in select value from jsonb_array_elements(case when route->>'source'='native' then p->'titles' else p->'entries' end) loop
   pos:=pos+1;
   if route->>'source'='native' then mid:=(e->>'titleId')::uuid;was_private:=coalesce((e->>'privateUpload')::boolean,false);
   else ref:=e->'ref';if ref->>'kind'<>'video' then continue;end if;mid:=(ref->>'id')::uuid;was_private:=(ref->>'privateUpload')::boolean;end if;
   eligibility:='unavailable';rights:='not-verified';intent:='unrecorded';m:=null;d:=null;
   select x.status,x.source_type,x.video_url,x.mux_playback_url,x.duration_seconds,x.tags,x.v11_visibility_intent into m from public.sb_movies x where x.id=mid and x.owner_id=a for share;
   if found then
    if '__sb_v11_private_removed_v1'=any(m.tags) then eligibility:='withdrawn';
    elsif was_private and sb_v11_group_guard.private_video_eligible(a,mid) then
     eligibility:='private-eligible-reference';intent:=coalesce(m.v11_visibility_intent,'private');
     source_version:=encode(sha256(convert_to(jsonb_build_array(m.source_type,m.video_url,m.mux_playback_url,m.duration_seconds)::text,'UTF8')),'hex');
     select x.owner_id,x.source_version,x.state,x.declaration_version into d from public.sb_v11_video_rights_declarations x where x.movie_id=mid for share;
     if not found then rights:='not-recorded';
     elsif d.owner_id<>a or d.declaration_version<>1 then rights:='not-verified';
     elsif d.state='withdrawn' then rights:='withdrawn';
     elsif d.state='declared' and d.source_version=source_version then rights:='current-declaration';
     elsif d.state='declared' then rights:='source-changed';end if;
    elsif not was_private and m.status='published' then eligibility:='legacy-reference-only';end if;
   end if;
   out:=out||jsonb_build_array(jsonb_build_object('pageId',route->'pageId','blockId',route->'blockId','position',pos,'kind','video','eligibility',eligibility,'currentRights',rights,'currentIntent',intent));
  end loop;
 end loop;
 return jsonb_build_object('ok',true,'id',r.id,'revision',r.revision,'currentState',checked->'state','videoStates',out,'publishEnabled',false,'playbackEnabled',false);
end$$;
revoke all on function sb_v11_direct_private.frozen_video_status764(uuid,bigint,uuid,bigint) from public,anon,authenticated,service_role;

-- SOURCE candidate765.sql ca81dba096d756ec10f559895470b9355a07eb7b06e33a21ba257aa6f6767d56
-- LOCAL ONLY: match old owner-profile deletion cascade and preserve request-only lifecycle.
-- No closure action, altered old grants, old function or actual deletion.
do $$begin
 if (select pg_get_constraintdef(oid) from pg_constraint where conrelid='public.sb_profiles'::regclass and conname='sb_profiles_id_fkey') is distinct from 'FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE'
 or (select pg_get_constraintdef(oid) from pg_constraint where conrelid='public.sb_v11_release_candidates'::regclass and conname='sb_v11_release_candidates_owner_id_fkey') is distinct from 'FOREIGN KEY (owner_id) REFERENCES sb_profiles(id) ON DELETE CASCADE'
 or md5(pg_get_functiondef('public.sb_request_account_deletion(text,text,jsonb)'::regprocedure)) is distinct from 'd1ea56c34c7f6ecf9f8ccdf7bf6bb6f8'
 or md5(pg_get_functiondef('public.sb_owner_set_account_deletion_status(uuid,text,text)'::regprocedure)) is distinct from '66bb3263080d9abd1bb966931bf2f7be'
 or md5(pg_get_functiondef('public.sb_touch_account_deletion_request()'::regprocedure)) is distinct from '09eccc56c1f2dc260eb29c90c6d7edc4'
 or md5(pg_get_functiondef('public.sb_is_admin_or_owner()'::regprocedure)) is distinct from '1935c4bc2c59d2509b25ce737d78bff2'
 or md5(pg_get_functiondef('private.sb_is_admin_or_owner_internal()'::regprocedure)) is distinct from '458ebb367067f353541c5c25562bcd16'
 then raise exception 'Exact existing account closure prerequisites changed';end if;
end$$;
-- Same privacy lifecycle as legacy immutable copies: no orphaned history after
-- profile deletion, no new obstacle to a separately authorized legal erasure.
-- Request/approval and ordinary sign-out/deactivation are NOT profile deletion.
-- Direct-inclusive binding contains an owner-bound placement locator; remove it
-- on separately authorized profile erasure, just like saved copies.
alter table sb_v11_direct_private.studio_direct_bindings750 add constraint sb_v11_direct_binding_profile775 foreign key(owner_id) references public.sb_profiles(id) on delete cascade;
alter table sb_v11_direct_private.studio_direct_candidates757 add constraint sb_v11_v3_copy_profile765 foreign key(owner_id) references public.sb_profiles(id) on delete cascade;
alter table sb_v11_direct_private.studio_direct_discarded757 add constraint sb_v11_v3_tombstone_profile765 foreign key(owner_id) references public.sb_profiles(id) on delete cascade;

-- SOURCE candidate766.sql e87a01a6c11e83e63d80ec03bb588a22d605509c2e85c7dd4da177915bbbe226
-- LOCAL ONLY: narrow owner-private read-only UI contract, no capture/discard,
-- publication, playback, old reader change or new source disclosure.
create function public.sb_v11_private_studio_copies766(p_site uuid,p_site_revision bigint)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=sb_v11_direct_private.actor_copy_impact759();r jsonb;
begin
 r:=sb_v11_direct_private.list_studio_copies757(p_site,p_site_revision);
 if r->'ok' is distinct from 'true'::jsonb or r->>'siteId' is distinct from p_site::text or r->'revision' is distinct from to_jsonb(p_site_revision) or jsonb_typeof(r->'candidates') is distinct from 'array' then raise exception 'Private copy list unavailable' using errcode='42501';end if;
 return r||jsonb_build_object('publishEnabled',false,'playbackEnabled',false);
end$$;
create function public.sb_v11_private_studio_copy766(p_site uuid,p_site_revision bigint,p_candidate uuid,p_copy_revision bigint,p_view text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=sb_v11_direct_private.actor_copy_impact759();listed jsonb;item jsonb;copy jsonb;ss jsonb;vs jsonb;placement jsonb;ent jsonb;current jsonb;entries jsonb;out jsonb:='[]';n int:=0;v int;
begin
 if p_view is null or p_view not in('detail','export') or p_candidate is null or p_copy_revision is null or p_copy_revision not between 1 and p_site_revision then raise exception 'Invalid private copy view' using errcode='22023';end if;
 listed:=sb_v11_direct_private.list_studio_copies757(p_site,p_site_revision);
 select value into item from jsonb_array_elements(listed->'candidates') where value->>'id'=p_candidate::text and value->'revision'=to_jsonb(p_copy_revision);
 if not found then raise exception 'Private copy unavailable' using errcode='42501';end if;
 v:=(item->>'version')::int;
 -- Preserve legacy reader and export paths rather than reinterpreting V1/V2.
 if v in(1,2) then return jsonb_build_object('ok',true,'siteId',p_site,'siteRevision',p_site_revision,'candidate',item,'legacyReaderRequired',true,'publishEnabled',false,'playbackEnabled',false);end if;
 if v<>3 then raise exception 'Private copy version unavailable' using errcode='42501';end if;
 if p_view='export' then
  return jsonb_build_object('ok',true,'siteId',p_site,'siteRevision',p_site_revision,'candidate',item,'legacyReaderRequired',false,'export',sb_v11_direct_private.export_copy_metadata759(p_site,p_site_revision,p_candidate,p_copy_revision),'publishEnabled',false,'playbackEnabled',false);
 end if;
 copy:=sb_v11_direct_private.read_studio_copy758(p_site,p_site_revision,p_candidate,p_copy_revision);
 ss:=sb_v11_direct_private.frozen_source_status763(p_site,p_site_revision,p_candidate,p_copy_revision);
 vs:=sb_v11_direct_private.frozen_video_status764(p_site,p_site_revision,p_candidate,p_copy_revision);
 if copy->'ok' is distinct from 'true'::jsonb or copy->'id' is distinct from to_jsonb(p_candidate) or copy->'revision' is distinct from to_jsonb(p_copy_revision)
 or copy->'publishEnabled' is distinct from 'false'::jsonb or copy->'playbackEnabled' is distinct from 'false'::jsonb
 or ss->'ok' is distinct from 'true'::jsonb or vs->'ok' is distinct from 'true'::jsonb or ss->'id' is distinct from copy->'id' or vs->'id' is distinct from copy->'id'
 or ss->'revision' is distinct from copy->'revision' or vs->'revision' is distinct from copy->'revision' or ss->'currentState' is distinct from copy->'state' or vs->'currentState' is distinct from copy->'state'
 or ss->'publishEnabled' is distinct from 'false'::jsonb or ss->'playbackEnabled' is distinct from 'false'::jsonb or vs->'publishEnabled' is distinct from 'false'::jsonb or vs->'playbackEnabled' is distinct from 'false'::jsonb
 or jsonb_typeof(copy->'placements') is distinct from 'array' or jsonb_typeof(ss->'sourceStates') is distinct from 'array' or jsonb_typeof(vs->'videoStates') is distinct from 'array'
 then raise exception 'Private copy status unavailable' using errcode='42501';end if;
 for placement in select value from jsonb_array_elements(copy->'placements') loop
  entries:='[]';
  for ent in select value from jsonb_array_elements(placement->'entries') loop
   n:=n+1;if n>1000 then raise exception 'Private copy view limit' using errcode='22023';end if;
   select value into current from jsonb_array_elements(case when ent->>'kind'='video' then vs->'videoStates' else ss->'sourceStates' end) where value->'pageId'=placement->'pageId' and value->'blockId'=placement->'blockId' and value->'position'=ent->'position' and value->'kind'=ent->'kind';
   if not found or (select count(*) from jsonb_array_elements(case when ent->>'kind'='video' then vs->'videoStates' else ss->'sourceStates' end) where value->'pageId'=placement->'pageId' and value->'blockId'=placement->'blockId' and value->'position'=ent->'position' and value->'kind'=ent->'kind')<>1 then raise exception 'Private copy position unavailable' using errcode='42501';end if;
   if ent->>'kind'='video' then
    if (select count(*) from jsonb_object_keys(current))<>7 or current->>'eligibility' not in('unavailable','withdrawn','private-eligible-reference','legacy-reference-only') or current->>'currentRights' not in('not-verified','not-recorded','withdrawn','current-declaration','source-changed') or current->>'currentIntent' not in('unrecorded','private','public') then raise exception 'Private video status unavailable' using errcode='42501';end if;
    current:=jsonb_build_object('eligibility',current->'eligibility','rights',current->'currentRights','intent',current->'currentIntent');
   else
    if ent->>'kind' not in('external','direct') or (select count(*) from jsonb_object_keys(current))<>5 or current->>'state' not in('unavailable','withdrawn','review-required','reference-recorded') then raise exception 'Private source status unavailable' using errcode='42501';end if;
    current:=jsonb_build_object('state',current->'state');
   end if;
   entries:=entries||jsonb_build_array(ent||jsonb_build_object('currentStatus',current));
  end loop;
  out:=out||jsonb_build_array(placement||jsonb_build_object('entries',entries));
 end loop;
 if n<>jsonb_array_length(ss->'sourceStates')+jsonb_array_length(vs->'videoStates') or sb_v11_direct_private.read_studio_copy758(p_site,p_site_revision,p_candidate,p_copy_revision) is distinct from copy then raise exception 'Private copy changed' using errcode='42501';end if;
 return jsonb_build_object('ok',true,'siteId',p_site,'siteRevision',p_site_revision,'candidate',item,'legacyReaderRequired',false,'copy',copy||jsonb_build_object('placements',out),'publishEnabled',false,'playbackEnabled',false);
end$$;
create function public.sb_v11_private_studio_copy_impact766(p_kind text,p_target uuid,p_revision bigint)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=sb_v11_direct_private.actor_copy_impact759();delta jsonb;legacy_merged jsonb;
begin
 delta:=sb_v11_direct_private.copy_impact759(p_kind,p_target,p_revision);
 if p_kind='account' then legacy_merged:=sb_v11_direct_private.closure_impact761();
 elsif p_kind='site' then legacy_merged:=sb_v11_direct_private.site_impact760(p_target,p_revision);
 elsif p_kind='video' then legacy_merged:=sb_v11_direct_private.upload_impact761(p_target);
 elsif p_kind='playlist' then legacy_merged:=sb_v11_direct_private.playlist_impact760(p_target,p_revision);
 elsif p_kind in('channel','collection') then legacy_merged:=sb_v11_direct_private.group_impact760(p_kind,p_target);
 elsif p_kind in('direct','external') then legacy_merged:=null;
 else raise exception 'Invalid impact kind' using errcode='22023';end if;
 if legacy_merged is not null and (legacy_merged->'savedReleaseCopies' is null or (legacy_merged->>'savedReleaseCopies')::bigint<(delta->>'directInclusiveSavedCopies')::bigint) then raise exception 'Private impact inconsistent' using errcode='42501';end if;
 return jsonb_build_object('ok',true,'kind',p_kind,'targetId',p_target,'revision',p_revision,'v3Impact',delta,'combinedImpact',legacy_merged,'legacyImpactIncluded',legacy_merged is not null,'removalEnabled',false,'publishEnabled',false,'playbackEnabled',false);
end$$;
revoke all on function public.sb_v11_private_studio_copies766(uuid,bigint),public.sb_v11_private_studio_copy766(uuid,bigint,uuid,bigint,text),public.sb_v11_private_studio_copy_impact766(text,uuid,bigint) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_private_studio_copies766(uuid,bigint),public.sb_v11_private_studio_copy766(uuid,bigint,uuid,bigint,text),public.sb_v11_private_studio_copy_impact766(text,uuid,bigint) to authenticated;

-- SOURCE candidate767.sql 094d2674862eec03764d07bb74948e39cce9cb9f00b680dd3f04ab476aaf76a4
-- LOCAL ONLY: bounded private review and explicit V3 copy commands.
-- Existing V1/V2, storage guards, publication and playback remain untouched.
create function public.sb_v11_private_studio_copy_review767(p_site uuid,p_site_revision bigint)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=sb_v11_direct_private.actor_copy_impact759();prepared jsonb;draft jsonb;labels jsonb;listed jsonb;existing jsonb;n int;num int;
begin
 prepared:=sb_v11_direct_private.prepare_studio_direct_capture756(p_site,p_site_revision,null);
 if prepared->'manifest'->'version' is distinct from '3'::jsonb or prepared->'publishEnabled' is distinct from 'false'::jsonb or coalesce(prepared->>'reviewStamp','')!~'^[a-f0-9]{64}$' or coalesce(prepared->>'manifestKey','')!~'^[a-f0-9]{64}$' then raise exception 'Private review unavailable' using errcode='42501';end if;
 select settings_json into draft from public.sb_site_pages where id=p_site and owner_id=a and page_type='v11_account_draft' and status='draft' and v11_revision=p_site_revision for share;
 if not found then raise exception 'Private review unavailable' using errcode='42501';end if;
 labels:=sb_v11_direct_private.frozen_copy_labels758(draft,prepared->'manifest',prepared->>'manifestKey',p_site,p_site_revision,prepared->>'reviewStamp');
 if jsonb_typeof(labels) is distinct from 'array' then raise exception 'Private review unavailable' using errcode='42501';end if;
 select coalesce(sum(jsonb_array_length(x->'entries')),0)::int into num from jsonb_array_elements(labels) x;
 if num<1 or num>1000 then raise exception 'Private review limit' using errcode='22023';end if;
 listed:=sb_v11_direct_private.list_studio_copies757(p_site,p_site_revision);n:=jsonb_array_length(listed->'candidates');
 select jsonb_build_object('id',id,'revision',revision,'version',3,'createdAt',created_at) into existing from sb_v11_direct_private.studio_direct_candidates757 where owner_id=a and site_id=p_site and revision=p_site_revision and manifest_key=prepared->>'manifestKey' and review_stamp=prepared->>'reviewStamp' for share;
 if existing is not null and not exists(select from jsonb_array_elements(listed->'candidates') x where x=existing) then raise exception 'Private review list changed' using errcode='42501';end if;
 return jsonb_build_object('ok',true,'siteId',p_site,'siteRevision',p_site_revision,'version',3,'reviewStamp',prepared->'reviewStamp','placements',labels,'entryCount',num,'savedCopyCount',n,'remainingSlots',5-n,'existingCopy',existing,'saveEnabled',n<5 and existing is null,'publishEnabled',false,'playbackEnabled',false);
end$$;
create function public.sb_v11_private_studio_copy_capture767(p_site uuid,p_site_revision bigint,p_review_stamp text,p_candidate uuid,p_confirm boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=sb_v11_direct_private.actor_copy_impact759();x jsonb;listed jsonb;item jsonb;
begin
 if p_confirm is distinct from true then raise exception 'Explicit private capture confirmation required' using errcode='22023';end if;
 x:=sb_v11_direct_private.capture_studio_direct_candidate757(p_site,p_site_revision,p_review_stamp,p_candidate,true);
 if x->>'id' is distinct from p_candidate::text or x->'revision' is distinct from to_jsonb(p_site_revision) or x->'version' is distinct from '3'::jsonb or x->'ok' is distinct from 'true'::jsonb or jsonb_typeof(x->'changed') is distinct from 'boolean' or x->'publishEnabled' is distinct from 'false'::jsonb then raise exception 'Private capture failed exact readback' using errcode='42501';end if;
 listed:=sb_v11_direct_private.list_studio_copies757(p_site,p_site_revision);
 select value into item from jsonb_array_elements(listed->'candidates') where value->'id'=to_jsonb(p_candidate) and value->'revision'=to_jsonb(p_site_revision) and value->'version'='3'::jsonb;
 if not found then raise exception 'Private capture missing' using errcode='42501';end if;
 return jsonb_build_object('ok',true,'siteId',p_site,'siteRevision',p_site_revision,'candidate',item,'changed',x->'changed','savedCopyCount',jsonb_array_length(listed->'candidates'),'publishEnabled',false,'playbackEnabled',false);
end$$;
create function public.sb_v11_private_studio_copy_discard767(p_site uuid,p_site_revision bigint,p_candidate uuid,p_copy_revision bigint,p_request uuid,p_confirm boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=sb_v11_direct_private.actor_copy_impact759();x jsonb;listed jsonb;
begin
 if p_confirm is distinct from true then raise exception 'Explicit private discard confirmation required' using errcode='22023';end if;
 x:=sb_v11_direct_private.discard_studio_direct_candidate757(p_site,p_site_revision,p_candidate,p_copy_revision,p_request,true);
 if x->'ok' is distinct from 'true'::jsonb or x->'discarded' is distinct from 'true'::jsonb or x->>'id' is distinct from p_candidate::text or x->'revision' is distinct from to_jsonb(p_copy_revision) or x->'version' is distinct from '3'::jsonb or jsonb_typeof(x->'changed') is distinct from 'boolean' then raise exception 'Private discard failed exact readback' using errcode='42501';end if;
 listed:=sb_v11_direct_private.list_studio_copies757(p_site,p_site_revision);
 if exists(select from jsonb_array_elements(listed->'candidates') where value->>'id'=p_candidate::text) then raise exception 'Private copy remains' using errcode='42501';end if;
 return jsonb_build_object('ok',true,'siteId',p_site,'siteRevision',p_site_revision,'candidateId',p_candidate,'copyRevision',p_copy_revision,'discarded',true,'changed',x->'changed','savedCopyCount',jsonb_array_length(listed->'candidates'),'publishEnabled',false,'playbackEnabled',false);
end$$;
revoke all on function public.sb_v11_private_studio_copy_review767(uuid,bigint),public.sb_v11_private_studio_copy_capture767(uuid,bigint,text,uuid,boolean),public.sb_v11_private_studio_copy_discard767(uuid,bigint,uuid,bigint,uuid,boolean) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_private_studio_copy_review767(uuid,bigint),public.sb_v11_private_studio_copy_capture767(uuid,bigint,text,uuid,boolean),public.sb_v11_private_studio_copy_discard767(uuid,bigint,uuid,bigint,uuid,boolean) to authenticated;

-- SOURCE candidate771-site-v2.sql 4a40c2209c56c345b0fdf376e90d31ba0cbf00bb19c5f41329c23788a1851cdd
-- LOCAL ONLY. Supersede the local V3 website impact projection's legacy V1 reader
-- with the actual installed V2 contract, preserving policy and invitation counts.
do $$begin if md5(pg_get_functiondef('public.sb_v11_own_private_site_impact_v2(uuid,bigint)'::regprocedure)) is distinct from '41fa2cc618f4b7c4cbdca8b1e576d439'
 then raise exception 'Exact current website impact V2 contract changed';end if;end$$;
create or replace function sb_v11_direct_private.site_impact760(p_site uuid,p_revision bigint)
returns jsonb language plpgsql security definer set search_path='' as $$
declare delta jsonb;old jsonb;out jsonb;
begin
 delta:=sb_v11_direct_private.copy_impact759('site',p_site,p_revision);
 old:=public.sb_v11_own_private_site_impact_v2(p_site,p_revision);
 if old->>'siteId' is distinct from p_site::text or old->'revision' is distinct from to_jsonb(p_revision) or old->'removalEnabled' is distinct from 'false'::jsonb or jsonb_typeof(old->'websitePolicyDrafts') is distinct from 'number' or jsonb_typeof(old->'invitationDrafts') is distinct from 'number' then raise exception 'Private website impact unavailable' using errcode='42501';end if;
 out:=sb_v11_direct_private.merge_impact760(old,delta);
 if out is null then raise exception 'Private website impact inconsistent' using errcode='42501';end if;
 return out;
end$$;
revoke all on function sb_v11_direct_private.site_impact760(uuid,bigint) from public,anon,authenticated,service_role;
commit;
