-- Candidate only: distinct private upload block, no public release or provider grant.
-- Reuses the existing account draft document and private-upload source eligibility;
-- no new table, existing data mutation, permission change or source URLs returned.
create function sb_v11_group_guard.private_video_eligible(p_owner uuid,p_video uuid)
returns boolean language sql stable security invoker set search_path='' as $$
 select exists(select 1 from public.sb_movies m where m.id=p_video and m.owner_id=p_owner and not(m.id=any(array['b9ba8709-0e35-41a4-85b8-9ac9bf7517fe','78bb561d-f07a-4aef-acf7-7a786c483e52','7e69d80f-3638-428c-a3af-300d93c3d830','aa8095a4-f7e0-44db-acf2-8a574bda121f','5012fffd-215c-4b2e-8f0b-415322a130cb','18e3e997-2b5a-44b9-8dba-73d8af60c22d','9b6b9247-30db-448c-94a6-8ffea47ba21b','547e7b4c-cc1e-418a-a54a-ffe496e8c342','96f0a890-6072-4b1e-89fc-bf04f062a425','73ae8ec7-063d-4d2e-9b75-cc572085310b','2cf89c8e-764e-4f59-90a3-47e0253da3ac','752b521d-1f3b-4952-a8d0-c4040704e525','6643a40f-139c-44cd-9bee-0b3796856ce3','f60673c0-731c-458f-8d05-e2398242b3c1','2ff7578c-68e9-4cf3-8b9d-29f8560053c2','2a51a07b-c48a-4994-82ad-f35b23722722']::uuid[])) and m.status='draft' and m.source_type='mux'
  and '__sb_v11_owner_upload_v1'=any(m.tags) and not('__sb_v11_private_removed_v1'=any(m.tags))
  and m.video_url=m.mux_playback_url and m.video_url~'^https://stream[.]mux[.]com/[A-Za-z0-9_-]{5,128}[.]m3u8$'
  and m.duration_seconds>0 and m.duration_seconds<=86400 and char_length(m.title) between 1 and 240 and char_length(pg_catalog.btrim(m.title))>0 and m.title!~'[[:cntrl:]]'
  and (m.v11_visibility_intent is null or m.v11_visibility_intent in ('private','public')));
$$;
revoke all on function sb_v11_group_guard.private_video_eligible(uuid,uuid) from public,anon,authenticated,service_role;

create function sb_v11_group_guard.private_video_refs(p_doc jsonb)
returns jsonb language plpgsql immutable security invoker set search_path='' as $$
declare pg jsonb;b jsonb;refs jsonb:='[]'::jsonb;re constant text:='^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$';
begin
 if p_doc is null or not jsonb_path_exists(p_doc,'$.pages[*].blocks[*] ? (@.type == "draft-video")') then return refs;end if;
 if jsonb_typeof(p_doc) is distinct from 'object' or jsonb_typeof(p_doc->'pages') is distinct from 'array' or jsonb_array_length(p_doc->'pages')>12 or octet_length(p_doc::text)>180000 then raise exception 'Invalid private video page document' using errcode='22023';end if;
 for pg in select value from jsonb_array_elements(p_doc->'pages') loop
  if not jsonb_path_exists(pg,'$.blocks[*] ? (@.type == "draft-video")') then continue;end if;
  if pg->>'mode' is distinct from 'video' or coalesce(pg->>'id','')!~re or jsonb_typeof(pg->'blocks') is distinct from 'array' or jsonb_array_length(pg->'blocks')>30 then raise exception 'Invalid private video page' using errcode='22023';end if;
  if (select count(*) from jsonb_array_elements(p_doc->'pages') x where x->>'id'=pg->>'id')<>1 then raise exception 'Duplicate page identity' using errcode='22023';end if;
  for b in select value from jsonb_array_elements(pg->'blocks') loop
   if b->>'type' is distinct from 'draft-video' then continue;end if;
   if jsonb_typeof(b) is distinct from 'object' or (select count(*) from jsonb_object_keys(b))<>3 or coalesce(b->>'id','')!~re or coalesce(b->>'sourceId','')!~re then raise exception 'Invalid private video block' using errcode='22023';end if;
   if (select count(*) from jsonb_array_elements(pg->'blocks') x where x->>'id'=b->>'id')<>1 or (select count(*) from jsonb_array_elements(pg->'blocks') x where x->>'type'='draft-video' and x->>'sourceId'=b->>'sourceId')<>1 then raise exception 'Duplicate private video block' using errcode='22023';end if;
   refs:=refs||jsonb_build_array(jsonb_build_object('pageId',pg->>'id','blockId',b->>'id','videoId',b->>'sourceId'));
  end loop;
 end loop;
 return refs;
end $$;
revoke all on function sb_v11_group_guard.private_video_refs(jsonb) from public,anon,authenticated,service_role;

-- Writes of the newly recognized type cannot move it into legacy/public pages.
-- Lock each newly linked source until document commit. Unchanged stale links
-- may be kept or removed so later removal of an upload never traps the editor.
create function sb_v11_group_guard.validate_private_video_draft()
returns trigger language plpgsql security definer set search_path='' as $$
declare prev jsonb:='[]'::jsonb;next_refs jsonb;ref jsonb;v uuid;
begin
 if TG_TABLE_SCHEMA<>'public' or TG_TABLE_NAME<>'sb_site_pages' then raise exception 'Invalid trigger source';end if;
 if TG_OP='UPDATE' then
  prev:=sb_v11_group_guard.private_video_refs(old.settings_json);
  if jsonb_array_length(prev)>0 and (old.page_type is distinct from 'v11_account_draft' or old.status is distinct from 'draft' or old.slug is distinct from ('v11-account-draft-'||old.owner_id::text) or new.id is distinct from old.id or new.owner_id is distinct from old.owner_id or new.page_type is distinct from old.page_type or new.status is distinct from old.status or new.slug is distinct from old.slug) then raise exception 'Private video scope cannot transfer' using errcode='42501';end if;
 end if;
 next_refs:=sb_v11_group_guard.private_video_refs(new.settings_json);
 if jsonb_array_length(next_refs)>0 and (new.owner_id is null or new.page_type is distinct from 'v11_account_draft' or new.status is distinct from 'draft' or new.slug is distinct from ('v11-account-draft-'||new.owner_id::text) ) then raise exception 'Private video unavailable outside owner draft' using errcode='42501';end if;
 if jsonb_array_length(next_refs)>0 then
  perform 1 from public.sb_profiles p where p.id=new.owner_id and p.account_status='active' and (p.role='admin' or p.admin_level='owner') for share;
  if not found then raise exception 'Private video owner inactive' using errcode='42501';end if;
 end if;
 for ref in select value from jsonb_array_elements(next_refs) order by value->>'videoId',value->>'pageId',value->>'blockId' loop
  if prev @> jsonb_build_array(ref) then continue;end if;
  v:=(ref->>'videoId')::uuid;
  -- Exact predicate in the row-locking statement: PostgreSQL rechecks
  -- it after waiting for concurrent source edits.
  perform 1 from public.sb_movies m where m.id=v and m.owner_id=new.owner_id and not(m.id=any(array['b9ba8709-0e35-41a4-85b8-9ac9bf7517fe','78bb561d-f07a-4aef-acf7-7a786c483e52','7e69d80f-3638-428c-a3af-300d93c3d830','aa8095a4-f7e0-44db-acf2-8a574bda121f','5012fffd-215c-4b2e-8f0b-415322a130cb','18e3e997-2b5a-44b9-8dba-73d8af60c22d','9b6b9247-30db-448c-94a6-8ffea47ba21b','547e7b4c-cc1e-418a-a54a-ffe496e8c342','96f0a890-6072-4b1e-89fc-bf04f062a425','73ae8ec7-063d-4d2e-9b75-cc572085310b','2cf89c8e-764e-4f59-90a3-47e0253da3ac','752b521d-1f3b-4952-a8d0-c4040704e525','6643a40f-139c-44cd-9bee-0b3796856ce3','f60673c0-731c-458f-8d05-e2398242b3c1','2ff7578c-68e9-4cf3-8b9d-29f8560053c2','2a51a07b-c48a-4994-82ad-f35b23722722']::uuid[])) and m.status='draft' and m.source_type='mux'
  and '__sb_v11_owner_upload_v1'=any(m.tags) and not('__sb_v11_private_removed_v1'=any(m.tags))
  and m.video_url=m.mux_playback_url and m.video_url~'^https://stream[.]mux[.]com/[A-Za-z0-9_-]{5,128}[.]m3u8$'
  and m.duration_seconds>0 and m.duration_seconds<=86400 and char_length(m.title) between 1 and 240 and char_length(pg_catalog.btrim(m.title))>0 and m.title!~'[[:cntrl:]]'
  and (m.v11_visibility_intent is null or m.v11_visibility_intent in ('private','public')) for share;
  if not found then raise exception 'Private video unavailable' using errcode='42501';end if;
 end loop;
 return new;
end $$;
revoke all on function sb_v11_group_guard.validate_private_video_draft() from public,anon,authenticated,service_role;
create trigger sb_v11_private_video_draft_insert before insert on public.sb_site_pages for each row when(jsonb_path_exists(new.settings_json,'$.pages[*].blocks[*] ? (@.type == "draft-video")')) execute function sb_v11_group_guard.validate_private_video_draft();
create trigger sb_v11_private_video_draft_update before update of id,settings_json,owner_id,page_type,slug,status on public.sb_site_pages for each row when(jsonb_path_exists(old.settings_json,'$.pages[*].blocks[*] ? (@.type == "draft-video")') or jsonb_path_exists(new.settings_json,'$.pages[*].blocks[*] ? (@.type == "draft-video")')) execute function sb_v11_group_guard.validate_private_video_draft();

-- Owner-only picker. Internal helper is not externally callable. 200 max, fail
-- closed instead of silently omitting a choice. Exact ID reads reveal no source.
create function public.sb_v11_private_video_studio_metadata(p_video uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare a uuid:=auth.uid();rows jsonb;
begin
 if a is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.sb_is_owner() is not true or not exists(select 1 from public.sb_profiles p where p.id=a and p.account_status='active') then raise exception 'Denied' using errcode='42501';end if;
 if p_video is not null then
  select jsonb_build_object('id',m.id,'title',m.title,'privateUpload',true) into rows from public.sb_movies m where m.id=p_video and sb_v11_group_guard.private_video_eligible(a,m.id);
  if rows is null then return jsonb_build_object('ok',true,'available',false);end if;
  return jsonb_build_object('ok',true,'available',true,'video',rows);
 end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',m.id,'title',m.title,'privateUpload',true) order by m.title,m.id),'[]'::jsonb) into rows from (select id,title from public.sb_movies m where m.owner_id=a and sb_v11_group_guard.private_video_eligible(a,m.id) order by m.title,m.id limit 201) m;
 if jsonb_array_length(rows)>200 then raise exception 'Private video selection limit' using errcode='22023';end if;
 return jsonb_build_object('ok',true,'choices',rows);
end $$;
revoke all on function public.sb_v11_private_video_studio_metadata(uuid) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_private_video_studio_metadata(uuid) to authenticated;

-- Service-only data behind the existing Edge active owner authentication. Exact
-- site/id/revision/page/block; the caller never provides a video ID to this RPC.
create function public.sb_v11_read_saved_private_video(p_owner uuid,p_site uuid,p_revision bigint,p_page uuid,p_block uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare d jsonb;refs jsonb;v uuid;r jsonb;
begin
 if p_owner is null or p_site is null or p_revision is null or p_revision<1 or p_page is null or p_block is null or not exists(select 1 from public.sb_profiles p where p.id=p_owner and p.account_status='active' and (p.role='admin' or p.admin_level='owner')) then return null;end if;
 select settings_json into d from public.sb_site_pages s where s.id=p_site and s.owner_id=p_owner and s.v11_revision=p_revision and s.page_type='v11_account_draft' and s.status='draft' and s.slug='v11-account-draft-'||p_owner::text;
 if not found then return null;end if;
 refs:=sb_v11_group_guard.private_video_refs(d);
 select (x->>'videoId')::uuid into v from jsonb_array_elements(refs) x where x->>'pageId'=p_page::text and x->>'blockId'=p_block::text;
 if not found or not sb_v11_group_guard.private_video_eligible(p_owner,v) then return null;end if;
 select jsonb_build_object('id',m.id,'title',m.title,'privateUpload',true) into r from public.sb_movies m where m.id=v and m.owner_id=p_owner;
 return r;
end $$;
revoke all on function public.sb_v11_read_saved_private_video(uuid,uuid,bigint,uuid,uuid) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_read_saved_private_video(uuid,uuid,bigint,uuid,uuid) to service_role;

-- Older immutable release builder does not know draft-video. Until a dedicated
-- manifest capture is verified, even direct candidate inserts/updates fail closed.
create function sb_v11_group_guard.hold_private_video_release()
returns trigger language plpgsql security definer set search_path='' as $$
begin
 if TG_TABLE_SCHEMA<>'public' or TG_TABLE_NAME<>'sb_v11_release_candidates' then raise exception 'Invalid trigger source';end if;
 raise exception 'Private video release capture not connected' using errcode='42501';
end $$;
revoke all on function sb_v11_group_guard.hold_private_video_release() from public,anon,authenticated,service_role;
create trigger sb_v11_private_video_release_hold_insert before insert on public.sb_v11_release_candidates for each row when(jsonb_path_exists(new.snapshot,'$.pages[*].blocks[*] ? (@.type == "draft-video")')) execute function sb_v11_group_guard.hold_private_video_release();
create trigger sb_v11_private_video_release_hold_update before update of snapshot on public.sb_v11_release_candidates for each row when(jsonb_path_exists(new.snapshot,'$.pages[*].blocks[*] ? (@.type == "draft-video")')) execute function sb_v11_group_guard.hold_private_video_release();
