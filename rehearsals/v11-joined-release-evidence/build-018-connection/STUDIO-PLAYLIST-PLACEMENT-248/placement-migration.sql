-- New typed private playlist draft placement only. Mixed release capture stays locked.
-- Existing legacy/shared group and release functions are not replaced.
create function sb_v11_group_guard.mixed_playlist_refs(p_doc jsonb)
returns jsonb language plpgsql immutable security invoker set search_path='' as $$
declare pg jsonb; b jsonb; refs jsonb:='[]'::jsonb; re constant text:='^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$';
begin
 if p_doc is null or not jsonb_path_exists(p_doc,'$.pages[*].blocks[*] ? (@.type == "draft-playlist")') then return refs;end if;
 if jsonb_typeof(p_doc->'pages') is distinct from 'array' or jsonb_array_length(p_doc->'pages')>12 then raise exception 'Invalid page list' using errcode='22023';end if;
 for pg in select value from jsonb_array_elements(p_doc->'pages') loop
  if not jsonb_path_exists(pg,'$.blocks[*] ? (@.type == "draft-playlist")') then continue;end if;
  if pg->>'mode' is distinct from 'video' or coalesce(pg->>'id','')!~re or jsonb_typeof(pg->'blocks') is distinct from 'array' or jsonb_array_length(pg->'blocks')>30 then raise exception 'Invalid typed playlist page' using errcode='22023';end if;
  if (select count(*) from jsonb_array_elements(p_doc->'pages') x where x->>'id'=pg->>'id')<>1 then raise exception 'Duplicate page identity' using errcode='22023';end if;
  for b in select value from jsonb_array_elements(pg->'blocks') loop
   if b->>'type' is distinct from 'draft-playlist' then continue;end if;
   if jsonb_typeof(b) is distinct from 'object' or (select count(*) from jsonb_object_keys(b))<>3 or coalesce(b->>'id','')!~re or coalesce(b->>'sourceId','')!~re then raise exception 'Invalid typed playlist block' using errcode='22023';end if;
   if (select count(*) from jsonb_array_elements(pg->'blocks') x where x->>'id'=b->>'id')<>1 or (select count(*) from jsonb_array_elements(pg->'blocks') x where x->>'type'='draft-playlist' and x->>'sourceId'=b->>'sourceId')<>1 then raise exception 'Duplicate typed playlist block' using errcode='22023';end if;
   refs:=refs||jsonb_build_array(jsonb_build_object('pageId',pg->>'id','blockId',b->>'id','draftId',b->>'sourceId'));
  end loop;
 end loop;
 return refs;
end $$;
revoke all on function sb_v11_group_guard.mixed_playlist_refs(jsonb) from public,anon,authenticated,service_role;

create function sb_v11_group_guard.sync_mixed_playlist_draft()
returns trigger language plpgsql security definer set search_path='' as $$
declare prev jsonb:='[]'::jsonb; next_refs jsonb:='[]'::jsonb; ref jsonb; d uuid; parent uuid;
begin
 if TG_TABLE_SCHEMA<>'public' or TG_TABLE_NAME<>'sb_site_pages' then raise exception 'Invalid trigger source';end if;
 if TG_OP in ('UPDATE','DELETE') then
  prev:=sb_v11_group_guard.mixed_playlist_refs(old.settings_json);
  if jsonb_array_length(prev)>0 and (old.page_type is distinct from 'v11_account_draft' or old.status is distinct from 'draft' or old.slug is distinct from ('v11-account-draft-'||old.owner_id::text)) then raise exception 'Invalid old private placement' using errcode='42501';end if;
 end if;
 if TG_OP='DELETE' then
  delete from public.sb_v11_private_playlist_placements where scope='draft' and reference_id=old.id and owner_id=old.owner_id;
  return null;
 end if;
 next_refs:=sb_v11_group_guard.mixed_playlist_refs(new.settings_json);
 -- A typed draft cannot change identity, owner or scope through a normal page update.
 if TG_OP='UPDATE' and jsonb_array_length(prev)>0 and (new.id is distinct from old.id or new.owner_id is distinct from old.owner_id or new.page_type is distinct from old.page_type or new.status is distinct from old.status or new.slug is distinct from old.slug) then raise exception 'Private placement scope cannot transfer' using errcode='42501';end if;
 if jsonb_array_length(next_refs)>0 and (new.owner_id is null or new.page_type is distinct from 'v11_account_draft' or new.status is distinct from 'draft' or new.slug is distinct from ('v11-account-draft-'||new.owner_id::text)) then raise exception 'Private playlist cannot transfer to nonprivate page' using errcode='42501';end if;
 for ref in select value from jsonb_array_elements(next_refs) order by value->>'draftId',value->>'pageId',value->>'blockId' loop
  d:=(ref->>'draftId')::uuid;
  if prev @> jsonb_build_array(ref) then
   -- Unchanged original page/block/source identity stays linked even if its source is now unavailable.
   if not exists(select 1 from public.sb_v11_private_playlist_placements r where r.scope='draft' and r.reference_id=new.id and r.owner_id=new.owner_id and r.draft_id=d) then raise exception 'Missing saved dependency' using errcode='42501';end if;
  else
   -- New reference: parent before draft row locking matches existing private playlist editor lock order.
   select x.legacy_playlist_id into parent from public.sb_v11_private_playlist_drafts x where x.id=d and x.owner_id=new.owner_id;
   if not found then raise exception 'Private playlist unavailable' using errcode='42501';end if;
   if parent is not null then
    perform 1 from public.sb_playlists where id=parent and owner_id=new.owner_id and is_public=false for share;
    if not found then raise exception 'Private playlist unavailable' using errcode='42501';end if;
   end if;
   perform 1 from public.sb_v11_private_playlist_drafts where id=d and owner_id=new.owner_id and legacy_playlist_id is not distinct from parent for share;
   if not found or sb_v11_group_guard.mixed_playlist_snapshot(new.owner_id,d) is null then raise exception 'Private playlist unavailable' using errcode='42501';end if;
   insert into public.sb_v11_private_playlist_placements(scope,reference_id,owner_id,draft_id) values('draft',new.id,new.owner_id,d) on conflict(scope,reference_id,draft_id) do nothing;
   if not exists(select 1 from public.sb_v11_private_playlist_placements r where r.scope='draft' and r.reference_id=new.id and r.owner_id=new.owner_id and r.draft_id=d) then raise exception 'Conflicting saved dependency' using errcode='42501';end if;
  end if;
 end loop;
 -- Only remove registry links no longer referenced anywhere in this exact saved document.
 delete from public.sb_v11_private_playlist_placements r where r.scope='draft' and r.reference_id=new.id and r.owner_id=new.owner_id and not exists(select 1 from jsonb_array_elements(next_refs) x where x->>'draftId'=r.draft_id::text);
 return null;
end $$;
revoke all on function sb_v11_group_guard.sync_mixed_playlist_draft() from public,anon,authenticated,service_role;
create trigger sb_v11_mixed_playlist_draft_insert after insert on public.sb_site_pages for each row when (jsonb_path_exists(new.settings_json,'$.pages[*].blocks[*] ? (@.type == "draft-playlist")')) execute function sb_v11_group_guard.sync_mixed_playlist_draft();
create trigger sb_v11_mixed_playlist_draft_update after update of id,settings_json,owner_id,page_type,slug,status on public.sb_site_pages for each row when (jsonb_path_exists(old.settings_json,'$.pages[*].blocks[*] ? (@.type == "draft-playlist")') or jsonb_path_exists(new.settings_json,'$.pages[*].blocks[*] ? (@.type == "draft-playlist")')) execute function sb_v11_group_guard.sync_mixed_playlist_draft();
create trigger sb_v11_mixed_playlist_draft_delete after delete on public.sb_site_pages for each row when (jsonb_path_exists(old.settings_json,'$.pages[*].blocks[*] ? (@.type == "draft-playlist")')) execute function sb_v11_group_guard.sync_mixed_playlist_draft();

-- Database-level barrier so even an older capture RPC cannot silently omit the new typed block.
create function sb_v11_group_guard.hold_mixed_playlist_release()
returns trigger language plpgsql security definer set search_path='' as $$
begin
 if TG_TABLE_SCHEMA<>'public' or TG_TABLE_NAME<>'sb_v11_release_candidates' then raise exception 'Invalid trigger source';end if;
 raise exception 'Private playlist release capture not connected' using errcode='42501';
end $$;
revoke all on function sb_v11_group_guard.hold_mixed_playlist_release() from public,anon,authenticated,service_role;
create trigger sb_v11_mixed_playlist_release_hold_insert before insert on public.sb_v11_release_candidates for each row when (jsonb_path_exists(new.snapshot,'$.pages[*].blocks[*] ? (@.type == "draft-playlist")')) execute function sb_v11_group_guard.hold_mixed_playlist_release();
create trigger sb_v11_mixed_playlist_release_hold_update before update of snapshot on public.sb_v11_release_candidates for each row when (jsonb_path_exists(new.snapshot,'$.pages[*].blocks[*] ? (@.type == "draft-playlist")')) execute function sb_v11_group_guard.hold_mixed_playlist_release();
-- LOCAL ONLY. Metadata only; no player grant and no source URLs.
create function public.sb_v11_private_playlist_studio_metadata(p_draft uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare a uuid:=auth.uid(); d record; s jsonb; choices jsonb:='[]'::jsonb;
begin
 if a is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.sb_is_owner() is not true or not exists(select 1 from public.sb_profiles p where p.id=a and p.account_status='active') then raise exception 'Denied' using errcode='42501'; end if;
 if p_draft is not null then
  s:=sb_v11_group_guard.mixed_playlist_snapshot(a,p_draft);
  if s is null then return jsonb_build_object('ok',true,'available',false); end if;
  return jsonb_build_object('ok',true,'available',true,'id',p_draft,'snapshot',s);
 end if;
 for d in select id from public.sb_v11_private_playlist_drafts where owner_id=a order by created_at,id limit 51 loop
  s:=sb_v11_group_guard.mixed_playlist_snapshot(a,d.id);
  if s is not null then choices:=choices||jsonb_build_array(jsonb_build_object('id',d.id,'name',s->>'name','titleCount',jsonb_array_length(s->'titles'))); end if;
 end loop;
 if jsonb_array_length(choices)>50 then raise exception 'Draft limit' using errcode='22023'; end if;
 return jsonb_build_object('ok',true,'choices',choices);
end $$;
revoke all on function public.sb_v11_private_playlist_studio_metadata(uuid) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_private_playlist_studio_metadata(uuid) to authenticated;

-- The server has already verified the actor; the exact current saved site/page/block
-- is checked again here in one SQL snapshot. Unavailable is not empty playback.
create function public.sb_v11_read_saved_mixed_playlist(p_owner uuid,p_site uuid,p_revision bigint,p_page uuid,p_block uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare doc jsonb; pg jsonb; blk jsonb; draft uuid; s jsonb; n integer;
begin
 if p_owner is null or p_site is null or p_page is null or p_block is null or p_revision is null or p_revision<1 then return null; end if;
 select settings_json into doc from public.sb_site_pages where id=p_site and owner_id=p_owner and page_type='v11_account_draft' and slug='v11-account-draft-'||p_owner::text and status='draft' and v11_revision=p_revision;
 if not found then return null; end if;
 select count(*) into n from jsonb_array_elements(doc->'pages') x where x->>'id'=p_page::text;
 if n<>1 then return null; end if;
 select x into pg from jsonb_array_elements(doc->'pages') x where x->>'id'=p_page::text;
 if pg->>'mode' is distinct from 'video' or jsonb_typeof(pg->'blocks') is distinct from 'array' then return null; end if;
 select count(*) into n from jsonb_array_elements(pg->'blocks') x where x->>'id'=p_block::text;
 if n<>1 then return null; end if;
 select x into blk from jsonb_array_elements(pg->'blocks') x where x->>'id'=p_block::text;
 if blk->>'type' is distinct from 'draft-playlist' or coalesce(blk->>'sourceId','')!~'^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' then return null; end if;
 draft:=(blk->>'sourceId')::uuid;
 if not exists(select 1 from public.sb_v11_private_playlist_placements where scope='draft' and reference_id=p_site and owner_id=p_owner and draft_id=draft) then return null; end if;
 s:=sb_v11_group_guard.mixed_playlist_snapshot(p_owner,draft);
 if s is null then return null; end if;
 return jsonb_build_object('id',draft,'snapshot',s);
end $$;
revoke all on function public.sb_v11_read_saved_mixed_playlist(uuid,uuid,bigint,uuid,uuid) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_read_saved_mixed_playlist(uuid,uuid,bigint,uuid,uuid) to service_role;
