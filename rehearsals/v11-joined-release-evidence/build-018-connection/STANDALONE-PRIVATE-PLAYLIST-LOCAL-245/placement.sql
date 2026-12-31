-- LOCAL ONLY. Add exact isolated draft -> mixed playlist resolution and separate dependency registry.
alter table public.sb_v11_private_playlist_drafts add constraint sb_v11_private_playlist_drafts_id_owner_unique unique(id,owner_id);
create table public.sb_v11_private_playlist_placements(
 scope text not null check(scope in ('draft','release')),
 reference_id uuid not null, owner_id uuid not null, draft_id uuid not null,
 primary key(scope,reference_id,draft_id),
 foreign key(draft_id,owner_id) references public.sb_v11_private_playlist_drafts(id,owner_id) on delete restrict
);
alter table public.sb_v11_private_playlist_placements enable row level security;
revoke all on public.sb_v11_private_playlist_placements from public,anon,authenticated,service_role;
create function sb_v11_group_guard.mixed_playlist_snapshot(p_owner uuid,p_draft uuid)
returns jsonb language plpgsql stable security invoker set search_path='' as $$
declare d record; parent record; label text; base uuid[]; entries jsonb; total integer; eligible integer;
 retired constant uuid[]:=array['b9ba8709-0e35-41a4-85b8-9ac9bf7517fe','78bb561d-f07a-4aef-acf7-7a786c483e52','7e69d80f-3638-428c-a3af-300d93c3d830','aa8095a4-f7e0-44db-acf2-8a574bda121f','5012fffd-215c-4b2e-8f0b-415322a130cb','18e3e997-2b5a-44b9-8dba-73d8af60c22d','9b6b9247-30db-448c-94a6-8ffea47ba21b','547e7b4c-cc1e-418a-a54a-ffe496e8c342','96f0a890-6072-4b1e-89fc-bf04f062a425','73ae8ec7-063d-4d2e-9b75-cc572085310b','2cf89c8e-764e-4f59-90a3-47e0253da3ac','752b521d-1f3b-4952-a8d0-c4040704e525','6643a40f-139c-44cd-9bee-0b3796856ce3','f60673c0-731c-458f-8d05-e2398242b3c1','2ff7578c-68e9-4cf3-8b9d-29f8560053c2','2a51a07b-c48a-4994-82ad-f35b23722722']::uuid[];
begin
 if p_owner is null or p_draft is null or not exists(select 1 from public.sb_profiles p where p.id=p_owner and p.account_status='active' and (p.role='admin' or p.admin_level='owner')) then return null; end if;
 select x.* into d from public.sb_v11_private_playlist_drafts x where x.id=p_draft and x.owner_id=p_owner;
 if not found then return null; end if;
 if d.legacy_playlist_id is null then
  if d.standalone_name is null or cardinality(d.base_ids)<>0 then return null;end if;
  label:=d.standalone_name;
 else
 select p.id,p.owner_id,p.name into parent from public.sb_playlists p where p.id=d.legacy_playlist_id and p.owner_id=p_owner and p.is_public=false;
 if not found or parent.name is null or char_length(parent.name) not between 1 and 200 or parent.name~'[[:cntrl:]]' or char_length(btrim(parent.name))=0 then return null; end if;
 select coalesce(array_agg(l.movie_id order by l.sort_order,l.movie_id),array[]::uuid[]) into base from (select l.movie_id,l.sort_order from public.sb_playlist_movies l where l.playlist_id=parent.id order by l.sort_order,l.movie_id limit 51) l;
 if base<>d.base_ids or cardinality(base)>50 then return null; end if;
 select count(*) into eligible from public.sb_movies m where m.id=any(base) and m.owner_id=p_owner and m.status='published' and not(m.id=any(retired));
 if eligible<>cardinality(base) then return null; end if;
 label:=parent.name;
 end if;
 if coalesce(array_ndims(d.ordered_ids),1)<>1 or cardinality(d.ordered_ids)>50 or array_position(d.ordered_ids,null) is not null or cardinality(d.ordered_ids)<>(select count(distinct x) from unnest(d.ordered_ids) x) then return null; end if;
 select count(*),count(m.id),coalesce(jsonb_agg(jsonb_build_object('titleId',m.id,'title',m.title,'privateUpload',m.status='draft','audienceIntent',case when m.status='draft' then coalesce(m.v11_visibility_intent,'private') else m.v11_visibility_intent end) order by x.ord) filter(where m.id is not null),'[]'::jsonb) into total,eligible,entries
 from unnest(d.ordered_ids) with ordinality x(movie_id,ord) left join public.sb_movies m on m.id=x.movie_id and m.owner_id=p_owner and not(m.id=any(retired))
 and char_length(m.title) between 1 and 240 and char_length(btrim(m.title))>0 and m.title!~'[[:cntrl:]]'
 and (m.status='published' or (m.status='draft' and m.source_type='mux' and '__sb_v11_owner_upload_v1'=any(m.tags) and not ('__sb_v11_private_removed_v1'=any(m.tags)) and m.video_url=m.mux_playback_url and m.video_url~'^https://stream[.]mux[.]com/[A-Za-z0-9_-]{5,128}[.]m3u8$'));
 if total<>eligible or total<>cardinality(d.ordered_ids) then return null; end if;
 return jsonb_build_object('name',label,'titles',entries);
end $$;
revoke all on function sb_v11_group_guard.mixed_playlist_snapshot(uuid,uuid) from public,anon,authenticated,service_role;
create function sb_v11_group_guard.record_mixed_playlist_refs(p_scope text,p_reference uuid,p_owner uuid,p_doc jsonb)
returns void language plpgsql security invoker set search_path='' as $$
declare page jsonb; b jsonb; d uuid; re constant text:='^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$';
begin
 if p_scope is null or p_scope not in ('draft','release') or p_reference is null or p_owner is null then raise exception 'Invalid reference' using errcode='22023';end if;
 -- Only sync touched V11 draft/release references, never existing V7 blocks.
 delete from public.sb_v11_private_playlist_placements where scope=p_scope and reference_id=p_reference and owner_id=p_owner;
 for page in select value from jsonb_array_elements(p_doc->'pages') loop
  if not(page?'blocks') then continue;end if;
  for b in select value from jsonb_array_elements(page->'blocks') loop
   if b->>'type' is distinct from 'draft-playlist' then continue;end if;
   if page->>'mode' is distinct from 'video' or coalesce(page->>'id','')!~re or coalesce(b->>'id','')!~re or coalesce(b->>'sourceId','')!~re or (select count(*) from jsonb_object_keys(b))<>3 then raise exception 'Invalid mixed playlist block' using errcode='22023';end if;
   if (select count(*) from jsonb_array_elements(page->'blocks') x where x->>'id'=b->>'id')<>1 then raise exception 'Duplicate private playlist block id' using errcode='22023';end if;
   d:=(b->>'sourceId')::uuid;
   if sb_v11_group_guard.mixed_playlist_snapshot(p_owner,d) is null then raise exception 'Private playlist unavailable' using errcode='42501';end if;
   insert into public.sb_v11_private_playlist_placements(scope,reference_id,owner_id,draft_id) values(p_scope,p_reference,p_owner,d) on conflict(scope,reference_id,draft_id) do nothing;
  end loop;
 end loop;
end $$;
revoke all on function sb_v11_group_guard.record_mixed_playlist_refs(text,uuid,uuid,jsonb) from public,anon,authenticated,service_role;
create function sb_v11_group_guard.sync_mixed_playlist_draft()
returns trigger language plpgsql security definer set search_path='' as $$
begin
 if TG_TABLE_SCHEMA<>'public' or TG_TABLE_NAME<>'sb_site_pages' then raise exception 'Invalid trigger source';end if;
 if TG_OP in ('UPDATE','DELETE') and old.page_type='v11_account_draft' and old.status='draft' and old.slug='v11-account-draft-'||old.owner_id::text then delete from public.sb_v11_private_playlist_placements where scope='draft' and reference_id=old.id and owner_id=old.owner_id;end if;
 if TG_OP in ('UPDATE','INSERT') and jsonb_path_exists(new.settings_json,'$.pages[*].blocks[*] ? (@.type == "draft-playlist")') then
  if new.page_type is distinct from 'v11_account_draft' or new.status is distinct from 'draft' or new.slug is distinct from ('v11-account-draft-'||new.owner_id::text) then raise exception 'Private playlist cannot transfer to nonprivate page' using errcode='42501';end if;
  perform sb_v11_group_guard.record_mixed_playlist_refs('draft',new.id,new.owner_id,new.settings_json);
 end if;
 return null;
end $$;
revoke all on function sb_v11_group_guard.sync_mixed_playlist_draft() from public,anon,authenticated,service_role;
create trigger sb_v11_mixed_playlist_draft_insert after insert on public.sb_site_pages for each row when (jsonb_path_exists(new.settings_json,'$.pages[*].blocks[*] ? (@.type == "draft-playlist")')) execute function sb_v11_group_guard.sync_mixed_playlist_draft();
create trigger sb_v11_mixed_playlist_draft_update after update of settings_json,owner_id,page_type,slug,status on public.sb_site_pages for each row when (jsonb_path_exists(old.settings_json,'$.pages[*].blocks[*] ? (@.type == "draft-playlist")') or jsonb_path_exists(new.settings_json,'$.pages[*].blocks[*] ? (@.type == "draft-playlist")')) execute function sb_v11_group_guard.sync_mixed_playlist_draft();
create trigger sb_v11_mixed_playlist_draft_delete after delete on public.sb_site_pages for each row when (jsonb_path_exists(old.settings_json,'$.pages[*].blocks[*] ? (@.type == "draft-playlist")')) execute function sb_v11_group_guard.sync_mixed_playlist_draft();
create function sb_v11_group_guard.sync_mixed_playlist_release()
returns trigger language plpgsql security definer set search_path='' as $$
begin
 if TG_TABLE_SCHEMA<>'public' or TG_TABLE_NAME<>'sb_v11_release_candidates' then raise exception 'Invalid trigger source';end if;
 if TG_OP in ('UPDATE','DELETE') then delete from public.sb_v11_private_playlist_placements where scope='release' and reference_id=old.id and owner_id=old.owner_id;end if;
 if TG_OP in ('UPDATE','INSERT') and jsonb_path_exists(new.snapshot,'$.pages[*].blocks[*] ? (@.type == "draft-playlist")') then
  if not exists(select 1 from public.sb_site_pages p where p.id=new.site_id and p.owner_id=new.owner_id and p.page_type='v11_account_draft' and p.status='draft' and p.slug='v11-account-draft-'||p.owner_id::text) then raise exception 'Invalid private release' using errcode='42501';end if;
  perform sb_v11_group_guard.record_mixed_playlist_refs('release',new.id,new.owner_id,new.snapshot);
 end if;
 return null;
end $$;
revoke all on function sb_v11_group_guard.sync_mixed_playlist_release() from public,anon,authenticated,service_role;
create trigger sb_v11_mixed_playlist_release_insert after insert on public.sb_v11_release_candidates for each row when (jsonb_path_exists(new.snapshot,'$.pages[*].blocks[*] ? (@.type == "draft-playlist")')) execute function sb_v11_group_guard.sync_mixed_playlist_release();
create trigger sb_v11_mixed_playlist_release_update after update on public.sb_v11_release_candidates for each row when (jsonb_path_exists(old.snapshot,'$.pages[*].blocks[*] ? (@.type == "draft-playlist")') or jsonb_path_exists(new.snapshot,'$.pages[*].blocks[*] ? (@.type == "draft-playlist")')) execute function sb_v11_group_guard.sync_mixed_playlist_release();
create trigger sb_v11_mixed_playlist_release_delete after delete on public.sb_v11_release_candidates for each row when (jsonb_path_exists(old.snapshot,'$.pages[*].blocks[*] ? (@.type == "draft-playlist")')) execute function sb_v11_group_guard.sync_mixed_playlist_release();
