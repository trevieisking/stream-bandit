begin;
-- SB722 local only. Private supplemental mixed queue binding to exact saved Studio block.
do $$begin
 if md5(pg_get_functiondef('sb_v11_external_private.mixed_group_queue(text,text,uuid,text,bigint,integer,jsonb,boolean)'::regprocedure)) is distinct from 'a47dc756dfaf3a9ea26e37d070d868ec' or md5(pg_get_functiondef('sb_v11_external_private.mixed_group_order(text,text,uuid,text,bigint,jsonb,uuid,boolean)'::regprocedure)) is distinct from '8881c034bf905e1f129578a20b37187f' or md5(pg_get_functiondef('sb_v11_external_private.group_links(text,text,uuid,text,uuid,bigint,bigint,boolean)'::regprocedure)) is distinct from '6c2cb279fb9b7176ad94b0eb64027f66' then raise exception 'Exact group scope changed';end if;
end$$;
create table sb_v11_external_private.studio_mixed_bindings(
 owner_id uuid not null,site_id uuid not null,page_id uuid not null,block_id uuid not null,
 site_revision bigint not null check(site_revision between 1 and 9007199254740990),
 site_stamp text not null check(site_stamp~'^[a-f0-9]{64}$'),
 group_kind text not null check(group_kind in('playlist','channel','collection')),group_id uuid not null,
 group_scope text not null check(group_scope~'^[a-f0-9]{64}$'),group_revision bigint not null check(group_revision between 1 and 9007199254740990),
 revision bigint not null check(revision between 1 and 9007199254740990),active boolean not null,
 last_request uuid not null,last_digest text not null check(last_digest~'^[a-f0-9]{64}$'),
 primary key(owner_id,site_id,page_id,block_id),unique(owner_id,last_request)
);
alter table sb_v11_external_private.studio_mixed_bindings enable row level security;
revoke all on sb_v11_external_private.studio_mixed_bindings from public,anon,authenticated,service_role;
create function sb_v11_external_private.studio_mixed_binding(p_action text,p_site uuid,p_page uuid,p_block uuid,p_site_revision bigint,p_site_stamp text,p_expected bigint,p_group_scope text,p_group_revision bigint,p_request uuid,p_confirm boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid();j jsonb:=auth.jwt();sid uuid;t timestamptz:=clock_timestamp();s record;
 pg jsonb;b jsonb;kind text;gid uuid;stamp text;candidate jsonb;queue jsonb;rec sb_v11_external_private.studio_mixed_bindings%rowtype;present boolean;valid_current boolean:=false;dg text;result jsonb;changed boolean:=false;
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
 select * into rec from sb_v11_external_private.studio_mixed_bindings x where x.owner_id=a and x.site_id=p_site and x.page_id=p_page and x.block_id=p_block for update;present:=found;
 if gid is null and (not present or p_action in('bind','queue')) then raise exception 'Block unavailable' using errcode='42501';end if;
 if gid is not null and p_action<>'detach' then
  begin candidate:=sb_v11_external_private.mixed_group_order('read',kind,gid,null,null,null,null,false);exception when sqlstate '42501' then candidate:=null;end;
  valid_current:=candidate is not null and candidate->>'state'='saved' and (candidate->>'staleCount')::int=0 and (candidate->>'missingNativeCount')::int=0;
 end if;
 if p_action='queue' then
  if not present or not rec.active or rec.revision<>p_expected or rec.site_revision<>p_site_revision or rec.site_stamp<>stamp or rec.group_kind<>kind or rec.group_id<>gid or not valid_current or rec.group_scope is distinct from candidate->>'scope' or rec.group_revision is distinct from (candidate->>'revision')::bigint then raise exception 'Binding unavailable; reopen' using errcode='42501';end if;
  queue:=sb_v11_external_private.mixed_group_queue('queue',kind,gid,rec.group_scope,rec.group_revision,null,null,true);
  return jsonb_build_object('ok',true,'siteId',p_site,'pageId',p_page,'blockId',p_block,'siteRevision',p_site_revision,'siteStamp',stamp,'bindingRevision',rec.revision,'queue',queue);
 end if;
 if p_action in('bind','detach') then
  if p_action='bind' then
   if not valid_current or p_group_scope is distinct from candidate->>'scope' or p_group_revision is distinct from (candidate->>'revision')::bigint then raise exception 'Group changed; reopen' using errcode='42501';end if;
   queue:=sb_v11_external_private.mixed_group_queue('queue',kind,gid,p_group_scope,p_group_revision,null,null,true);
   if queue is null or queue->>'ok' is distinct from 'true' then raise exception 'Group unavailable' using errcode='42501';end if;
  elsif not present then raise exception 'Binding unavailable' using errcode='42501';end if;
  dg:=encode(sha256(convert_to(jsonb_build_array(p_action,p_site,p_page,p_block,p_site_revision,p_site_stamp,p_expected,p_group_scope,p_group_revision,p_request)::text,'UTF8')),'hex');
  if present and rec.last_request=p_request then
   if rec.last_digest<>dg then raise exception 'Request changed' using errcode='23505';end if;
  else
   if (present and rec.revision<>p_expected) or (not present and p_expected<>0) then raise exception 'Binding changed; reopen' using errcode='23505';end if;
   if not present then
    if (select count(*) from sb_v11_external_private.studio_mixed_bindings where owner_id=a)>=300 then raise exception 'Binding limit' using errcode='22023';end if;
    insert into sb_v11_external_private.studio_mixed_bindings values(a,p_site,p_page,p_block,p_site_revision,stamp,kind,gid,p_group_scope,p_group_revision,1,true,p_request,dg) returning * into rec;
   elsif p_action='bind' then
    update sb_v11_external_private.studio_mixed_bindings x set site_revision=p_site_revision,site_stamp=stamp,group_kind=kind,group_id=gid,group_scope=p_group_scope,group_revision=p_group_revision,revision=rec.revision+1,active=true,last_request=p_request,last_digest=dg where x.owner_id=a and x.site_id=p_site and x.page_id=p_page and x.block_id=p_block returning * into rec;
   else
    update sb_v11_external_private.studio_mixed_bindings x set revision=rec.revision+1,active=false,last_request=p_request,last_digest=dg where x.owner_id=a and x.site_id=p_site and x.page_id=p_page and x.block_id=p_block returning * into rec;
   end if;
   present:=true;changed:=true;
  end if;
 end if;
 result:=jsonb_build_object('ok',true,'siteId',p_site,'pageId',p_page,'blockId',p_block,'siteRevision',p_site_revision,'siteStamp',stamp,'bindingRevision',case when present then rec.revision else 0 end,'status',case when not present or not rec.active then 'not-bound' when rec.site_revision=p_site_revision and rec.site_stamp=stamp and rec.group_kind=kind and rec.group_id=gid and valid_current and rec.group_scope=candidate->>'scope' and rec.group_revision=(candidate->>'revision')::bigint then 'bound' else 'needs-review' end,'candidate',case when valid_current then jsonb_build_object('kind',kind,'groupId',gid,'scope',candidate->>'scope','revision',(candidate->>'revision')::bigint,'count',jsonb_array_length(candidate->'order')) else null end);
 if p_action<>'read' then result:=result||jsonb_build_object('changed',changed);end if;
 return result;
end$$;
revoke all on function sb_v11_external_private.studio_mixed_binding(text,uuid,uuid,uuid,bigint,text,bigint,text,bigint,uuid,boolean) from public,anon,authenticated,service_role;
grant execute on function sb_v11_external_private.studio_mixed_binding(text,uuid,uuid,uuid,bigint,text,bigint,text,bigint,uuid,boolean) to authenticated;
create function public.sb_v11_private_studio_mixed_binding(p_action text,p_site uuid,p_page uuid,p_block uuid,p_site_revision bigint,p_site_stamp text,p_expected bigint,p_group_scope text,p_group_revision bigint,p_request uuid,p_confirm boolean)
returns jsonb language sql security invoker set search_path='' as $$select sb_v11_external_private.studio_mixed_binding(p_action,p_site,p_page,p_block,p_site_revision,p_site_stamp,p_expected,p_group_scope,p_group_revision,p_request,p_confirm)$$;
revoke all on function public.sb_v11_private_studio_mixed_binding(text,uuid,uuid,uuid,bigint,text,bigint,text,bigint,uuid,boolean) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_private_studio_mixed_binding(text,uuid,uuid,uuid,bigint,text,bigint,text,bigint,uuid,boolean) to authenticated;
-- Private supplemental bindings may not silently disappear from a new frozen release.
create function sb_v11_external_private.hold_studio_mixed_capture() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if TG_TABLE_SCHEMA<>'public' or TG_TABLE_NAME<>'sb_v11_release_candidates' then raise exception 'Invalid trigger scope';end if;
 -- Existing release capture already holds owner 11. Direct service insertion must serialize too.
 if new.owner_id is null or new.site_id is null or current_setting('transaction_isolation')<>'read committed' then raise exception 'Invalid capture scope' using errcode='42501';end if;
 if TG_OP='UPDATE' and old.owner_id is distinct from new.owner_id then
  perform pg_advisory_xact_lock(hashtextextended(least(old.owner_id::text,new.owner_id::text),11));perform pg_advisory_xact_lock(hashtextextended(greatest(old.owner_id::text,new.owner_id::text),11));
 else perform pg_advisory_xact_lock(hashtextextended(new.owner_id::text,11));end if;
 if exists(select 1 from sb_v11_external_private.studio_mixed_bindings x where x.owner_id=new.owner_id and x.site_id=new.site_id and x.active) then raise exception 'Private mixed placement release capture unavailable' using errcode='42501';end if;
 if TG_OP='UPDATE' then
  if exists(select 1 from sb_v11_external_private.studio_mixed_bindings x where x.owner_id=old.owner_id and x.site_id=old.site_id and x.active) then raise exception 'Private mixed placement release capture unavailable' using errcode='42501';end if;
 end if;
 return new;
end$$;
revoke all on function sb_v11_external_private.hold_studio_mixed_capture() from public,anon,authenticated,service_role;
create trigger sb_v11_00_studio_mixed_capture_hold before insert or update of snapshot,owner_id,site_id,revision on public.sb_v11_release_candidates for each row execute function sb_v11_external_private.hold_studio_mixed_capture();
-- Local-only exact Studio-bound typed selection. The original group path remains independent.
create function sb_v11_external_private.studio_mixed_play(p_action text,p_site uuid,p_page uuid,p_block uuid,p_site_revision bigint,p_site_stamp text,p_binding_revision bigint,p_kind text,p_group uuid,p_group_scope text,p_group_revision bigint,p_index integer,p_ref jsonb,p_confirm boolean)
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
 -- exact saved block, binding CAS, and current 719/720/721 group fences.
 scoped:=sb_v11_external_private.studio_mixed_binding('queue',p_site,p_page,p_block,p_site_revision,p_site_stamp,p_binding_revision,null,null,null,true);
 if scoped is null or scoped->>'ok' is distinct from 'true' or scoped->>'siteId' is distinct from p_site::text or scoped->>'pageId' is distinct from p_page::text or scoped->>'blockId' is distinct from p_block::text or scoped->>'siteStamp' is distinct from p_site_stamp or (scoped->>'siteRevision')::bigint is distinct from p_site_revision or (scoped->>'bindingRevision')::bigint is distinct from p_binding_revision then raise exception 'Studio binding unavailable' using errcode='42501';end if;
 q:=scoped->'queue';
 if q is null or q->>'ok' is distinct from 'true' or q->>'kind' is distinct from p_kind or q->>'groupId' is distinct from p_group::text or q->>'scope' is distinct from p_group_scope or (q->>'revision')::bigint is distinct from p_group_revision then raise exception 'Studio group scope unavailable' using errcode='42501';end if;
 if p_action='queue' then return scoped;end if;
 selected:=sb_v11_external_private.mixed_group_queue(p_action,p_kind,p_group,p_group_scope,p_group_revision,p_index,p_ref,true);
 if selected is null or selected->>'ok' is distinct from 'true' or selected->>'kind' is distinct from p_kind or selected->>'groupId' is distinct from p_group::text or selected->>'scope' is distinct from p_group_scope or (selected->>'revision')::bigint is distinct from p_group_revision or (selected->>'index')::int is distinct from p_index or selected->'entry' is distinct from (q->'entries'->p_index) then raise exception 'Studio queue position unavailable' using errcode='42501';end if;
 return scoped||jsonb_build_object('queue',selected);
end$$;
revoke all on function sb_v11_external_private.studio_mixed_play(text,uuid,uuid,uuid,bigint,text,bigint,text,uuid,text,bigint,integer,jsonb,boolean) from public,anon,authenticated,service_role;
grant execute on function sb_v11_external_private.studio_mixed_play(text,uuid,uuid,uuid,bigint,text,bigint,text,uuid,text,bigint,integer,jsonb,boolean) to authenticated;
create function public.sb_v11_private_studio_mixed_play(p_action text,p_site uuid,p_page uuid,p_block uuid,p_site_revision bigint,p_site_stamp text,p_binding_revision bigint,p_kind text,p_group uuid,p_group_scope text,p_group_revision bigint,p_index integer,p_ref jsonb,p_confirm boolean)
returns jsonb language sql security invoker set search_path='' as $$select sb_v11_external_private.studio_mixed_play(p_action,p_site,p_page,p_block,p_site_revision,p_site_stamp,p_binding_revision,p_kind,p_group,p_group_scope,p_group_revision,p_index,p_ref,p_confirm)$$;
revoke all on function public.sb_v11_private_studio_mixed_play(text,uuid,uuid,uuid,bigint,text,bigint,text,uuid,text,bigint,integer,jsonb,boolean) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_private_studio_mixed_play(text,uuid,uuid,uuid,bigint,text,bigint,text,uuid,text,bigint,integer,jsonb,boolean) to authenticated;
-- SB722 private read-only current saved-site active placement index; no stale source details.
create function sb_v11_external_private.studio_mixed_summary(p_site uuid,p_site_revision bigint)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid();j jsonb:=auth.jwt();sid uuid;t timestamptz:=clock_timestamp();s record;rec sb_v11_external_private.studio_mixed_bindings%rowtype;pg jsonb;b jsonb;stamp text;present boolean;out jsonb:='[]'::jsonb;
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
 if (select count(*) from sb_v11_external_private.studio_mixed_bindings x where x.owner_id=a and x.site_id=p_site and x.active)>300 then raise exception 'Binding limit' using errcode='22023';end if;
 for rec in select x.* from sb_v11_external_private.studio_mixed_bindings x where x.owner_id=a and x.site_id=p_site and x.active order by x.page_id,x.block_id for share loop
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
revoke all on function sb_v11_external_private.studio_mixed_summary(uuid,bigint) from public,anon,authenticated,service_role;
grant execute on function sb_v11_external_private.studio_mixed_summary(uuid,bigint) to authenticated;
create function public.sb_v11_private_studio_mixed_summary(p_site uuid,p_site_revision bigint)
returns jsonb language sql security invoker set search_path='' as $$select sb_v11_external_private.studio_mixed_summary(p_site,p_site_revision)$$;
revoke all on function public.sb_v11_private_studio_mixed_summary(uuid,bigint) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_private_studio_mixed_summary(uuid,bigint) to authenticated;
-- SB722: a current V11 private site cannot be retired/deleted while a supplemental mixed placement remains active.
-- Existing empty-draft retirement contract stays byte-identical. No new foreign key, deletion, or role change.
do $$begin
 if md5(pg_get_functiondef('public.sb_v11_pristine_retirement_review(uuid,bigint)'::regprocedure)) is distinct from 'e5d93e14a6deacbbb297c79ceb076573' or
 md5(pg_get_functiondef('public.sb_v11_retire_pristine_private_site(uuid,bigint,bigint,uuid,text,boolean)'::regprocedure)) is distinct from '1e9827de1dbdfe7a13e109c4f7263aa0' or
 md5(pg_get_functiondef('sb_v11_group_guard.pristine_dependencies_clear(uuid)'::regprocedure)) is distinct from 'ab16154326e75241fbd11fc107aadd96' or
 md5(pg_get_functiondef('sb_v11_group_guard.pristine_retired_root_fence()'::regprocedure)) is distinct from 'e79d9e35d6df9877da83a84807f5e775' or
 md5(pg_get_functiondef('sb_v11_group_guard.pristine_retirement_catalogue_ok()'::regprocedure)) is distinct from 'b8db3d5eb425601ce4b39a5bc44ba322' then raise exception 'Exact empty website cancellation contract changed';end if;
end$$;
create function sb_v11_external_private.hold_active_studio_mixed_retirement() returns trigger language plpgsql security definer set search_path='' as $$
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
 if exists(select 1 from sb_v11_external_private.studio_mixed_bindings b where b.owner_id=old.owner_id and b.site_id=old.id and b.active) then
  raise exception 'Detach active mixed playback placements before cancellation' using errcode='42501';
 end if;
 if tg_op='DELETE' then return old;end if;return new;
end$$;
revoke all on function sb_v11_external_private.hold_active_studio_mixed_retirement() from public,anon,authenticated,service_role;
create trigger sb_v11_hold_active_studio_mixed_retirement before update of page_type,status,slug or delete on public.sb_site_pages for each row execute function sb_v11_external_private.hold_active_studio_mixed_retirement();
commit;
