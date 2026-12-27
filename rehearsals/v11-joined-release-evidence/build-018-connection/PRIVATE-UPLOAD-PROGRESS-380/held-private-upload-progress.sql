-- Local candidate only: not applied to shared Supabase.
-- Separate private draft progress; the legacy published-title table cannot
-- associate a position with the source version or retain a removal revision.
begin;
create table public.sb_v11_private_upload_progress(
 movie_id uuid primary key references public.sb_movies(id) on delete cascade,
 owner_id uuid not null references public.sb_profiles(id) on delete cascade,
 source_version text not null check(source_version ~ '^[0-9a-f]{64}$'),
 revision integer not null check(revision between 1 and 2147483646),
 progress_seconds numeric check(progress_seconds between 0 and 86400),
 finished boolean,
 last_watched_at timestamptz,
 check((progress_seconds is null and finished is null and last_watched_at is null) or (progress_seconds is not null and finished is not null and last_watched_at is not null))
);
alter table public.sb_v11_private_upload_progress enable row level security;
revoke all on public.sb_v11_private_upload_progress from public,anon,authenticated;
create function public.sb_v11_own_private_upload_progress(p_action text,p_movie uuid,p_source text,p_revision integer,p_seconds numeric,p_finished boolean,p_confirm boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid();m record;d record;token text;rev integer:=0;position jsonb:=null;now_at timestamptz;found_row boolean;
begin
 if a is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.sb_is_owner() is not true or not exists(select 1 from public.sb_profiles p where p.id=a and p.account_status='active') then raise exception 'Denied' using errcode='42501';end if;
 if p_movie is null or p_action is null or p_action not in ('read','save','remove') then raise exception 'Invalid' using errcode='22023';end if;
 if p_action='read' then
  if p_source is not null or p_revision is not null or p_seconds is not null or p_finished is not null or p_confirm is not null then raise exception 'Invalid' using errcode='22023';end if;
 else
  if p_source is null or p_source !~ '^[0-9a-f]{64}$' or p_revision is null or p_revision<0 or p_revision>=2147483646 then raise exception 'Invalid' using errcode='22023';end if;
  if p_action='save' and (p_seconds is null or p_seconds<0 or p_seconds>86400 or p_finished is null or p_confirm is not null) then raise exception 'Invalid' using errcode='22023';end if;
  if p_action='remove' and (p_seconds is not null or p_finished is not null or p_confirm is not true) then raise exception 'Invalid' using errcode='22023';end if;
 end if;
 -- Lock the exact saved draft source first. All source changes update the same
 -- movie row; old playback grants cannot save a position after replacement.
 select x.id,x.source_type,x.video_url,x.mux_playback_url,x.duration_seconds into m
 from public.sb_movies x where x.id=p_movie and x.owner_id=a and x.status='draft' and x.source_type='mux'
 and '__sb_v11_owner_upload_v1'=any(x.tags) and not('__sb_v11_private_removed_v1'=any(x.tags))
 and x.video_url=x.mux_playback_url and x.video_url~'^https://stream[.]mux[.]com/[A-Za-z0-9_-]{5,128}[.]m3u8$'
 and x.duration_seconds is not null and x.duration_seconds>0 and x.duration_seconds<=86400 for update;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 token:=pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(jsonb_build_array(m.source_type,m.video_url,m.mux_playback_url,m.duration_seconds)::text,'UTF8')),'hex');
 select * into d from public.sb_v11_private_upload_progress x where x.movie_id=p_movie for update;
 found_row:=found;
 if found_row then if d.owner_id<>a then raise exception 'Denied' using errcode='42501';end if;rev:=d.revision;end if;
 if found_row and d.source_version=token and d.progress_seconds is not null then position:=jsonb_build_object('seconds',d.progress_seconds,'finished',d.finished,'lastWatchedAt',d.last_watched_at);end if;
 if p_action='read' then return jsonb_build_object('ok',true,'movieId',p_movie,'sourceVersion',token,'revision',rev,'position',position);end if;
 if token<>p_source or rev<>p_revision then raise exception 'Conflict' using errcode='23505';end if;
 if p_action='save' and p_seconds>m.duration_seconds then raise exception 'Invalid position' using errcode='22023';end if;
 if p_action='remove' and position is null then raise exception 'No current progress' using errcode='23505';end if;
 if p_action='save' then
  now_at:=clock_timestamp();position:=jsonb_build_object('seconds',p_seconds,'finished',p_finished,'lastWatchedAt',now_at);
 else position:=null;end if;
 insert into public.sb_v11_private_upload_progress(movie_id,owner_id,source_version,revision,progress_seconds,finished,last_watched_at)
 values(p_movie,a,token,rev+1,case when p_action='save' then p_seconds end,case when p_action='save' then p_finished end,now_at)
 on conflict(movie_id) do update set source_version=excluded.source_version,revision=excluded.revision,progress_seconds=excluded.progress_seconds,finished=excluded.finished,last_watched_at=excluded.last_watched_at;
 return jsonb_build_object('ok',true,'movieId',p_movie,'sourceVersion',token,'revision',rev+1,'position',position);
end $$;
revoke all on function public.sb_v11_own_private_upload_progress(text,uuid,text,integer,numeric,boolean,boolean) from public,anon;
grant execute on function public.sb_v11_own_private_upload_progress(text,uuid,text,integer,numeric,boolean,boolean) to authenticated;
commit;
