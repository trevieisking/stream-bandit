-- SB717 typed owner-private assignments. No legacy movie/order/placement or provider changes.
begin;
create table sb_v11_external_private.group_assignments(
 owner_id uuid not null,source_id uuid not null primary key,source_revision bigint not null check(source_revision between 1 and 9007199254740990),
 revision bigint not null check(revision between 1 and 9007199254740990),
 refs jsonb not null check(jsonb_typeof(refs)='array' and jsonb_array_length(refs)<=30),
 last_request uuid not null,last_digest text not null check(last_digest~'^[a-f0-9]{64}$'),unique(owner_id,last_request)
);
alter table sb_v11_external_private.group_assignments enable row level security;
revoke all on sb_v11_external_private.group_assignments from public,anon,authenticated,service_role;
-- Reconstruct the observed tuple's full transaction generation from a fresh full XID.
-- ctid is intentionally conservative: a rewrite makes the reference unavailable, never rebinds it.
-- A repeated raw INSERT with an explicitly reused id/created_at has a new generation.
create function sb_v11_external_private.destination_fingerprint(v_kind text,v_id uuid,v_owner uuid,v_created timestamptz,v_name text,v_desc text,v_rev bigint,v_xmin xid,v_ctid tid,v_epoch xid8) returns text language sql immutable set search_path='' as $$
 select case when v_xmin::text::numeric<3 then null else encode(sha256(convert_to(jsonb_build_array(v_kind,v_id,v_owner,extract(epoch from v_created),v_name,v_desc,v_rev,
 v_epoch::text::numeric-mod(mod(v_epoch::text::numeric,4294967296)-v_xmin::text::numeric+4294967296,4294967296),v_ctid::text)::text,'UTF8')),'hex') end
$$;
revoke all on function sb_v11_external_private.destination_fingerprint(text,uuid,uuid,timestamptz,text,text,bigint,xid,tid,xid8) from public,anon,authenticated,service_role;
create function sb_v11_external_private.group_assignment(p_action text,p_source uuid,p_source_revision bigint,p_expected bigint,p_refs jsonb,p_request uuid,p_confirm boolean) returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid();j jsonb:=auth.jwt();sid uuid;t timestamptz:=clock_timestamp();src sb_v11_external_private.drafts%rowtype;rec sb_v11_external_private.group_assignments%rowtype;epoch xid8;choices jsonb:='[]'::jsonb;v record;f text;ref jsonb;digest text;n int:=0;assigned boolean:=false;seen text[]:='{}';k text;canonical jsonb;
begin
 if a is null or j->>'role' is distinct from 'authenticated' or j->>'is_anonymous' is distinct from 'false' or coalesce(j->>'session_id','')!~'^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$' or public.sb_is_owner() is distinct from true or current_setting('transaction_isolation')<>'read committed' then raise exception 'Denied' using errcode='42501';end if;
 sid:=(j->>'session_id')::uuid;
 perform 1 from auth.users u where u.id=a and u.deleted_at is null and not u.is_anonymous and u.email_confirmed_at is not null and lower(u.email)=lower(j->>'email') and (u.banned_until is null or u.banned_until<=t) for share;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 perform 1 from auth.sessions s where s.id=sid and s.user_id=a and (s.not_after is null or s.not_after>t) for share;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 perform 1 from public.sb_profiles p where p.id=a and p.account_status='active' and public.sb_is_owner() for share;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 if p_source is null or p_action is null or p_action not in('read','save') then raise exception 'Invalid request' using errcode='22023';end if;
 if p_action='read' then
  if p_source_revision is not null or p_expected is not null or p_refs is not null or p_request is not null or p_confirm is distinct from false then raise exception 'Invalid read' using errcode='22023';end if;
 else
  if p_source_revision is null or p_source_revision not between 1 and 9007199254740990 or p_expected is null or p_expected not between 0 and 9007199254740989 or p_request is null or p_confirm is distinct from true or p_refs is null or jsonb_typeof(p_refs)<>'array' then raise exception 'Invalid save' using errcode='22023';end if;
  if jsonb_array_length(p_refs)>30 then raise exception 'Too many references' using errcode='22023';end if;
  for ref in select value from jsonb_array_elements(p_refs) loop
   if jsonb_typeof(ref)<>'object' or (select count(*) from jsonb_object_keys(ref))<>3 or not (ref ?& array['kind','id','fingerprint']) or jsonb_typeof(ref->'kind')<>'string' or jsonb_typeof(ref->'id')<>'string' or jsonb_typeof(ref->'fingerprint')<>'string' or ref->>'kind' not in('playlist','channel','collection') or ref->>'id'!~'^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$' or ref->>'fingerprint'!~'^[a-f0-9]{64}$' then raise exception 'Invalid reference' using errcode='22023';end if;
   k:=(ref->>'kind')||':'||(ref->>'id');if k=any(seen) then raise exception 'Duplicate reference' using errcode='22023';end if;seen:=array_append(seen,k);
  end loop;
 end if;
 -- Existing group mutations use seed 23, external draft mutations use 713. Never invert.
 perform pg_advisory_xact_lock(hashtextextended(a::text,23));perform pg_advisory_xact_lock(hashtextextended(a::text,713));
 select * into src from sb_v11_external_private.drafts d where d.owner_id=a and d.id=p_source and d.active for share;
 if not found then raise exception 'Unavailable' using errcode='42501';end if;
 epoch:=pg_current_xact_id();
 for v in select g.id,g.kind,g.name,g.description,g.created_at,g.xmin,g.ctid from public.sb_v11_creator_groups g where g.owner_id=a and g.kind in('channel','collection') order by g.kind,g.id limit 301 for share loop
  n:=n+1;if n>300 then raise exception 'Too many destinations' using errcode='22023';end if;
  f:=sb_v11_external_private.destination_fingerprint(v.kind,v.id,a,v.created_at,v.name,v.description,null,v.xmin,v.ctid,epoch);
  if f is not null then choices:=choices||jsonb_build_array(jsonb_build_object('kind',v.kind,'id',v.id,'name',v.name,'fingerprint',f));end if;
 end loop;
 for v in select g.id,g.standalone_name,g.standalone_description,g.created_at,g.revision,g.xmin,g.ctid from public.sb_v11_private_playlist_drafts g where g.owner_id=a and g.legacy_playlist_id is null and g.standalone_name is not null order by g.id limit 301 for share loop
  n:=n+1;if n>300 then raise exception 'Too many destinations' using errcode='22023';end if;
  f:=sb_v11_external_private.destination_fingerprint('playlist',v.id,a,v.created_at,v.standalone_name,v.standalone_description,v.revision,v.xmin,v.ctid,epoch);
  if f is not null then choices:=choices||jsonb_build_array(jsonb_build_object('kind','playlist','id',v.id,'name',v.standalone_name,'fingerprint',f));end if;
 end loop;
 select * into rec from sb_v11_external_private.group_assignments g where g.owner_id=a and g.source_id=p_source for update;assigned:=found;
 if p_action='read' then
  return jsonb_build_object('ok',true,'sourceId',src.id,'sourceRevision',src.revision,'assignmentRevision',case when assigned then rec.revision else 0 end,'assignedSourceRevision',case when assigned then rec.source_revision else null end,'refs',case when assigned then rec.refs else '[]'::jsonb end,'choices',choices);
 end if;
 if src.revision<>p_source_revision then raise exception 'Source changed; reopen' using errcode='23505';end if;
 -- Canonical order and exact selected choice; this never imports a media id or automatically rebinds a changed destination.
 select coalesce(jsonb_agg(value order by value->>'kind',value->>'id'),'[]'::jsonb) into canonical from jsonb_array_elements(p_refs);
 for ref in select value from jsonb_array_elements(canonical) loop
  if not exists(select 1 from jsonb_array_elements(choices) c where c->>'kind'=ref->>'kind' and c->>'id'=ref->>'id' and c->>'fingerprint'=ref->>'fingerprint') then raise exception 'Destination changed or unavailable' using errcode='23505';end if;
 end loop;
 digest:=encode(sha256(convert_to(jsonb_build_array(p_source,p_source_revision,p_expected,canonical,p_request)::text,'UTF8')),'hex');
 if assigned and rec.last_request=p_request then
  if rec.last_digest<>digest then raise exception 'Request changed' using errcode='23505';end if;
  return jsonb_build_object('ok',true,'sourceId',src.id,'sourceRevision',src.revision,'assignmentRevision',rec.revision,'assignedSourceRevision',rec.source_revision,'refs',rec.refs,'changed',false);
 end if;
 if (assigned and rec.revision<>p_expected) or (not assigned and p_expected<>0) then raise exception 'Assignment changed; reopen' using errcode='23505';end if;
 if assigned then
  update sb_v11_external_private.group_assignments g set source_revision=p_source_revision,revision=g.revision+1,refs=canonical,last_request=p_request,last_digest=digest where g.owner_id=a and g.source_id=p_source returning * into rec;
 else
  insert into sb_v11_external_private.group_assignments(owner_id,source_id,source_revision,revision,refs,last_request,last_digest) values(a,p_source,p_source_revision,1,canonical,p_request,digest) returning * into rec;
 end if;
 return jsonb_build_object('ok',true,'sourceId',src.id,'sourceRevision',src.revision,'assignmentRevision',rec.revision,'assignedSourceRevision',rec.source_revision,'refs',rec.refs,'changed',true);
end $$;
revoke all on function sb_v11_external_private.group_assignment(text,uuid,bigint,bigint,jsonb,uuid,boolean) from public,anon,authenticated,service_role;
grant execute on function sb_v11_external_private.group_assignment(text,uuid,bigint,bigint,jsonb,uuid,boolean) to authenticated;
create function public.sb_v11_private_external_group_assignment(p_action text,p_source uuid,p_source_revision bigint,p_expected bigint,p_refs jsonb,p_request uuid,p_confirm boolean) returns jsonb language sql set search_path='' as $$select sb_v11_external_private.group_assignment(p_action,p_source,p_source_revision,p_expected,p_refs,p_request,p_confirm)$$;
revoke all on function public.sb_v11_private_external_group_assignment(text,uuid,bigint,bigint,jsonb,uuid,boolean) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_private_external_group_assignment(text,uuid,bigint,bigint,jsonb,uuid,boolean) to authenticated;
commit;
