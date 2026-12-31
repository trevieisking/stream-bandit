-- Confirm exact current privately owned group/genre link, preserving source title and all other links.
begin;
do $$begin
 if md5(pg_get_functiondef('public.sb_v11_creator_group_title_editor(text,text,uuid,uuid[],uuid[])'::regprocedure)) is distinct from '239f91754a838227bcb8b123990e8ffb'
 or md5(pg_get_functiondef('public.sb_v11_creator_genre_titles(text,uuid,uuid[],uuid[])'::regprocedure)) is distinct from '12395a7a0b5ca9ed51853f67910a0ffa'
 or md5(pg_get_functiondef('public.sb_v11_private_upload_group_append(text,uuid,text,uuid,text)'::regprocedure)) is distinct from '6d330f28a8b12958c14bbe66dacf5824'
 or md5(pg_get_functiondef('public.sb_v11_private_upload_genre_append(text,uuid,uuid,text)'::regprocedure)) is distinct from 'bdeb9eea7044ca3f6c61820beb37c3f2'
 then raise exception 'Exact group and genre contracts changed';end if;
end$$;
create function public.sb_v11_private_upload_group_link(p_action text,p_movie uuid,p_kind text,p_id uuid,p_expected_name text,p_fingerprint text,p_confirm boolean)
returns jsonb language plpgsql security invoker set search_path='' as $fn$
declare a uuid:=auth.uid();label text;root_version text;ids uuid[];versioned jsonb;fp text;newids uuid[];result jsonb;
begin
 if a is null or auth.jwt()->>'is_anonymous' is distinct from 'false' or public.sb_is_owner() is distinct from true or not exists(select 1 from public.sb_profiles p where p.id=a and p.account_status='active') then raise exception 'Denied' using errcode='42501';end if;
 if p_movie is null or p_id is null or p_kind is null or p_kind not in('channel','collection','genre') or p_action is null or p_action not in('review','detach') or p_expected_name is null or char_length(p_expected_name) not between 1 and 80 or (p_action='review' and (p_fingerprint is not null or p_confirm is not false)) or (p_action='detach' and (p_confirm is distinct from true or p_fingerprint is null or p_fingerprint!~'^[a-f0-9]{64}$')) then raise exception 'Invalid request' using errcode='22023';end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(a::text,case when p_kind='genre' then 17 else 23 end));
 perform 1 from public.sb_movies m where m.id=p_movie and m.owner_id=a and m.status='draft' and m.source_type='mux' and '__sb_v11_owner_upload_v1'=any(m.tags) and not ('__sb_v11_private_removed_v1'=any(m.tags)) and m.video_url=m.mux_playback_url and m.video_url~'^https://stream[.]mux[.]com/[A-Za-z0-9_-]{5,128}[.]m3u8$' for share;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 if p_kind='genre' then
  select g.name,g.xmin::text into label,root_version from public.sb_v11_creator_genres g where g.id=p_id and g.owner_id=a;
  if not found then raise exception 'Denied' using errcode='42501';end if;
  select coalesce(array_agg(l.movie_id order by l.movie_id),'{}'::uuid[]),coalesce(jsonb_agg(jsonb_build_array(l.movie_id,l.xmin::text) order by l.movie_id),'[]'::jsonb) into ids,versioned from public.sb_v11_genre_title_links l where l.genre_id=p_id and l.owner_id=a;
  if cardinality(ids)>200 then raise exception 'Genre limit' using errcode='22023';end if;
 else
  select g.name,g.xmin::text into label,root_version from public.sb_v11_creator_groups g where g.id=p_id and g.owner_id=a and g.kind=p_kind;
  if not found then raise exception 'Denied' using errcode='42501';end if;
  select coalesce(array_agg(l.movie_id order by l.sort_order,l.movie_id),'{}'::uuid[]),coalesce(jsonb_agg(jsonb_build_array(l.movie_id,l.sort_order,l.xmin::text) order by l.sort_order,l.movie_id),'[]'::jsonb) into ids,versioned from public.sb_v11_creator_group_titles l where l.group_id=p_id and l.owner_id=a;
  if cardinality(ids)>100 then raise exception 'Group limit' using errcode='22023';end if;
 end if;
 if label is distinct from p_expected_name then raise exception 'Name changed' using errcode='23505';end if;
 fp:=pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(jsonb_build_array(a,p_movie,p_kind,p_id,label,root_version,versioned)::text,'UTF8')),'hex');
 if p_action='review' then return jsonb_build_object('ok',true,'movieId',p_movie,'id',p_id,'kind',p_kind,'name',label,'count',cardinality(ids),'linked',p_movie=any(ids),'fingerprint',fp);end if;
 if fp is distinct from p_fingerprint or not (p_movie=any(ids)) then raise exception 'Link changed; review again' using errcode='23505';end if;
 newids:=array_remove(ids,p_movie);
 if p_kind='genre' then
  result:=public.sb_v11_creator_genre_titles('update',p_id,array[]::uuid[],array[p_movie]);
  if result->'assigned' is distinct from to_jsonb(newids) then raise exception 'Exact genre link result changed' using errcode='23505';end if;
 else
  result:=public.sb_v11_creator_group_title_editor('replace',p_kind,p_id,ids,newids);
  if result->'ordered' is distinct from to_jsonb(newids) then raise exception 'Exact group link result changed' using errcode='23505';end if;
 end if;
 if public.sb_is_owner() is distinct from true then raise exception 'Denied' using errcode='42501';end if;
 return jsonb_build_object('ok',true,'movieId',p_movie,'id',p_id,'kind',p_kind,'name',label,'count',cardinality(newids),'linked',false,'fingerprint',null);
end $fn$;
revoke all on function public.sb_v11_private_upload_group_link(text,uuid,text,uuid,text,text,boolean) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_private_upload_group_link(text,uuid,text,uuid,text,text,boolean) to authenticated;
commit;
