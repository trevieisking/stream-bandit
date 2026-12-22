begin;
revoke execute on function public.sb_v11_private_group_options(uuid), public.sb_v11_private_group_set(uuid,jsonb), public.sb_v11_private_group_items(text,uuid) from authenticated;
revoke execute on function sb_v11_placement_private.options_own(uuid), sb_v11_placement_private.set_own(uuid,jsonb), sb_v11_placement_private.read_own(text,uuid) from authenticated;
commit;
