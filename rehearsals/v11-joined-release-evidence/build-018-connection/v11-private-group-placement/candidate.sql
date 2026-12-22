-- Local candidate, not applied to Stream Bandit. This is a V11-only layer.
begin;
create schema sb_v11_placement_private;
revoke all on schema sb_v11_placement_private from public, anon, authenticated, service_role;
grant usage on schema sb_v11_placement_private to authenticated;

create table sb_v11_placement_private.group_video (
 owner_id uuid not null references auth.users(id) on delete cascade,
 kind text not null check(kind in ('playlists','collections','channels','my-channel')),
 group_id uuid not null,
 movie_id uuid not null references public.sb_movies(id) on delete cascade,
 ordinal bigint generated always as identity not null,
 primary key (owner_id,kind,group_id,movie_id)
);
alter table sb_v11_placement_private.group_video enable row level security;
revoke all on sb_v11_placement_private.group_video from public, anon, authenticated, service_role;

create function sb_v11_placement_private.actor(for_write boolean)
returns uuid language plpgsql security invoker set search_path='' as $$
declare uid uuid:=auth.uid();
begin
 if uid is null or coalesce(auth.jwt()->>'is_anonymous','')<>'false' then
  raise exception 'Private placement unavailable.' using errcode='42501';
 end if;
 if for_write then
  perform p.id from public.sb_profiles p where p.id=uid and p.account_status='active' for share;
 else
  perform p.id from public.sb_profiles p where p.id=uid and p.account_status='active';
 end if;
 if not found or public.sb_is_owner() is not true then
  raise exception 'Private placement unavailable.' using errcode='42501';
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

create index group_video_movie_idx on sb_v11_placement_private.group_video(movie_id);
create function sb_v11_placement_private.destinations(uid uuid)
returns table(kind text,id uuid,name text) language sql stable security invoker set search_path='' as $$
 select 'playlists',p.id,p.name from public.sb_playlists p where p.owner_id=uid and p.is_public is false
 union all select 'collections',c.id,c.name from public.sb_collections c where c.created_by=uid
 union all select 'channels',c.id,c.name from public.sb_channels c where c.owner_id=uid
 union all select 'my-channel',uid,'My Channel'::text
$$;
create function sb_v11_placement_private.options_own(selected_movie uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=sb_v11_placement_private.actor(false);
begin
 if selected_movie is not null and not exists (
  select 1 from public.sb_movies m where m.id=selected_movie and sb_v11_placement_private.eligible(m,uid)
 ) then raise exception 'Private placement unavailable.' using errcode='42501'; end if;
 return pg_catalog.jsonb_build_object('groups',coalesce((
  select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('kind',d.kind,'id',d.id,'name',pg_catalog.left(d.name,120),
   'added',exists(select 1 from sb_v11_placement_private.group_video j where j.owner_id=uid and j.kind=d.kind and j.group_id=d.id and j.movie_id=selected_movie))
   order by d.kind,d.name,d.id)
  from (select a.*,row_number() over(partition by a.kind order by a.name,a.id) as n from sb_v11_placement_private.destinations(uid) a where a.name is not null) d where d.n<=50
 ),'[]'::jsonb));
end $$;
create function sb_v11_placement_private.set_own(selected_movie uuid, changes jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=sb_v11_placement_private.actor(false); d record;
begin
 if selected_movie is null or jsonb_typeof(changes) is distinct from 'array' then
  raise exception 'Choose a video and a destination.' using errcode='22023';
 end if;
 if jsonb_array_length(changes) not between 1 and 151 then
  raise exception 'Too many destination changes.' using errcode='22023';
 end if;
 if exists(select 1 from jsonb_array_elements(changes) a(e) where
  jsonb_typeof(e->'id') is distinct from 'string' or jsonb_typeof(e->'kind') is distinct from 'string'
  or jsonb_typeof(e->'added') is distinct from 'boolean') then
  raise exception 'Invalid destination.' using errcode='22023';
 end if;
 if exists(select 1 from jsonb_to_recordset(changes) x(kind text,id uuid) group by kind,id having count(*)>1) then
  raise exception 'Duplicate destination.' using errcode='22023';
 end if;
 -- Serialize writes for this owner to avoid racing membership caps.
 perform p.id from public.sb_profiles p where p.id=uid and p.account_status='active' for no key update;
 if not found or public.sb_is_owner() is not true then raise exception 'Private placement unavailable.' using errcode='42501'; end if;
 perform m.id from public.sb_movies m where m.id=selected_movie and sb_v11_placement_private.eligible(m,uid) for share;
 if not found then raise exception 'Private placement unavailable.' using errcode='42501'; end if;
 for d in select * from jsonb_to_recordset(changes) x(kind text,id uuid,added boolean) order by kind,id loop
  case d.kind
   when 'playlists' then perform p.id from public.sb_playlists p where p.id=d.id and p.owner_id=uid and p.is_public is false for share;
   when 'collections' then perform c.id from public.sb_collections c where c.id=d.id and c.created_by=uid for share;
   when 'channels' then perform c.id from public.sb_channels c where c.id=d.id and c.owner_id=uid for share;
   when 'my-channel' then perform 1 where d.id=uid;
   else raise exception 'Private placement unavailable.' using errcode='42501';
  end case;
  if not found then raise exception 'Private placement unavailable.' using errcode='42501'; end if;
  if d.added then
   if not exists(select 1 from sb_v11_placement_private.group_video j where (j.owner_id,j.kind,j.group_id,j.movie_id)=(uid,d.kind,d.id,selected_movie)) then
    if (select count(*) from sb_v11_placement_private.group_video j where (j.owner_id,j.kind,j.group_id)=(uid,d.kind,d.id))>=100 then
     raise exception 'Destination is full.' using errcode='22023';
    end if;
    insert into sb_v11_placement_private.group_video(owner_id,kind,group_id,movie_id) values(uid,d.kind,d.id,selected_movie) on conflict do nothing;
   end if;
  else
   delete from sb_v11_placement_private.group_video j where (j.owner_id,j.kind,j.group_id,j.movie_id)=(uid,d.kind,d.id,selected_movie);
  end if;
 end loop;
 return pg_catalog.jsonb_build_object('movieId',selected_movie,'applied',jsonb_array_length(changes));
end $$;
create function sb_v11_placement_private.read_own(group_kind text, selected_group uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=sb_v11_placement_private.actor(false);
begin
 return pg_catalog.jsonb_build_object('items',coalesce((
  select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('id',m.id,'title',pg_catalog.left(m.title,120)) order by j.ordinal,m.id)
   from sb_v11_placement_private.group_video j
   join sb_v11_placement_private.destinations(uid) d on d.id=j.group_id and d.kind=j.kind
   join public.sb_movies m on m.id=j.movie_id and sb_v11_placement_private.eligible(m,uid)
   where j.owner_id=uid and j.kind=group_kind and j.group_id=coalesce(selected_group,case when group_kind='my-channel' then uid end)
 ),'[]'::jsonb));
end $$;
revoke execute on all functions in schema sb_v11_placement_private from public, anon, authenticated, service_role;
grant execute on function sb_v11_placement_private.options_own(uuid), sb_v11_placement_private.set_own(uuid,jsonb), sb_v11_placement_private.read_own(text,uuid) to authenticated;
create function public.sb_v11_private_group_options(movie_id uuid)
returns jsonb language sql security invoker set search_path='' as $$
 select sb_v11_placement_private.options_own(movie_id);
$$;
create function public.sb_v11_private_group_set(movie_id uuid,changes jsonb)
returns jsonb language sql security invoker set search_path='' as $$
 select sb_v11_placement_private.set_own(movie_id,changes);
$$;
create function public.sb_v11_private_group_items(group_kind text,group_id uuid)
returns jsonb language sql security invoker set search_path='' as $$
 select sb_v11_placement_private.read_own(group_kind,group_id);
$$;
revoke execute on function public.sb_v11_private_group_options(uuid), public.sb_v11_private_group_set(uuid,jsonb), public.sb_v11_private_group_items(text,uuid) from public, anon, authenticated, service_role;
grant execute on function public.sb_v11_private_group_options(uuid), public.sb_v11_private_group_set(uuid,jsonb), public.sb_v11_private_group_items(text,uuid) to authenticated;
commit;
