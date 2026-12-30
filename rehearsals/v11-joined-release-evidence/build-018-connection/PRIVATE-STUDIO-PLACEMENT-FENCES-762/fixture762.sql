-- Exact parent composite uniqueness and legacy RESTRICT FKs from installed catalogue.
alter table public.sb_v11_creator_groups add constraint sb_v11_creator_groups_id_owner_kind_unique unique(id,owner_id,kind);
alter table public.sb_v11_creator_groups add constraint sb_v11_creator_groups_id_owner_unique unique(id,owner_id);
alter table public.sb_v11_private_playlist_drafts add constraint sb_v11_private_playlist_drafts_id_owner_unique unique(id,owner_id);
alter table public.sb_v11_creator_group_titles add constraint sb_v11_creator_group_titles_group_id_owner_id_fkey foreign key(group_id,owner_id) references public.sb_v11_creator_groups(id,owner_id) on delete restrict;
alter table public.sb_v11_group_placements add constraint sb_v11_group_placements_group_id_owner_id_kind_fkey foreign key(group_id,owner_id,kind) references public.sb_v11_creator_groups(id,owner_id,kind) on delete restrict;
alter table public.sb_v11_private_playlist_placements add constraint sb_v11_private_playlist_placements_draft_id_owner_id_fkey foreign key(draft_id,owner_id) references public.sb_v11_private_playlist_drafts(id,owner_id) on delete restrict;
