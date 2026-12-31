-- LOCAL ONLY. Lock all native groups/rows before building the exact V1 projection for V2.
-- No new API, stored candidate, or permission widening; caller must already own current mixed review locks.
begin;
do $$begin
 if md5(pg_get_functiondef('sb_v11_group_guard.build_release_manifest(uuid,jsonb)'::regprocedure)) is distinct from 'b46fc3fb1237bca3c468fac24c614f1b'
 or md5(pg_get_functiondef('sb_v11_group_guard.mixed_playlist_snapshot(uuid,uuid)'::regprocedure)) is distinct from '1a1bf32adff14ccbfff40453ceb3af23'
 or md5(pg_get_functiondef('sb_v11_group_guard.private_video_eligible(uuid,uuid)'::regprocedure)) is distinct from 'ecc64a812fccd6c0bbdf60870c5a7503'
 or md5(pg_get_functiondef('sb_v11_group_guard.lock_direct_release_sources(uuid,jsonb)'::regprocedure)) is distinct from '10eb4cd119df25a8b1fa50d77b867d0f' then raise exception 'Native capture dependencies changed';end if;
end$$;
create function sb_v11_external_private.lock_studio_native_capture(p_owner uuid,p_draft jsonb,p_initial jsonb)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare g record;d record;parent uuid;k text;native jsonb;ids uuid[];n int:=0;locked_count int;v uuid;
begin
 if p_owner is null or p_owner is distinct from auth.uid() or current_setting('transaction_isolation')<>'read committed'
 or jsonb_typeof(p_initial) is distinct from 'object' or p_initial->'version' is distinct from '1'::jsonb or jsonb_typeof(p_initial->'groups') is distinct from 'array' or jsonb_array_length(p_initial->'groups')>120 or octet_length(p_initial::text)>180000
 or p_initial is distinct from sb_v11_group_guard.build_release_manifest(p_owner,p_draft) then return null;end if;
 -- Existing order: owner 11,23,713. Parent FOR UPDATE locks fence new FK references;
 -- per-parent member locks also fence reorder/delete and unchanged FK updates.
 perform pg_advisory_xact_lock(hashtextextended(p_owner::text,11));
 perform pg_advisory_xact_lock(hashtextextended(p_owner::text,23));
 perform pg_advisory_xact_lock(hashtextextended(p_owner::text,713));
 for g in select distinct x->>'kind' kind,(x->>'groupId')::uuid id from jsonb_array_elements(p_initial->'groups') x order by 1,2 loop
  if g.kind='private-playlist' then
   select x.* into d from public.sb_v11_private_playlist_drafts x where x.id=g.id and x.owner_id=p_owner for update;
   if not found then return null;end if;
   if d.legacy_playlist_id is not null then
    perform 1 from public.sb_playlists x where x.id=d.legacy_playlist_id and x.owner_id=p_owner and x.is_public=false for update;
    if not found then return null;end if;
    perform 1 from public.sb_playlist_movies x where x.playlist_id=d.legacy_playlist_id order by x.movie_id limit 51 for share;
    get diagnostics locked_count=row_count;
    if locked_count>50 then return null;end if;
   end if;
  elsif g.kind='playlist' then
   perform 1 from public.sb_playlists x where x.id=g.id and x.owner_id=p_owner for update;
   if not found then return null;end if;
   perform 1 from public.sb_playlist_movies x where x.playlist_id=g.id order by x.movie_id limit 201 for share;
   get diagnostics locked_count=row_count;if locked_count>200 then return null;end if;
  elsif g.kind='existing-collection' then
   perform 1 from public.sb_collections x where x.id=g.id and x.created_by=p_owner for update;
   if not found then return null;end if;
   perform 1 from public.sb_collection_movies x where x.collection_id=g.id order by x.movie_id limit 201 for share;
   get diagnostics locked_count=row_count;if locked_count>200 then return null;end if;
  elsif g.kind='existing-channel' then
   perform 1 from public.sb_channels x where x.id=g.id and x.owner_id=p_owner for update;
   if not found then return null;end if;
   -- Include currently unpublished rows; otherwise status edits could add a phantom to capture.
   perform 1 from public.sb_movies x where x.channel_id=g.id order by x.id limit 201 for share;
   get diagnostics locked_count=row_count;if locked_count>200 then return null;end if;
  elsif g.kind in('channel','collection') then
   perform 1 from public.sb_v11_creator_groups x where x.id=g.id and x.owner_id=p_owner and x.kind=g.kind for update;
   if not found then return null;end if;
   perform 1 from public.sb_v11_creator_group_titles x where x.group_id=g.id and x.owner_id=p_owner order by x.movie_id limit 101 for share;
   get diagnostics locked_count=row_count;if locked_count>100 then return null;end if;
  elsif g.kind not in('video','private-video') then return null;
  end if;
 end loop;
 -- Lock all exact V1 movie rows regardless of being mixed, private or legacy.
 select coalesce(array_agg(distinct (t->>'titleId')::uuid order by (t->>'titleId')::uuid),array[]::uuid[]) into ids
 from jsonb_array_elements(p_initial->'groups') grp cross join lateral jsonb_array_elements(grp->'titles') t;
 if cardinality(ids)>400 then return null;end if;
 foreach v in array ids loop
  perform 1 from public.sb_movies x where x.id=v and x.owner_id=p_owner for share;
  if not found then return null;end if;
 end loop;
 if not sb_v11_group_guard.lock_direct_release_sources(p_owner,p_draft) then return null;end if;
 -- A separate volatile SQL statement sees any committed changes after a contended row lock.
 native:=sb_v11_group_guard.build_release_manifest(p_owner,p_draft);
 if native is distinct from p_initial then return null;end if;
 return native;
end$$;
revoke all on function sb_v11_external_private.lock_studio_native_capture(uuid,jsonb,jsonb) from public,anon,authenticated,service_role;
commit;
