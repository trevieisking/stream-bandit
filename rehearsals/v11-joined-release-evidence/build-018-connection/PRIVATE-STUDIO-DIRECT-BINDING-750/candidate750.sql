-- SB750 local-only: separate typed direct-inclusive Studio binding.
-- No activation on the actual host until capture, visitor and exact browser contracts verified.
begin;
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
commit;
