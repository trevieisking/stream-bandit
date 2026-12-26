-- Private standalone playlist description; never copied into an existing frozen release.
begin;
alter table public.sb_v11_private_playlist_drafts add column standalone_description text not null default '';
alter table public.sb_v11_private_playlist_drafts add constraint sb_v11_standalone_description_bounds check (char_length(standalone_description)<=800 and standalone_description=btrim(standalone_description) and standalone_description !~ '[[:cntrl:]]' and (legacy_playlist_id is null or standalone_description=''));
create function public.sb_v11_standalone_playlist_description(p_action text,p_draft uuid,p_revision bigint,p_name text,p_order uuid[],p_expected_description text,p_description text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid(); d record;
begin
 if a is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.sb_is_owner() is not true or not exists(select 1 from public.sb_profiles p where p.id=a and p.account_status='active') then raise exception 'Denied' using errcode='42501';end if;
 if p_action is null or p_action not in ('read','save') or p_draft is null or p_revision is null or p_revision not between 1 and 9007199254740989
 or p_name is null or char_length(p_name) not between 1 and 200 or p_name<>btrim(p_name) or p_name~'[[:cntrl:]]'
 or p_order is null or coalesce(array_ndims(p_order),1)<>1 or cardinality(p_order)>50 or array_position(p_order,null) is not null or cardinality(p_order)<>(select count(distinct x) from unnest(p_order) x)
 or (p_action='read' and (p_expected_description is not null or p_description is not null))
 or (p_action='save' and (p_expected_description is null or p_description is null or char_length(p_expected_description)>800 or char_length(p_description)>800 or p_expected_description<>btrim(p_expected_description) or p_description<>btrim(p_description) or p_expected_description~'[[:cntrl:]]' or p_description~'[[:cntrl:]]' or p_description=p_expected_description))
 then raise exception 'Invalid description' using errcode='22023';end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(a::text,23));
 select x.* into d from public.sb_v11_private_playlist_drafts x where x.id=p_draft and x.owner_id=a and x.legacy_playlist_id is null for update;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 if d.revision<>p_revision or d.standalone_name<>p_name or d.ordered_ids<>p_order then raise exception 'Draft changed' using errcode='23505';end if;
 if sb_v11_group_guard.mixed_playlist_snapshot(a,p_draft) is null then raise exception 'Ineligible playlist' using errcode='42501';end if;
 if p_action='save' then
   if d.standalone_description<>p_expected_description then raise exception 'Draft changed' using errcode='23505';end if;
   update public.sb_v11_private_playlist_drafts set standalone_description=p_description,revision=revision+1 where id=p_draft and owner_id=a and legacy_playlist_id is null and revision=p_revision returning * into d;
   if not found or sb_v11_group_guard.mixed_playlist_snapshot(a,p_draft) is null then raise exception 'Draft changed' using errcode='23505';end if;
 end if;
 return jsonb_build_object('ok',true,'draftId',d.id,'revision',d.revision,'name',d.standalone_name,'ordered',to_jsonb(d.ordered_ids),'description',d.standalone_description);
end $$;
revoke all on function public.sb_v11_standalone_playlist_description(text,uuid,bigint,text,uuid[],text,text) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_standalone_playlist_description(text,uuid,bigint,text,uuid[],text,text) to authenticated;
commit;
