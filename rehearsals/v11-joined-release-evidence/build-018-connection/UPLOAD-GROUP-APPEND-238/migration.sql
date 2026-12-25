-- Add one eligible private upload at the end of an owned private channel or collection.
-- Existing ordered links are not updated/deleted; existing RLS remains authoritative.
create function public.sb_v11_private_upload_group_append(p_action text,p_movie uuid,p_kind text,p_group uuid,p_expected_name text)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare a uuid:=auth.uid(); label text; max_order integer; already boolean; result jsonb;
begin
 if a is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.sb_is_owner() is not true or not exists(select 1 from public.sb_profiles p where p.id=a and p.account_status='active') then raise exception 'Denied' using errcode='42501'; end if;
 if p_movie is null or not exists(select 1 from public.sb_movies m where m.id=p_movie and m.owner_id=a and m.status='draft' and m.source_type='mux' and '__sb_v11_owner_upload_v1'=any(m.tags) and not ('__sb_v11_private_removed_v1'=any(m.tags)) and m.video_url=m.mux_playback_url and m.video_url~'^https://stream[.]mux[.]com/[A-Za-z0-9_-]{5,128}[.]m3u8$') then raise exception 'Denied' using errcode='42501'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(a::text,23));
 if p_action='read' then
  if p_kind is not null or p_group is not null or p_expected_name is not null then raise exception 'Invalid request' using errcode='22023'; end if;
 elsif p_action='append' then
  if p_kind is null or p_kind not in ('channel','collection') or p_group is null or p_expected_name is null or char_length(p_expected_name) not between 1 and 80 then raise exception 'Invalid request' using errcode='22023'; end if;
  select g.name into label from public.sb_v11_creator_groups g where g.id=p_group and g.owner_id=a and g.kind=p_kind;
  if not found then raise exception 'Denied' using errcode='42501'; end if;
  if label<>p_expected_name then raise exception 'Group changed' using errcode='23505'; end if;
  select exists(select 1 from public.sb_v11_creator_group_titles l where l.group_id=p_group and l.owner_id=a and l.movie_id=p_movie) into already;
  if not already then
   select coalesce(max(l.sort_order),-1) into max_order from public.sb_v11_creator_group_titles l where l.group_id=p_group and l.owner_id=a;
   if max_order>=99 then raise exception 'Group limit' using errcode='22023'; end if;
   insert into public.sb_v11_creator_group_titles(group_id,owner_id,movie_id,sort_order) values(p_group,a,p_movie,max_order+1);
  end if;
 else raise exception 'Invalid request' using errcode='22023'; end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',g.id,'name',g.name,'kind',g.kind,'count',x.n,'linked',x.linked,'canAdd',x.max_order<99) order by g.kind,lower(g.name),g.id),'[]'::jsonb) into result
 from public.sb_v11_creator_groups g cross join lateral (select count(*) n,coalesce(bool_or(l.movie_id=p_movie),false) linked,coalesce(max(l.sort_order),-1) max_order from public.sb_v11_creator_group_titles l where l.group_id=g.id and l.owner_id=a) x
 where g.owner_id=a and g.kind in ('channel','collection');
 return jsonb_build_object('ok',true,'movieId',p_movie,'groups',result);
end $$;
revoke all on function public.sb_v11_private_upload_group_append(text,uuid,text,uuid,text) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_private_upload_group_append(text,uuid,text,uuid,text) to authenticated;
