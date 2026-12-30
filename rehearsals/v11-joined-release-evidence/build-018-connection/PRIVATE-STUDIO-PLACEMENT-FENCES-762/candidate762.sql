-- LOCAL ONLY. Isolated immutable V3 dependency registry. Do not alter old group/playlist
-- removal functions, visibility, membership, source rights or older placement rows.
begin;
do $$begin
 if not exists(select 1 from pg_constraint where conrelid='public.sb_v11_creator_groups'::regclass and conname='sb_v11_creator_groups_id_owner_kind_unique' and contype='u' and pg_get_constraintdef(oid)='UNIQUE (id, owner_id, kind)')
 or not exists(select 1 from pg_constraint where conrelid='public.sb_v11_private_playlist_drafts'::regclass and conname='sb_v11_private_playlist_drafts_id_owner_unique' and contype='u' and pg_get_constraintdef(oid)='UNIQUE (id, owner_id)')
 or not exists(select 1 from pg_constraint where conrelid='public.sb_v11_group_placements'::regclass and conname='sb_v11_group_placements_group_id_owner_id_kind_fkey' and confrelid='public.sb_v11_creator_groups'::regclass and confdeltype='r' and confupdtype='a' and pg_get_constraintdef(oid)='FOREIGN KEY (group_id, owner_id, kind) REFERENCES sb_v11_creator_groups(id, owner_id, kind) ON DELETE RESTRICT')
 or not exists(select 1 from pg_constraint where conrelid='public.sb_v11_private_playlist_placements'::regclass and conname='sb_v11_private_playlist_placements_draft_id_owner_id_fkey' and confrelid='public.sb_v11_private_playlist_drafts'::regclass and confdeltype='r' and confupdtype='a' and pg_get_constraintdef(oid)='FOREIGN KEY (draft_id, owner_id) REFERENCES sb_v11_private_playlist_drafts(id, owner_id) ON DELETE RESTRICT')
 or exists(select 1 from sb_v11_direct_private.studio_direct_candidates757) then raise exception 'V3 group and playlist placement prerequisites changed';end if;
end$$;
alter table sb_v11_direct_private.studio_direct_candidates757 add constraint studio_direct_candidates762_id_owner unique(id,owner_id);
create table sb_v11_direct_private.studio_v3_group_refs762(
 candidate_id uuid not null,owner_id uuid not null,group_id uuid not null,kind text not null check(kind in('channel','collection')),
 primary key(candidate_id,group_id,kind),
 foreign key(candidate_id,owner_id) references sb_v11_direct_private.studio_direct_candidates757(id,owner_id) on delete cascade,
 foreign key(group_id,owner_id,kind) references public.sb_v11_creator_groups(id,owner_id,kind) on delete restrict
);
create table sb_v11_direct_private.studio_v3_playlist_refs762(
 candidate_id uuid not null,owner_id uuid not null,draft_id uuid not null,
 primary key(candidate_id,draft_id),
 foreign key(candidate_id,owner_id) references sb_v11_direct_private.studio_direct_candidates757(id,owner_id) on delete cascade,
 foreign key(draft_id,owner_id) references public.sb_v11_private_playlist_drafts(id,owner_id) on delete restrict
);
create index studio_v3_group_refs762_target on sb_v11_direct_private.studio_v3_group_refs762(group_id,owner_id,kind);
create index studio_v3_playlist_refs762_target on sb_v11_direct_private.studio_v3_playlist_refs762(draft_id,owner_id);
alter table sb_v11_direct_private.studio_v3_group_refs762 enable row level security;
alter table sb_v11_direct_private.studio_v3_playlist_refs762 enable row level security;
revoke all on table sb_v11_direct_private.studio_v3_group_refs762,sb_v11_direct_private.studio_v3_playlist_refs762 from public,anon,authenticated,service_role;
create function sb_v11_direct_private.register_v3_placement_refs762()
returns trigger language plpgsql security definer set search_path='' as $$
declare g record;p record;groups_n int;playlists_n int;
begin
 if tg_op<>'INSERT' or tg_table_schema<>'sb_v11_direct_private' or tg_table_name<>'studio_direct_candidates757' or new.owner_id is null or new.id is null
 or sb_v11_direct_private.frozen_copy_labels758(new.snapshot,new.manifest,new.manifest_key,new.site_id,new.revision,new.review_stamp) is null then raise exception 'V3 placement evidence unavailable' using errcode='42501';end if;
 -- Exact one registry row per owned private group/playlist identity, not per placement.
 -- Older official/legacy group IDs and native single videos are not private group IDs.
 for g in select distinct (v->>'groupId')::uuid id,v->>'kind' kind from jsonb_array_elements(new.manifest->'groups') v where v->>'kind' in('channel','collection') order by id,kind loop
  insert into sb_v11_direct_private.studio_v3_group_refs762(candidate_id,owner_id,group_id,kind) values(new.id,new.owner_id,g.id,g.kind);
 end loop;
 for p in select distinct (v->>'groupId')::uuid id from jsonb_array_elements(new.manifest->'groups') v where v->>'kind'='private-playlist' order by id loop
  insert into sb_v11_direct_private.studio_v3_playlist_refs762(candidate_id,owner_id,draft_id) values(new.id,new.owner_id,p.id);
 end loop;
 select count(*) into groups_n from sb_v11_direct_private.studio_v3_group_refs762 where candidate_id=new.id and owner_id=new.owner_id;
 select count(*) into playlists_n from sb_v11_direct_private.studio_v3_playlist_refs762 where candidate_id=new.id and owner_id=new.owner_id;
 if groups_n<>(select count(distinct (v->>'groupId',v->>'kind')) from jsonb_array_elements(new.manifest->'groups') v where v->>'kind' in('channel','collection')) or playlists_n<>(select count(distinct v->>'groupId') from jsonb_array_elements(new.manifest->'groups') v where v->>'kind'='private-playlist') then raise exception 'V3 placement evidence incomplete' using errcode='42501';end if;
 return new;
end$$;
revoke all on function sb_v11_direct_private.register_v3_placement_refs762() from public,anon,authenticated,service_role;
create trigger studio_v3_placement_registry762 after insert on sb_v11_direct_private.studio_direct_candidates757 for each row execute function sb_v11_direct_private.register_v3_placement_refs762();
commit;
