-- LOCAL candidate. New named private playlist from uploads without any legacy playlist.
create function public.sb_v11_standalone_playlist_draft(p_action text,p_draft uuid,p_name text,p_revision bigint,p_order uuid[])
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid(); d record; n bigint; eligible integer;
begin
 if a is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.sb_is_owner() is not true or not exists(select 1 from public.sb_profiles p where p.id=a and p.account_status='active') then raise exception 'Denied' using errcode='42501';end if;
 if p_draft is null or p_action is null or p_action not in ('create','read','save') then raise exception 'Invalid request' using errcode='22023';end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(a::text,23));
 select x.* into d from public.sb_v11_private_playlist_drafts x where x.id=p_draft and x.owner_id=a and x.legacy_playlist_id is null for update;
 if p_action='create' then
  if p_name is null or char_length(p_name) not between 1 and 200 or p_name<>btrim(p_name) or p_name~'[[:cntrl:]]' or p_revision is not null or p_order is not null then raise exception 'Invalid name' using errcode='22023';end if;
  if found then
   if d.standalone_name<>p_name then raise exception 'Request changed' using errcode='23505';end if;
  else
   if (select count(*) from public.sb_v11_private_playlist_drafts where owner_id=a)>=50 then raise exception 'Private draft limit' using errcode='22023';end if;
   insert into public.sb_v11_private_playlist_drafts(id,owner_id,legacy_playlist_id,standalone_name,base_ids,ordered_ids,revision)
    values(p_draft,a,null,p_name,array[]::uuid[],array[]::uuid[],1) returning * into d;
  end if;
 elsif p_action='read' then
  if p_name is not null or p_revision is not null or p_order is not null then raise exception 'Invalid request' using errcode='22023'; end if;
  if not found then raise exception 'Denied' using errcode='42501';end if;
 else
  if not found then raise exception 'Denied' using errcode='42501';end if;
  if p_name is not null or p_revision is null or p_revision<1 or p_revision>=9007199254740990 or p_order is null or coalesce(array_ndims(p_order),1)<>1 or cardinality(p_order)>50 or array_position(p_order,null) is not null or cardinality(p_order)<>(select count(distinct x) from unnest(p_order) x) then raise exception 'Invalid order' using errcode='22023';end if;
  if d.revision<>p_revision and not(d.revision=p_revision+1 and d.ordered_ids=p_order) then raise exception 'Draft changed' using errcode='23505';end if;
  -- Same metadata eligibility check as exact placement. Validate requested titles before committing the new order.
  if p_order<>d.ordered_ids then
   update public.sb_v11_private_playlist_drafts set ordered_ids=p_order,revision=revision+1 where id=p_draft and owner_id=a returning * into d;
  end if;
  if sb_v11_group_guard.mixed_playlist_snapshot(a,p_draft) is null then raise exception 'Ineligible title' using errcode='42501';end if;
 end if;
 if sb_v11_group_guard.mixed_playlist_snapshot(a,p_draft) is null then
  return jsonb_build_object('ok',true,'legacyId',null,'draftId',d.id,'revision',d.revision,'base','[]'::jsonb,'ordered','[]'::jsonb,'state','title-unavailable');
 end if;
 return jsonb_build_object('ok',true,'legacyId',null,'draftId',d.id,'revision',d.revision,'base','[]'::jsonb,'ordered',to_jsonb(d.ordered_ids),'state','private-draft');
end $$;
revoke all on function public.sb_v11_standalone_playlist_draft(text,uuid,text,bigint,uuid[]) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_standalone_playlist_draft(text,uuid,text,bigint,uuid[]) to authenticated;
