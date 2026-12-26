-- Directly tag an eligible owner-private upload with an existing custom genre.
-- Independent from shared genres, legacy tags, and playback/publication.
create function public.sb_v11_private_upload_genre_append(p_action text,p_movie uuid,p_genre uuid,p_expected_name text)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare a uuid:=auth.uid(); label text; already boolean; n integer; result jsonb;
begin
 if a is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.sb_is_owner() is not true or not exists(select 1 from public.sb_profiles p where p.id=a and p.account_status='active') then raise exception 'Denied' using errcode='42501'; end if;
 if p_movie is null or not exists(select 1 from public.sb_movies m where m.id=p_movie and m.owner_id=a and m.status='draft' and m.source_type='mux' and '__sb_v11_owner_upload_v1'=any(m.tags) and not ('__sb_v11_private_removed_v1'=any(m.tags)) and m.video_url=m.mux_playback_url and m.video_url~'^https://stream[.]mux[.]com/[A-Za-z0-9_-]{5,128}[.]m3u8$') then raise exception 'Denied' using errcode='42501'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(a::text,17));
 if p_action='read' then
  if p_genre is not null or p_expected_name is not null then raise exception 'Invalid request' using errcode='22023'; end if;
 elsif p_action='append' then
  if p_genre is null or p_expected_name is null or char_length(p_expected_name) not between 1 and 80 then raise exception 'Invalid request' using errcode='22023'; end if;
  select g.name into label from public.sb_v11_creator_genres g where g.id=p_genre and g.owner_id=a;
  if not found then raise exception 'Denied' using errcode='42501'; end if;
  if label<>p_expected_name then raise exception 'Genre changed' using errcode='23505'; end if;
  select exists(select 1 from public.sb_v11_genre_title_links l where l.genre_id=p_genre and l.owner_id=a and l.movie_id=p_movie) into already;
  if not already then
   select count(*) into n from public.sb_v11_genre_title_links l where l.genre_id=p_genre and l.owner_id=a;
   if n>=200 then raise exception 'Private genre limit' using errcode='22023'; end if;
   insert into public.sb_v11_genre_title_links(genre_id,owner_id,movie_id) values(p_genre,a,p_movie);
  end if;
 else raise exception 'Invalid request' using errcode='22023'; end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',g.id,'name',g.name,'kind','genre','count',x.n,'linked',x.linked,'canAdd',x.n<200) order by lower(g.name),g.id),'[]'::jsonb) into result
 from public.sb_v11_creator_genres g cross join lateral (select count(*) n,coalesce(bool_or(l.movie_id=p_movie),false) linked from public.sb_v11_genre_title_links l where l.genre_id=g.id and l.owner_id=a) x where g.owner_id=a;
 return jsonb_build_object('ok',true,'movieId',p_movie,'groups',result);
end $$;
revoke all on function public.sb_v11_private_upload_genre_append(text,uuid,uuid,text) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_private_upload_genre_append(text,uuid,uuid,text) to authenticated;
