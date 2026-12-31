-- Only an explicitly selected existing private playlist; preserve exact title membership.
begin;
create function public.sb_v11_private_playlist_reorder(p_id uuid,p_expected uuid[],p_order uuid[])
returns jsonb language plpgsql security invoker set search_path='' as $$
declare a uuid:=auth.uid(); current_ids uuid[]; changed integer;
begin
 if a is null or public.sb_is_owner() is not true or not exists(select 1 from public.sb_profiles where id=a and account_status='active') then raise exception 'Denied' using errcode='42501'; end if;
 if p_id is null or p_expected is null or p_order is null or coalesce(array_ndims(p_expected),1)<>1 or coalesce(array_ndims(p_order),1)<>1
 or cardinality(p_expected)<2 or cardinality(p_expected)>50 or cardinality(p_expected)<>cardinality(p_order)
 or array_position(p_expected,null) is not null or array_position(p_order,null) is not null
 or cardinality(p_expected)<>(select count(distinct x) from unnest(p_expected) x)
 or cardinality(p_order)<>(select count(distinct x) from unnest(p_order) x)
 or not (p_expected @> p_order and p_order @> p_expected) then raise exception 'Invalid order' using errcode='22023'; end if;
 -- Parent FOR UPDATE serializes V11 append/reorder and blocks new FK inserts until commit.
 perform 1 from public.sb_playlists where id=p_id and owner_id=a and is_public=false for update;
 if not found then raise exception 'Denied' using errcode='42501'; end if;
 -- Lock current link rows before reading their exact order. Direct concurrent updates cannot silently overwrite this write.
 perform 1 from public.sb_playlist_movies where playlist_id=p_id order by movie_id for update;
 select coalesce(array_agg(movie_id order by sort_order,movie_id),array[]::uuid[]) into current_ids from public.sb_playlist_movies where playlist_id=p_id;
 if current_ids=p_order then return jsonb_build_object('ok',true,'id',p_id,'items',current_ids,'reordered',false); end if;
 if current_ids is distinct from p_expected then raise exception 'Playlist changed; reopen' using errcode='23505'; end if;
 update public.sb_playlist_movies pm set sort_order=(x.ord-1)::integer
 from unnest(p_order) with ordinality x(id,ord) where pm.playlist_id=p_id and pm.movie_id=x.id;
 get diagnostics changed=row_count;
 if changed<>cardinality(p_order) then raise exception 'Incomplete order' using errcode='40001'; end if;
 select coalesce(array_agg(movie_id order by sort_order,movie_id),array[]::uuid[]) into current_ids from public.sb_playlist_movies where playlist_id=p_id;
 if current_ids is distinct from p_order then raise exception 'Order not saved' using errcode='40001'; end if;
 return jsonb_build_object('ok',true,'id',p_id,'items',current_ids,'reordered',true);
end $$;
revoke all on function public.sb_v11_private_playlist_reorder(uuid,uuid[],uuid[]) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_private_playlist_reorder(uuid,uuid[],uuid[]) to authenticated;
commit;
