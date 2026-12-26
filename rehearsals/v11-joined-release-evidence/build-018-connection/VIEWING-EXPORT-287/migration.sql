-- Owner-only copy of saved viewing records (not full personal-data export).
-- Explicitly omit titles/years for other owners and all source URLs/IDs.
begin;
create function public.sb_v11_own_viewing_export()
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare a uuid:=auth.uid(); total bigint; records jsonb;
begin
 if a is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.sb_is_owner() is distinct from true or not exists(select 1 from public.sb_profiles p where p.id=a and p.account_status='active') then return null;end if;
 select (select count(*) from public.sb_likes where user_id=a)+(select count(*) from public.sb_favourites where user_id=a)+(select count(*) from public.sb_watchlist where user_id=a)+(select count(*) from public.sb_watch_progress where user_id=a) into total;
 if total>2000 then return jsonb_build_object('count',total,'tooLarge',true,'records','[]'::jsonb);end if;
 with own as (
  select 'like'::text kind,movie_id,created_at recorded,null::numeric progress,null::boolean finished from public.sb_likes where user_id=a
  union all select 'favourite',movie_id,created_at,null::numeric,null::boolean from public.sb_favourites where user_id=a
  union all select 'watchlist',movie_id,created_at,null::numeric,null::boolean from public.sb_watchlist where user_id=a
  union all select 'progress',movie_id,last_watched_at,progress_seconds,finished from public.sb_watch_progress where user_id=a
 )
 select coalesce(jsonb_agg(jsonb_build_object(
   'kind',o.kind,
   'title',case when m.owner_id=a and char_length(m.title) between 1 and 240 then m.title else null end,
   'year',case when m.owner_id=a and char_length(m.title) between 1 and 240 and char_length(m.year)<=24 then m.year else null end,
   'recordedAt',to_char(o.recorded at time zone 'UTC','YYYY-MM-DD"T"HH24:MI:SS.US"Z"'),
   'progressSeconds',case when o.kind='progress' and o.progress::text ~ '^[0-9]{1,24}(\.[0-9]{1,24})?$' then o.progress::text else null end,
   'finished',o.finished
  ) order by o.kind,o.recorded,o.movie_id),'[]'::jsonb) into records
 from own o left join public.sb_movies m on m.id=o.movie_id and m.owner_id=a;
 if jsonb_array_length(records)<>total then return null;end if;
 return jsonb_build_object('count',total,'tooLarge',false,'records',records);
end $$;
revoke all on function public.sb_v11_own_viewing_export() from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_own_viewing_export() to authenticated;
commit;
