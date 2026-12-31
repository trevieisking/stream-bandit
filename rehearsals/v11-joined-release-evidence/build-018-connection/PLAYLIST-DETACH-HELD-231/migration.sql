-- Owner-initiated removal of exact private playlist links only; never delete a movie or playlist.
begin;
create function public.sb_v11_private_playlist_detach(p_id uuid,p_expected uuid[],p_remove uuid[])
returns jsonb language plpgsql security invoker set search_path='' as $$
declare a uuid:=auth.uid(); current_ids uuid[]; remaining_ids uuid[]; changed integer;
begin
 if a is null or public.sb_is_owner() is not true or not exists(select 1 from public.sb_profiles where id=a and account_status='active') then raise exception 'Denied' using errcode='42501'; end if;
 if p_id is null or p_expected is null or p_remove is null or coalesce(array_ndims(p_expected),1)<>1 or coalesce(array_ndims(p_remove),1)<>1
 or cardinality(p_expected)<1 or cardinality(p_expected)>50 or cardinality(p_remove)<1 or cardinality(p_remove)>cardinality(p_expected)
 or array_position(p_expected,null) is not null or array_position(p_remove,null) is not null
 or cardinality(p_expected)<>(select count(distinct x) from unnest(p_expected) x)
 or cardinality(p_remove)<>(select count(distinct x) from unnest(p_remove) x)
 or not (p_expected @> p_remove) then raise exception 'Invalid title removal' using errcode='22023'; end if;
 perform 1 from public.sb_playlists where id=p_id and owner_id=a and is_public=false for update;
 if not found then raise exception 'Denied' using errcode='42501'; end if;
 perform 1 from public.sb_playlist_movies where playlist_id=p_id order by movie_id for update;
 select coalesce(array_agg(movie_id order by sort_order,movie_id),array[]::uuid[]) into current_ids from public.sb_playlist_movies where playlist_id=p_id;
 select coalesce(array_agg(id order by ord),array[]::uuid[]) into remaining_ids from unnest(p_expected) with ordinality x(id,ord) where not (id=any(p_remove));
 if current_ids=remaining_ids then return jsonb_build_object('ok',true,'id',p_id,'items',remaining_ids,'detached',false); end if;
 if current_ids is distinct from p_expected then raise exception 'Playlist changed; reopen' using errcode='23505'; end if;
 delete from public.sb_playlist_movies where playlist_id=p_id and movie_id=any(p_remove);
 get diagnostics changed=row_count;
 if changed<>cardinality(p_remove) then raise exception 'Incomplete title removal' using errcode='40001'; end if;
 select coalesce(array_agg(movie_id order by sort_order,movie_id),array[]::uuid[]) into current_ids from public.sb_playlist_movies where playlist_id=p_id;
 if current_ids is distinct from remaining_ids then raise exception 'Title removal not saved' using errcode='40001'; end if;
 return jsonb_build_object('ok',true,'id',p_id,'items',current_ids,'detached',true);
end $$;
revoke all on function public.sb_v11_private_playlist_detach(uuid,uuid[],uuid[]) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_private_playlist_detach(uuid,uuid[],uuid[]) to authenticated;
commit;
