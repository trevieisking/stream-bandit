-- Local candidate, not applied to Stream Bandit. This is a V11-only layer.
begin;
create schema sb_v11_placement_private;
revoke all on schema sb_v11_placement_private from public, anon, authenticated, service_role;
grant usage on schema sb_v11_placement_private to authenticated;

create table sb_v11_placement_private.playlist_video (
 owner_id uuid not null references auth.users(id) on delete cascade,
 playlist_id uuid not null references public.sb_playlists(id) on delete cascade,
 movie_id uuid not null references public.sb_movies(id) on delete cascade,
 ordinal bigint generated always as identity not null,
 primary key (owner_id,playlist_id,movie_id)
);
alter table sb_v11_placement_private.playlist_video enable row level security;
revoke all on sb_v11_placement_private.playlist_video from public, anon, authenticated, service_role;

create function sb_v11_placement_private.actor(for_write boolean)
returns uuid language plpgsql security invoker set search_path='' as $$
declare uid uuid:=auth.uid();
begin
 if uid is null or coalesce(auth.jwt()->>'is_anonymous','')<>'false' then
  raise exception 'Private playlist unavailable.' using errcode='42501';
 end if;
 if for_write then
  perform p.id from public.sb_profiles p where p.id=uid and p.account_status='active' for share;
 else
  perform p.id from public.sb_profiles p where p.id=uid and p.account_status='active';
 end if;
 if not found or public.sb_is_owner() is not true then
  raise exception 'Private playlist unavailable.' using errcode='42501';
 end if;
 return uid;
end $$;
create function sb_v11_placement_private.eligible(m public.sb_movies, uid uuid)
returns boolean language sql immutable security invoker set search_path='' as $$
 select m.owner_id=uid and m.status='draft' and m.source_type='mux'
  and m.tags @> array['__sb_v11_owner_upload_v1']::text[]
  and not m.tags @> array['__sb_v11_private_removed_v1']::text[]
  and m.video_url=m.mux_playback_url
  and coalesce(m.mux_playback_url,'') ~ '^https://stream[.]mux[.]com/[A-Za-z0-9_-]{5,128}[.]m3u8$';
$$;

create function sb_v11_placement_private.options_own(selected_movie uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=sb_v11_placement_private.actor(false);
begin
 -- NULL is the pre-upload form: choose an eligible destination without creating anything.
 if selected_movie is not null and not exists (
  select 1 from public.sb_movies m where m.id=selected_movie and sb_v11_placement_private.eligible(m,uid)
 ) then raise exception 'Private playlist unavailable.' using errcode='42501'; end if;
 return pg_catalog.jsonb_build_object('playlists',coalesce((
  select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('id',p.id,'name',pg_catalog.left(p.name,120),'added',p.added) order by p.name,p.id)
  from (select p.id,p.name,exists (
    select 1 from sb_v11_placement_private.playlist_video j where j.owner_id=uid and j.playlist_id=p.id and j.movie_id=selected_movie
   ) added from public.sb_playlists p where p.owner_id=uid and p.is_public is false
       order by p.name,p.id limit 100) p
 ),'[]'::jsonb));
end $$;
create function sb_v11_placement_private.set_own(selected_movie uuid, selected_playlist uuid, add_to_playlist boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=sb_v11_placement_private.actor(true);
begin
 if selected_movie is null or selected_playlist is null or add_to_playlist is null then
  raise exception 'Choose a video and private playlist.' using errcode='22023';
 end if;
 -- Lock the exact destination and movie until commit, instead of relying on a picker or title.
 perform p.id from public.sb_playlists p
  where p.id=selected_playlist and p.owner_id=uid and p.is_public is false for update;
 if not found then raise exception 'Private playlist unavailable.' using errcode='42501'; end if;
 perform m.id from public.sb_movies m
  where m.id=selected_movie and sb_v11_placement_private.eligible(m,uid) for share;
 if not found then raise exception 'Private playlist unavailable.' using errcode='42501'; end if;
 if add_to_playlist then
  if not exists(select 1 from sb_v11_placement_private.playlist_video j where j.owner_id=uid and j.playlist_id=selected_playlist and j.movie_id=selected_movie) then
   if (select count(*) from sb_v11_placement_private.playlist_video j where j.owner_id=uid and j.playlist_id=selected_playlist)>=100 then
    raise exception 'Private playlist is full.' using errcode='22023';
   end if;
   insert into sb_v11_placement_private.playlist_video(owner_id,playlist_id,movie_id)
   values(uid,selected_playlist,selected_movie) on conflict do nothing;
  end if;
 else delete from sb_v11_placement_private.playlist_video j
  where j.owner_id=uid and j.playlist_id=selected_playlist and j.movie_id=selected_movie;
 end if;
 return pg_catalog.jsonb_build_object('playlistId',selected_playlist,'movieId',selected_movie,'added',add_to_playlist);
end $$;
create function sb_v11_placement_private.read_own(selected_playlist uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=sb_v11_placement_private.actor(false);
begin
 -- Check visibility in the same statement that filters the items. Invalid,
 -- foreign and newly public lists return the same empty response.
 return pg_catalog.jsonb_build_object('items',coalesce((
  select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('id',m.id,'title',pg_catalog.left(m.title,120)) order by j.ordinal,m.id)
   from sb_v11_placement_private.playlist_video j
   join public.sb_playlists p on p.id=j.playlist_id and p.owner_id=uid and p.is_public is false
   join public.sb_movies m on m.id=j.movie_id and sb_v11_placement_private.eligible(m,uid)
   where j.owner_id=uid and j.playlist_id=selected_playlist
 ),'[]'::jsonb));
end $$;
revoke execute on all functions in schema sb_v11_placement_private from public, anon, authenticated, service_role;
grant execute on function sb_v11_placement_private.options_own(uuid), sb_v11_placement_private.set_own(uuid,uuid,boolean), sb_v11_placement_private.read_own(uuid) to authenticated;

create function public.sb_v11_private_playlist_options(movie_id uuid)
returns jsonb language sql security invoker set search_path='' as $$
 select sb_v11_placement_private.options_own(movie_id);
$$;
create function public.sb_v11_private_playlist_set(movie_id uuid,playlist_id uuid,added boolean)
returns jsonb language sql security invoker set search_path='' as $$
 select sb_v11_placement_private.set_own(movie_id,playlist_id,added);
$$;
create function public.sb_v11_private_playlist_items(playlist_id uuid)
returns jsonb language sql security invoker set search_path='' as $$
 select sb_v11_placement_private.read_own(playlist_id);
$$;
revoke execute on function public.sb_v11_private_playlist_options(uuid), public.sb_v11_private_playlist_set(uuid,uuid,boolean), public.sb_v11_private_playlist_items(uuid) from public, anon, authenticated, service_role;
grant execute on function public.sb_v11_private_playlist_options(uuid), public.sb_v11_private_playlist_set(uuid,uuid,boolean), public.sb_v11_private_playlist_items(uuid) to authenticated;
commit;
