-- SB746 owner-only direct saved link reverse projection and exact locator selection.
-- No changes to legacy queue, provider calls, group membership, or stored assignments.
begin;
do $$begin
 if md5(pg_get_functiondef('sb_v11_direct_private.group_assignment(text,uuid,bigint,bigint,jsonb,uuid,boolean)'::regprocedure)) is distinct from 'a4fb359abae47d85ad2e0245c7002f9b' then raise exception 'Prior direct assignment changed';end if;
 if md5(pg_get_functiondef('sb_v11_external_private.destination_fingerprint(text,uuid,uuid,timestamp with time zone,text,text,bigint,xid,tid,xid8)'::regprocedure)) is distinct from 'efc2bfaa1d6f8b0b3006da2bb5e5bf81' then raise exception 'Prior destination fingerprint changed';end if;
end$$;
create function sb_v11_direct_private.group_links(p_action text,p_kind text,p_group uuid,p_fingerprint text,p_source uuid,p_source_revision bigint,p_assignment_revision bigint,p_confirm boolean) returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid();j jsonb:=auth.jwt();sid uuid;t timestamptz:=clock_timestamp();epoch xid8;v record;f text;x record;items jsonb:='[]'::jsonb;stale int:=0;n int:=0;
begin
 if a is null or j->>'role' is distinct from 'authenticated' or j->>'is_anonymous' is distinct from 'false' or coalesce(j->>'session_id','')!~'^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$' or public.sb_is_owner() is distinct from true or current_setting('transaction_isolation')<>'read committed' then raise exception 'Denied' using errcode='42501';end if;
 sid:=(j->>'session_id')::uuid;
 perform 1 from auth.users u where u.id=a and u.deleted_at is null and not u.is_anonymous and u.email_confirmed_at is not null and lower(u.email)=lower(j->>'email') and (u.banned_until is null or u.banned_until<=t) for share;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 perform 1 from auth.sessions s where s.id=sid and s.user_id=a and (s.not_after is null or s.not_after>t) for share;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 perform 1 from public.sb_profiles p where p.id=a and p.account_status='active' and public.sb_is_owner() for share;
 if not found then raise exception 'Denied' using errcode='42501';end if;

 if p_kind is null or p_kind not in('playlist','channel','collection') or p_group is null or p_action is null or p_action not in('list','open') then raise exception 'Invalid request' using errcode='22023';end if;
 if p_action='list' and (p_fingerprint is not null or p_source is not null or p_source_revision is not null or p_assignment_revision is not null or p_confirm is distinct from false) then raise exception 'Invalid list' using errcode='22023';end if;
 if p_action='open' and (p_fingerprint is null or p_fingerprint!~'^[a-f0-9]{64}$' or p_source is null or p_source_revision is null or p_source_revision not between 1 and 9007199254740990 or p_assignment_revision is null or p_assignment_revision not between 1 and 9007199254740990 or p_confirm is distinct from true) then raise exception 'Invalid selection' using errcode='22023';end if;
 perform pg_advisory_xact_lock(hashtextextended(a::text,23));perform pg_advisory_xact_lock(hashtextextended(a::text,739));
 epoch:=pg_current_xact_id();
 if p_kind='playlist' then
  select g.id,g.standalone_name name,g.standalone_description description,g.created_at,g.revision,g.xmin,g.ctid into v from public.sb_v11_private_playlist_drafts g where g.id=p_group and g.owner_id=a and g.legacy_playlist_id is null and g.standalone_name is not null for share;
 else
  select g.id,g.name,g.description,g.created_at,null::bigint revision,g.xmin,g.ctid into v from public.sb_v11_creator_groups g where g.id=p_group and g.owner_id=a and g.kind=p_kind for share;
 end if;
 if not found then raise exception 'Unavailable' using errcode='42501';end if;
 f:=sb_v11_external_private.destination_fingerprint(p_kind,v.id,a,v.created_at,v.name,v.description,v.revision,v.xmin,v.ctid,epoch);
 if f is null or (p_action='open' and f<>p_fingerprint) then raise exception 'Unavailable' using errcode='42501';end if;
 for x in select g.source_id,g.source_revision,g.revision assign_revision,d.revision,d.active,d.provider,d.title,d.rights_confirmed_at,ref.value->>'fingerprint' fingerprint
  from sb_v11_direct_private.group_assignments g
  join sb_v11_direct_private.drafts d on d.id=g.source_id and d.owner_id=a
  cross join lateral jsonb_array_elements(g.refs) ref(value)
  where g.owner_id=a and ref.value->>'kind'=p_kind and ref.value->>'id'=p_group::text
    and (p_action='list' or g.source_id=p_source)
  order by g.source_id limit 201 for share of g,d loop
  n:=n+1;if n>200 then raise exception 'Unavailable' using errcode='42501';end if;
  if x.fingerprint is distinct from f or x.active is distinct from true or x.rights_confirmed_at is null or x.source_revision<>x.revision then stale:=stale+1;continue;end if;
  if p_action='open' then
   if x.revision<>p_source_revision or x.assign_revision<>p_assignment_revision then raise exception 'Unavailable' using errcode='42501';end if;
   return jsonb_build_object('ok',true,'sourceKind','direct','kind',p_kind,'groupId',p_group,'fingerprint',f,'sourceId',x.source_id,'sourceRevision',x.revision,'assignmentRevision',x.assign_revision,'provider',x.provider,'title',x.title);
  end if;
  items:=items||jsonb_build_array(jsonb_build_object('sourceId',x.source_id,'sourceRevision',x.revision,'assignmentRevision',x.assign_revision,'provider',x.provider,'title',x.title));
 end loop;
 if p_action='open' then raise exception 'Unavailable' using errcode='42501';end if;
 return jsonb_build_object('ok',true,'sourceKind','direct','kind',p_kind,'groupId',p_group,'fingerprint',f,'items',items,'staleCount',stale);
end $$;
revoke all on function sb_v11_direct_private.group_links(text,text,uuid,text,uuid,bigint,bigint,boolean) from public,anon,authenticated,service_role;
grant execute on function sb_v11_direct_private.group_links(text,text,uuid,text,uuid,bigint,bigint,boolean) to authenticated;
create function public.sb_v11_private_direct_group_links(p_action text,p_kind text,p_group uuid,p_fingerprint text,p_source uuid,p_source_revision bigint,p_assignment_revision bigint,p_confirm boolean) returns jsonb language sql security invoker set search_path='' as $$select sb_v11_direct_private.group_links(p_action,p_kind,p_group,p_fingerprint,p_source,p_source_revision,p_assignment_revision,p_confirm)$$;
revoke all on function public.sb_v11_private_direct_group_links(text,text,uuid,text,uuid,bigint,bigint,boolean) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_private_direct_group_links(text,text,uuid,text,uuid,bigint,bigint,boolean) to authenticated;
commit;
