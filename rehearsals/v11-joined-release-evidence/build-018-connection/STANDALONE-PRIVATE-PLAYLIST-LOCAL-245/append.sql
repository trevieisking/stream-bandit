-- Local mixed playlist candidate only. No legacy link writes and no automatic creation.
create function public.sb_v11_private_upload_playlist_append(p_action text,p_movie uuid,p_draft uuid,p_expected_revision bigint,p_expected_name text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid(); d record; s jsonb; rows jsonb:='[]'::jsonb; label text; n integer;
 retired constant uuid[]:=array['b9ba8709-0e35-41a4-85b8-9ac9bf7517fe','78bb561d-f07a-4aef-acf7-7a786c483e52','7e69d80f-3638-428c-a3af-300d93c3d830','aa8095a4-f7e0-44db-acf2-8a574bda121f','5012fffd-215c-4b2e-8f0b-415322a130cb','18e3e997-2b5a-44b9-8dba-73d8af60c22d','9b6b9247-30db-448c-94a6-8ffea47ba21b','547e7b4c-cc1e-418a-a54a-ffe496e8c342','96f0a890-6072-4b1e-89fc-bf04f062a425','73ae8ec7-063d-4d2e-9b75-cc572085310b','2cf89c8e-764e-4f59-90a3-47e0253da3ac','752b521d-1f3b-4952-a8d0-c4040704e525','6643a40f-139c-44cd-9bee-0b3796856ce3','f60673c0-731c-458f-8d05-e2398242b3c1','2ff7578c-68e9-4cf3-8b9d-29f8560053c2','2a51a07b-c48a-4994-82ad-f35b23722722']::uuid[];
begin
 if a is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.sb_is_owner() is not true or not exists(select 1 from public.sb_profiles p where p.id=a and p.account_status='active') then raise exception 'Denied' using errcode='42501'; end if;
 if p_movie is null or p_action is null or p_action not in ('read','append') then raise exception 'Invalid request' using errcode='22023';end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(a::text,23));
 perform 1 from public.sb_movies m where m.id=p_movie and not(m.id=any(retired)) and m.owner_id=a and m.status='draft' and m.source_type='mux' and '__sb_v11_owner_upload_v1'=any(m.tags) and not ('__sb_v11_private_removed_v1'=any(m.tags)) and m.video_url=m.mux_playback_url and m.video_url~'^https://stream[.]mux[.]com/[A-Za-z0-9_-]{5,128}[.]m3u8$' for share;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 if p_action='read' then
  if p_draft is not null or p_expected_revision is not null or p_expected_name is not null then raise exception 'Invalid request' using errcode='22023';end if;
 else
  if p_draft is null or p_expected_revision is null or p_expected_revision<1 or p_expected_revision>=9007199254740990 or p_expected_name is null or char_length(p_expected_name) not between 1 and 200 then raise exception 'Invalid request' using errcode='22023';end if;
  select x.* into d from public.sb_v11_private_playlist_drafts x where x.owner_id=a and x.id=p_draft;
  if not found then raise exception 'Denied' using errcode='42501';end if;
  if d.legacy_playlist_id is null then
   label:=d.standalone_name;
  else
   -- Preserve parent row lock order shared by legacy/mixed editors.
   select p.name into label from public.sb_playlists p where p.id=d.legacy_playlist_id and p.owner_id=a and p.is_public=false for update;
   if not found then raise exception 'Denied' using errcode='42501';end if;
  end if;
  if label is distinct from p_expected_name then raise exception 'Name changed' using errcode='23505';end if;
  select x.* into d from public.sb_v11_private_playlist_drafts x where x.owner_id=a and x.id=p_draft for update;
  if not found then raise exception 'Denied' using errcode='42501';end if;
  s:=sb_v11_group_guard.mixed_playlist_snapshot(a,d.id);
  if s is null then raise exception 'Unavailable' using errcode='42501';end if;
  if d.revision<>p_expected_revision and not (d.revision=p_expected_revision+1 and d.ordered_ids[cardinality(d.ordered_ids)]=p_movie) then raise exception 'Draft changed' using errcode='23505';end if;
  if not (p_movie=any(d.ordered_ids)) then
   if cardinality(d.ordered_ids)>=50 then raise exception 'Playlist full' using errcode='22023';end if;
   -- The original owner-scoped save rechecks exact base, revision and all eligible titles, and excludes retired IDs.
   if d.legacy_playlist_id is null then
    perform public.sb_v11_standalone_playlist_draft('save',d.id,null,p_expected_revision,array_append(d.ordered_ids,p_movie));
   else
    perform public.sb_v11_private_playlist_draft('save',d.legacy_playlist_id,d.id,p_expected_revision,d.base_ids,array_append(d.ordered_ids,p_movie));
   end if;
  end if;
 end if;
 for d in select id,revision,ordered_ids from public.sb_v11_private_playlist_drafts where owner_id=a order by created_at,id limit 51 loop
  s:=sb_v11_group_guard.mixed_playlist_snapshot(a,d.id);
  if s is not null then
   n:=jsonb_array_length(s->'titles');
   rows:=rows||jsonb_build_array(jsonb_build_object('id',d.id,'name',s->>'name','revision',d.revision,'count',n,'linked',p_movie=any(d.ordered_ids),'canAdd',n<50));
  end if;
 end loop;
 if jsonb_array_length(rows)>50 then raise exception 'Draft limit' using errcode='22023';end if;
 if p_action='append' and not exists(select 1 from jsonb_array_elements(rows) r where r->>'id'=p_draft::text and (r->>'linked')::boolean) then raise exception 'Could not verify appended title' using errcode='42501';end if;
 return jsonb_build_object('ok',true,'movieId',p_movie,'groups',rows);
end $$;
revoke all on function public.sb_v11_private_upload_playlist_append(text,uuid,uuid,bigint,text) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_private_upload_playlist_append(text,uuid,uuid,bigint,text) to authenticated;
