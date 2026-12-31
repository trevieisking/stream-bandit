-- Read-only recorded dependencies of one exact owner-private upload. No
-- removal, publishing, media fetch, source URL, asset ID, or other-user counts.
begin;
create function public.sb_v11_own_private_upload_impact(p_movie uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare a uuid:=auth.uid();channel uuid;direct_count bigint;group_count bigint;copies bigint;
begin
 if a is null or p_movie is null or (auth.jwt()->>'is_anonymous') is distinct from 'false'
 or public.sb_is_owner() is distinct from true
 or not exists(select 1 from public.sb_profiles p where p.id=a and p.account_status='active') then return null;end if;
 select m.channel_id into channel from public.sb_movies m where m.id=p_movie and m.owner_id=a and m.status='draft'
 and m.source_type='mux' and '__sb_v11_owner_upload_v1'=any(m.tags)
 and not ('__sb_v11_private_removed_v1'=any(m.tags));
 if not found then return null;end if;
 -- An unexpected current document shape cannot be reported as zero.
 if exists(select 1 from public.sb_site_pages s where s.owner_id=a and s.page_type='v11_account_draft' and s.status='draft'
 and s.slug='v11-account-draft-'||a::text and
 (jsonb_typeof(s.settings_json) is distinct from 'object' or jsonb_typeof(s.settings_json->'pages') is distinct from 'array'
 or case when jsonb_typeof(s.settings_json->'pages')='array' then jsonb_array_length(s.settings_json->'pages')>12 or exists(
 select from jsonb_array_elements(s.settings_json->'pages') p where jsonb_typeof(p) is distinct from 'object'
 or case when p?'blocks' then jsonb_typeof(p->'blocks') is distinct from 'array' or case when jsonb_typeof(p->'blocks')='array' then jsonb_array_length(p->'blocks')>30 or exists(select from jsonb_array_elements(p->'blocks') b where jsonb_typeof(b) is distinct from 'object' or (b->>'type' in ('draft-video','draft-playlist','draft-channel','draft-collection') and coalesce(b->>'sourceId','') !~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$')) else false end else false end) else false end)) then return null;end if;
 with blocks as (
  select b from public.sb_site_pages s cross join lateral jsonb_path_query(s.settings_json,'$.pages[*].blocks[*]') b
  where s.owner_id=a and s.page_type='v11_account_draft' and s.status='draft' and s.slug='v11-account-draft-'||a::text
 )
 select count(*) filter(where b->>'type'='draft-video' and b->>'sourceId'=p_movie::text),
 count(*) filter(where (b->>'type'='draft-playlist' and exists(select from public.sb_v11_private_playlist_drafts p
 where p.owner_id=a and p.id::text=b->>'sourceId' and p_movie=any(p.ordered_ids))) or
 (b->>'type' in ('draft-channel','draft-collection') and exists(select from public.sb_v11_creator_groups g
 join public.sb_v11_creator_group_titles l on l.group_id=g.id and l.owner_id=g.owner_id
 where g.owner_id=a and g.id::text=b->>'sourceId' and g.kind=substring(b->>'type' from 7) and l.movie_id=p_movie)))
 into direct_count,group_count from blocks;
 -- Count distinct owned immutable candidates, including the exact frozen
 -- title identities inside groups, not a substring of a label or a title.
 if exists(select from public.sb_v11_release_candidates c where c.owner_id=a and c.group_manifest is not null
 and (jsonb_typeof(c.group_manifest) is distinct from 'object' or jsonb_typeof(c.group_manifest->'groups') is distinct from 'array'
 or case when jsonb_typeof(c.group_manifest->'groups')='array' then exists(select from jsonb_array_elements(c.group_manifest->'groups') g
 where jsonb_typeof(g) is distinct from 'object' or jsonb_typeof(g->'titles') is distinct from 'array' or case when jsonb_typeof(g->'titles')='array' then exists(select from jsonb_array_elements(g->'titles') t where jsonb_typeof(t) is distinct from 'object' or coalesce(t->>'titleId','') !~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$') else false end) else false end)) then return null;end if;
 select count(*) into copies from public.sb_v11_release_candidates c where c.owner_id=a and
 (coalesce(jsonb_path_exists(c.snapshot,'$.pages[*].blocks[*] ? (@.type == "draft-video" && @.sourceId == $movie)',jsonb_build_object('movie',p_movie::text)),false)
 or coalesce(jsonb_path_exists(c.group_manifest,'$.groups[*].titles[*] ? (@.titleId == $movie)',jsonb_build_object('movie',p_movie::text)),false));
 return jsonb_build_object('movieId',p_movie,
 'privatePlaylists',(select count(*) from public.sb_v11_private_playlist_drafts p where p.owner_id=a and p_movie=any(p.ordered_ids)),
 'privateChannels',(select count(distinct g.id) from public.sb_v11_creator_groups g join public.sb_v11_creator_group_titles l on l.group_id=g.id and l.owner_id=g.owner_id where g.owner_id=a and g.kind='channel' and l.movie_id=p_movie),
 'privateCollections',(select count(distinct g.id) from public.sb_v11_creator_groups g join public.sb_v11_creator_group_titles l on l.group_id=g.id and l.owner_id=g.owner_id where g.owner_id=a and g.kind='collection' and l.movie_id=p_movie),
 'customGenres',(select count(distinct g.id) from public.sb_v11_creator_genres g join public.sb_v11_genre_title_links l on l.genre_id=g.id and l.owner_id=g.owner_id where g.owner_id=a and l.movie_id=p_movie),
 'legacyPlaylists',(select count(distinct p.id) from public.sb_playlists p join public.sb_playlist_movies l on l.playlist_id=p.id where p.owner_id=a and l.movie_id=p_movie),
 'legacyCollections',(select count(distinct c.id) from public.sb_collections c join public.sb_collection_movies l on l.collection_id=c.id where c.created_by=a and l.movie_id=p_movie),
 'legacyChannels',(select count(*) from public.sb_channels c where c.owner_id=a and c.id=channel),
 'directWebsitePlacements',direct_count,'groupWebsitePlacements',group_count,'savedReleaseCopies',copies,
 'ownLikes',(select count(*) from public.sb_likes where user_id=a and movie_id=p_movie),
 'ownFavourites',(select count(*) from public.sb_favourites where user_id=a and movie_id=p_movie),
 'ownWatchlist',(select count(*) from public.sb_watchlist where user_id=a and movie_id=p_movie),
 'ownWatchProgress',(select count(*) from public.sb_watch_progress where user_id=a and movie_id=p_movie));
end $$;
revoke all on function public.sb_v11_own_private_upload_impact(uuid) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_own_private_upload_impact(uuid) to authenticated;
commit;
