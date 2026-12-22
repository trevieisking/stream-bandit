-- Rehearse this rollback before enabling the candidate. Leave memberships intact.
begin;
revoke execute on function public.sb_v11_private_playlist_options(uuid), public.sb_v11_private_playlist_set(uuid,uuid,boolean), public.sb_v11_private_playlist_items(uuid) from authenticated;
revoke execute on function sb_v11_placement_private.options_own(uuid), sb_v11_placement_private.set_own(uuid,uuid,boolean), sb_v11_placement_private.read_own(uuid) from authenticated;
commit;
