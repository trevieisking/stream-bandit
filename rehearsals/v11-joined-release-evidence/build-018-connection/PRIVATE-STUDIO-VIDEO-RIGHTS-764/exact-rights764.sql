alter table public.sb_v11_video_rights_declarations add column changed_at timestamptz default now();
CREATE OR REPLACE FUNCTION public.sb_v11_video_rights_draft(p_action text, p_movie uuid, p_revision integer, p_source text, p_confirm boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a uuid:=auth.uid(); m record; d record; token text; rev integer; next_state text; records jsonb; more boolean;
begin
 if a is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.sb_is_owner() is not true or not exists(select 1 from public.sb_profiles p where p.id=a and p.account_status='active') then raise exception 'Denied' using errcode='42501'; end if;
 if p_action='read' then
  if p_movie is not null or p_revision is not null or p_source is not null or p_confirm is not null then raise exception 'Invalid request' using errcode='22023'; end if;
  with eligible as (
   select movie.id,movie.title,coalesce(movie.v11_visibility_intent,'private') as intent,
   pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(jsonb_build_array(movie.source_type,movie.video_url,movie.mux_playback_url,movie.duration_seconds)::text,'UTF8')),'hex') as source,
   coalesce(decl.revision,0) as rev,decl.state,decl.source_version
   from public.sb_movies movie left join public.sb_v11_video_rights_declarations decl on decl.movie_id=movie.id and decl.owner_id=a
   where movie.owner_id=a and movie.status='draft' and movie.source_type='mux' and '__sb_v11_owner_upload_v1'=any(movie.tags) and not ('__sb_v11_private_removed_v1'=any(movie.tags))
    and movie.video_url=movie.mux_playback_url and movie.video_url ~ '^https://stream[.]mux[.]com/[A-Za-z0-9_-]{5,128}[.]m3u8$'
   order by movie.title,movie.id limit 101
  ), numbered as(select e.*,row_number() over(order by title,id) n from eligible e)
  select coalesce(jsonb_agg(jsonb_build_object('id',id,'title',left(title,240),'intent',intent,'sourceVersion',source,'revision',numbered.rev,'state',case when state='declared' and source_version=source then 'declared' when state='declared' then 'needs-review' when state='withdrawn' then 'withdrawn' else 'not-recorded' end) order by n) filter(where n<=100),'[]'::jsonb),count(*)>100 into records,more from numbered;
  return jsonb_build_object('ok',true,'items',records,'more',more);
 end if;
 if p_action is null or p_action not in ('declare','withdraw') or p_movie is null or p_revision is null or p_revision<0 or p_source is null or p_source !~ '^[0-9a-f]{64}$' or p_confirm is not true then raise exception 'Invalid request' using errcode='22023'; end if;
 select x.id,x.source_type,x.video_url,x.mux_playback_url,x.duration_seconds,x.v11_visibility_intent into m from public.sb_movies x
 where x.id=p_movie and x.owner_id=a and x.status='draft' and x.source_type='mux' and '__sb_v11_owner_upload_v1'=any(x.tags) and not ('__sb_v11_private_removed_v1'=any(x.tags))
 and x.video_url=x.mux_playback_url and x.video_url~'^https://stream[.]mux[.]com/[A-Za-z0-9_-]{5,128}[.]m3u8$' for update;
 if not found then raise exception 'Denied' using errcode='42501'; end if;
 token:=pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(jsonb_build_array(m.source_type,m.video_url,m.mux_playback_url,m.duration_seconds)::text,'UTF8')),'hex');
 if token<>p_source then raise exception 'Source changed' using errcode='23505'; end if;
 if p_action='declare' and m.v11_visibility_intent is distinct from 'public' then raise exception 'Public intent required' using errcode='22023'; end if;
 select * into d from public.sb_v11_video_rights_declarations x where x.movie_id=p_movie for update;
 if found and d.owner_id<>a then raise exception 'Denied' using errcode='42501'; end if;
 rev:=coalesce(d.revision,0);next_state:=case when p_action='declare' then 'declared' else 'withdrawn' end;
 if d.state=next_state and d.source_version=token and (p_revision=rev or p_revision=rev-1) then return jsonb_build_object('ok',true,'id',p_movie,'revision',rev,'state',next_state); end if;
 if rev<>p_revision then raise exception 'Conflict' using errcode='23505'; end if;
 if p_action='withdraw' and d.state is distinct from 'declared' then raise exception 'No declaration' using errcode='22023'; end if;
 insert into public.sb_v11_video_rights_declarations(movie_id,owner_id,source_version,revision,state,declaration_version)
 values(p_movie,a,token,rev+1,next_state,1)
 on conflict(movie_id) do update set source_version=excluded.source_version,revision=excluded.revision,state=excluded.state,declaration_version=1,changed_at=now();
 return jsonb_build_object('ok',true,'id',p_movie,'revision',rev+1,'state',next_state);
end $function$
;
revoke all on function public.sb_v11_video_rights_draft(text,uuid,integer,text,boolean) from public,anon,service_role;
grant execute on function public.sb_v11_video_rights_draft(text,uuid,integer,text,boolean) to authenticated;
CREATE OR REPLACE FUNCTION public.sb_v11_private_video_studio_metadata(p_video uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a uuid:=auth.uid();rows jsonb;
begin
 if a is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.sb_is_owner() is not true or not exists(select 1 from public.sb_profiles p where p.id=a and p.account_status='active') then raise exception 'Denied' using errcode='42501';end if;
 if p_video is not null then
  select jsonb_build_object('id',m.id,'title',m.title,'privateUpload',true) into rows from public.sb_movies m where m.id=p_video and sb_v11_group_guard.private_video_eligible(a,m.id);
  if rows is null then return jsonb_build_object('ok',true,'available',false);end if;
  return jsonb_build_object('ok',true,'available',true,'video',rows);
 end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',m.id,'title',m.title,'privateUpload',true) order by m.title,m.id),'[]'::jsonb) into rows from (select id,title from public.sb_movies m where m.owner_id=a and sb_v11_group_guard.private_video_eligible(a,m.id) order by m.title,m.id limit 201) m;
 if jsonb_array_length(rows)>200 then raise exception 'Private video selection limit' using errcode='22023';end if;
 return jsonb_build_object('ok',true,'choices',rows);
end $function$
;
revoke all on function public.sb_v11_private_video_studio_metadata(uuid) from public,anon,service_role;
grant execute on function public.sb_v11_private_video_studio_metadata(uuid) to authenticated;
