-- SB732 LOCAL VERIFIED CANDIDATE ONLY. Requires independent approval for exact schema/trigger changes.
-- No media, account, V7, billing, public access or source-row data mutation.
begin;
do $$begin
 if (select md5(pg_get_constraintdef(c.oid)) from pg_constraint c where c.conrelid='public.sb_v11_release_candidates'::regclass and c.conname='sb_v11_release_manifest_shape_v5') is distinct from 'a78a57e51125759015f1c016c532f8c5'
 or not (select relrowsecurity from pg_class where oid='public.sb_v11_release_candidates'::regclass)
 or has_table_privilege('anon','public.sb_v11_release_candidates','SELECT') or has_table_privilege('authenticated','public.sb_v11_release_candidates','SELECT') or has_table_privilege('service_role','public.sb_v11_release_candidates','SELECT')
 or (select count(*) from pg_trigger where tgrelid='public.sb_v11_release_candidates'::regclass and not tgisinternal and tgenabled='O')<>10
 or (select count(*) from pg_trigger where tgrelid='public.sb_v11_release_candidates'::regclass and not tgisinternal)<>10 then raise exception 'Existing candidate table/role/trigger contract changed';end if;
end$$;
-- Component: private-studio-mixed-capture-projection727.sql
-- SB727 LOCAL preparation only. Internal exact typed supplement to future immutable private capture.
-- Existing release_candidates constraint, frozen manifests, capture hold and public publish remain unchanged.
do $$begin
 if md5(pg_get_functiondef('sb_v11_external_private.studio_mixed_rights_review(uuid,bigint,text)'::regprocedure)) is distinct from 'c56d13efca6c9603e026e77771917fd9'
 or md5(pg_get_functiondef('sb_v11_external_private.studio_mixed_summary(uuid,bigint)'::regprocedure)) is distinct from '3cac520af10ef46d92be11a2af4a6383'
 or md5(pg_get_functiondef('sb_v11_external_private.studio_mixed_binding(text,uuid,uuid,uuid,bigint,text,bigint,text,bigint,uuid,boolean)'::regprocedure)) is distinct from '335885c84fdc6217b19ac18c6812a518'
 or md5(pg_get_functiondef('sb_v11_external_private.mixed_group_queue(text,text,uuid,text,bigint,integer,jsonb,boolean)'::regprocedure)) is distinct from 'a47dc756dfaf3a9ea26e37d070d868ec'
 or md5(pg_get_functiondef('sb_v11_external_private.hold_studio_mixed_capture()'::regprocedure)) is distinct from 'be4b31c1ef133127cd74ad809b407954' then raise exception 'Exact capture readiness dependencies changed';end if;
end$$;
create function sb_v11_external_private.project_studio_mixed_capture(p_site uuid,p_revision bigint,p_review_stamp text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid();review jsonb;again jsonb;site jsonb;site_summary jsonb;row jsonb;binding jsonb;queue jsonb;item jsonb;labels jsonb;label jsonb;refs jsonb;ref jsonb;placements jsonb:='[]'::jsonb;body jsonb;count_items int:=0;pos int;
begin
 if p_site is null or p_revision is null or p_revision not between 1 and 9007199254740990 or p_review_stamp is null or p_review_stamp!~'^[a-f0-9]{64}$' or current_setting('transaction_isolation')<>'read committed' then raise exception 'Invalid mixed capture projection' using errcode='22023';end if;
 -- Existing authenticated-owner/session/site checks and exact 11->23->713 locks plus source/rights row locks.
 review:=sb_v11_external_private.studio_mixed_rights_review(p_site,p_revision,p_review_stamp);
 if review is null or review->>'ok' is distinct from 'true' or review->>'state' is distinct from 'current' or review->>'reviewStamp' is distinct from p_review_stamp or review->'publishEnabled' is distinct from 'false'::jsonb then raise exception 'Mixed review changed; capture is held' using errcode='42501';end if;
 site_summary:=sb_v11_external_private.studio_mixed_summary(p_site,p_revision);
 if site_summary is null or site_summary->>'ok' is distinct from 'true' or jsonb_typeof(site_summary->'bindings') is distinct from 'array' or jsonb_array_length(site_summary->'bindings') not between 1 and 32 or jsonb_array_length(site_summary->'bindings')<>jsonb_array_length(review->'placements') then raise exception 'Mixed placement unavailable' using errcode='42501';end if;
 select x.settings_json into site from public.sb_site_pages x where x.id=p_site and x.owner_id=a and x.v11_revision=p_revision and x.page_type='v11_account_draft' and x.status='draft' for share;
 if not found or jsonb_typeof(site) is distinct from 'object' or octet_length(site::text)>180000 then raise exception 'Site changed' using errcode='42501';end if;
 for row in select value from jsonb_array_elements(site_summary->'bindings') loop
  if row->>'designCurrent' is distinct from 'true' or row->>'placementPresent' is distinct from 'true' then raise exception 'Mixed placement needs review' using errcode='42501';end if;
  binding:=sb_v11_external_private.studio_mixed_binding('read',p_site,(row->>'pageId')::uuid,(row->>'blockId')::uuid,p_revision,null,null,null,null,null,false);
  if binding is null or binding->>'status' is distinct from 'bound' or binding->'bindingRevision' is distinct from row->'bindingRevision' then raise exception 'Mixed placement changed' using errcode='42501';end if;
  queue:=sb_v11_external_private.studio_mixed_binding('queue',p_site,(row->>'pageId')::uuid,(row->>'blockId')::uuid,p_revision,binding->>'siteStamp',(row->>'bindingRevision')::bigint,null,null,null,true);
  if queue is null or queue->>'ok' is distinct from 'true' or queue->'queue'->>'ok' is distinct from 'true' or jsonb_typeof(queue->'queue'->'entries') is distinct from 'array' or queue->'queue'->>'scope' is distinct from binding->'candidate'->>'scope' or queue->'queue'->'revision' is distinct from binding->'candidate'->'revision' or queue->'queue'->'groupId' is distinct from binding->'candidate'->'groupId' or queue->'queue'->'kind' is distinct from binding->'candidate'->'kind' then raise exception 'Mixed queue changed' using errcode='42501';end if;
  if (select count(*) from jsonb_array_elements(review->'placements') v where v->'pageId'=row->'pageId' and v->'blockId'=row->'blockId' and v->'bindingRevision'=row->'bindingRevision' and v->>'state'='current')<>1 then raise exception 'Mixed review placement changed' using errcode='42501';end if;
  select v->'entries' into labels from jsonb_array_elements(review->'placements') v where v->'pageId'=row->'pageId' and v->'blockId'=row->'blockId';
  if jsonb_typeof(labels) is distinct from 'array' or jsonb_array_length(labels)<>jsonb_array_length(queue->'queue'->'entries') or jsonb_array_length(labels) not between 1 and 200 then raise exception 'Mixed source review changed' using errcode='42501';end if;
  count_items:=count_items+jsonb_array_length(labels);if count_items>400 then raise exception 'Mixed projection limit' using errcode='22023';end if;
  pos:=0;refs:='[]'::jsonb;
  for item in select value from jsonb_array_elements(queue->'queue'->'entries') loop
   label:=labels->pos;
   if label->>'title' is distinct from item->>'title' or label->>'kind' is distinct from item->>'kind' or label->'position' is distinct from to_jsonb(pos) then raise exception 'Mixed order changed' using errcode='42501';end if;
   if item->>'kind'='video' then
    if (select count(*) from jsonb_object_keys(item))<>5 or not(item?'id' and item?'stamp' and item?'privateUpload' and item?'title' and item?'kind') or coalesce(item->>'stamp','')!~'^[a-f0-9]{64}$' or jsonb_typeof(item->'privateUpload') is distinct from 'boolean' then raise exception 'Invalid typed native reference' using errcode='42501';end if;
    ref:=jsonb_build_object('kind','video','id',item->'id','stamp',item->'stamp','privateUpload',item->'privateUpload');
   elsif item->>'kind'='external' then
    if (select count(*) from jsonb_object_keys(item))<>6 or not(item?'id' and item?'sourceRevision' and item?'assignmentRevision' and item?'title' and item?'provider' and item?'kind') or item->>'provider' not in('youtube','vimeo') or (item->>'sourceRevision')::bigint not between 1 and 9007199254740990 or (item->>'assignmentRevision')::bigint not between 1 and 9007199254740990 then raise exception 'Invalid typed link reference' using errcode='42501';end if;
    ref:=jsonb_build_object('kind','external','id',item->'id','sourceRevision',item->'sourceRevision','assignmentRevision',item->'assignmentRevision');
   else raise exception 'Mixed source unavailable' using errcode='42501';end if;
   if coalesce(ref->>'id','')!~'^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$' then raise exception 'Invalid typed reference' using errcode='42501';end if;
   if exists(select 1 from jsonb_array_elements(refs) v where v->'ref'->'id'=ref->'id' and v->'ref'->'kind'=ref->'kind') then raise exception 'Duplicate typed reference' using errcode='42501';end if;
   -- Frozen label/intent is historical evidence only; actual access ALWAYS private/held.
   refs:=refs||jsonb_build_array(jsonb_build_object('ref',ref,'position',pos,'title',label->'title','reviewAudience',label->'audience','requestedVisibility',label->'requestedVisibility','rightsState',label->'rightsState','hold',label->'hold','audience','owner-only'));
   pos:=pos+1;
  end loop;
  placements:=placements||jsonb_build_array(jsonb_build_object('pageId',row->'pageId','blockId',row->'blockId','bindingRevision',row->'bindingRevision','siteStamp',binding->'siteStamp','kind',queue->'queue'->'kind','groupId',queue->'queue'->'groupId','groupScope',queue->'queue'->'scope','groupRevision',queue->'queue'->'revision','entries',refs));
 end loop;
 again:=sb_v11_external_private.studio_mixed_rights_review(p_site,p_revision,p_review_stamp);
 if again is distinct from review then raise exception 'Mixed rights review changed' using errcode='42501';end if;
 body:=jsonb_build_object('version',1,'scope','mixed-bindings-only','siteId',p_site,'siteRevision',p_revision,'designSha',encode(sha256(convert_to(site::text,'UTF8')),'hex'),'reviewStamp',p_review_stamp,'audience','owner-only','publication','held','placements',placements);
 if octet_length(body::text)>180000 then raise exception 'Mixed projection limit' using errcode='22023';end if;
 return jsonb_build_object('manifest',body,'manifestKey',encode(sha256(convert_to(body::text,'UTF8')),'hex'));
end$$;
-- It is not a public API. Future exact capture may invoke internally, only after separate review.
revoke all on function sb_v11_external_private.project_studio_mixed_capture(uuid,bigint,text) from public,anon,authenticated,service_role;
-- Component: private-studio-mixed-capture-combine727.sql
-- LOCAL ONLY: canonical version-2 preparation from existing v1 manifest and exact mixed supplement.
-- Existing storage constraints/validation/capture and readers remain unchanged. Never pass this to production capture yet.
create function sb_v11_external_private.combine_studio_mixed_capture(p_snapshot jsonb,p_native jsonb,p_mixed jsonb)
returns jsonb language plpgsql immutable security invoker set search_path='' as $$
declare m jsonb;legacy jsonb;placement jsonb;entry jsonb;native_title jsonb;native_refs jsonb;kind text;op jsonb;body jsonb;pos int;n int:=0;pg jsonb;b jsonb;total_blocks int:=0;expected_kind text;
begin
 if jsonb_typeof(p_snapshot) is distinct from 'object' or octet_length(p_snapshot::text)>180000 or jsonb_typeof(p_snapshot->'pages') is distinct from 'array' or jsonb_array_length(p_snapshot->'pages') not between 1 and 12 then return null;end if;
 if jsonb_typeof(p_native) is distinct from 'object' or (select count(*) from jsonb_object_keys(p_native))<>2 or p_native->'version' is distinct from '1'::jsonb or jsonb_typeof(p_native->'groups') is distinct from 'array' or octet_length(p_native::text)>180000 then return null;end if;
 if jsonb_typeof(p_mixed) is distinct from 'object' or (select count(*) from jsonb_object_keys(p_mixed))<>2 or jsonb_typeof(p_mixed->'manifest') is distinct from 'object' then return null;end if;
 m:=p_mixed->'manifest';
 if p_mixed->>'manifestKey' is distinct from encode(sha256(convert_to(m::text,'UTF8')),'hex') or m->'version' is distinct from '1'::jsonb or m->>'scope' is distinct from 'mixed-bindings-only' or m->>'audience' is distinct from 'owner-only' or m->>'publication' is distinct from 'held' or m->>'designSha' is distinct from encode(sha256(convert_to(p_snapshot::text,'UTF8')),'hex') or jsonb_typeof(m->'placements') is distinct from 'array' or jsonb_array_length(m->'placements') not between 1 and 32 then return null;end if;
 if (select count(distinct (v->>'pageId',v->>'blockId')) from jsonb_array_elements(m->'placements') v)<>jsonb_array_length(m->'placements') then return null;end if;
 if (select count(distinct (v->>'pageId',v->>'blockId')) from jsonb_array_elements(p_native->'groups') v)<>jsonb_array_length(p_native->'groups') then return null;end if;
 -- Every native manifest group must correspond to an exact supported saved design block, including unmixed groups.
 for pg in select value from jsonb_array_elements(p_snapshot->'pages') loop
  if jsonb_typeof(pg) is distinct from 'object' then return null;end if;
  if not (pg?'blocks') then continue;end if;
  if jsonb_typeof(pg->'blocks') is distinct from 'array' or jsonb_array_length(pg->'blocks')>100 then return null;end if;
  for b in select value from jsonb_array_elements(pg->'blocks') loop
   if jsonb_typeof(b) is distinct from 'object' then return null;end if;
   expected_kind:=case b->>'type' when 'draft-playlist' then 'private-playlist' when 'draft-video' then 'private-video' when 'draft-channel' then 'channel' when 'draft-collection' then 'collection' when 'video' then 'video' when 'playlist' then 'playlist' when 'channel' then 'existing-channel' when 'collection' then 'existing-collection' else null end;
   if expected_kind is null then continue;end if;
   if pg->>'mode' is distinct from 'video' or coalesce(pg->>'id','')!~'^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$' or coalesce(b->>'id','')!~'^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$' or coalesce(b->>'sourceId','')!~'^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$' then return null;end if;
   if (select count(*) from jsonb_array_elements(p_native->'groups') v where v->'pageId'=pg->'id' and v->'blockId'=b->'id' and v->'groupId'=b->'sourceId' and v->>'kind'=expected_kind)<>1 then return null;end if;
   total_blocks:=total_blocks+1;
  end loop;
 end loop;
 if total_blocks<>jsonb_array_length(p_native->'groups') then return null;end if;
 for placement in select value from jsonb_array_elements(m->'placements') loop
  kind:=case placement->>'kind' when 'playlist' then 'private-playlist' when 'channel' then 'channel' when 'collection' then 'collection' else null end;
  if kind is null then return null;end if;
  select v into legacy from jsonb_array_elements(p_native->'groups') v where v->'pageId'=placement->'pageId' and v->'blockId'=placement->'blockId' and v->'groupId'=placement->'groupId' and v->>'kind'=kind;
  if not found or jsonb_typeof(legacy->'titles') is distinct from 'array' or jsonb_typeof(placement->'entries') is distinct from 'array' then return null;end if;
  if not exists(select 1 from jsonb_array_elements(p_snapshot->'pages') pp cross join lateral jsonb_array_elements(case when jsonb_typeof(pp->'blocks')='array' then pp->'blocks' else '[]'::jsonb end) bb where pp->'id'=placement->'pageId' and pp->>'mode'='video' and bb->'id'=placement->'blockId' and bb->>'type'='draft-'||(placement->>'kind') and bb->'sourceId'=placement->'groupId') then return null;end if;
  if jsonb_array_length(placement->'entries') not between 1 and 200 then return null;end if;
  n:=n+jsonb_array_length(placement->'entries');if n>400 then return null;end if;
  native_refs:=coalesce((select jsonb_agg(v->'ref'->'id') from jsonb_array_elements(placement->'entries') v where v->'ref'->>'kind'='video'),'[]'::jsonb);
  if jsonb_array_length(native_refs)<>jsonb_array_length(legacy->'titles') or (select count(distinct v->>'titleId') from jsonb_array_elements(legacy->'titles') v)<>jsonb_array_length(legacy->'titles') or (select count(distinct v) from jsonb_array_elements(native_refs) v)<>jsonb_array_length(native_refs) then return null;end if;
  pos:=0;
  for entry in select value from jsonb_array_elements(placement->'entries') loop
   if jsonb_typeof(entry) is distinct from 'object' or (select count(*) from jsonb_object_keys(entry))<>8 or jsonb_typeof(entry->'title') is distinct from 'string' or coalesce(entry->>'requestedVisibility','') not in('private','public','unrecorded') or entry->'position' is distinct from to_jsonb(pos) or entry->>'audience' is distinct from 'owner-only' or jsonb_typeof(entry->'ref') is distinct from 'object' or coalesce(entry->'ref'->>'id','')!~'^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$' then return null;end if;
   if entry->'ref'->>'kind'='video' then
    select v into native_title from jsonb_array_elements(legacy->'titles') v where v->'titleId'=entry->'ref'->'id';
    if not found or jsonb_typeof(native_title->'privateUpload') is distinct from 'boolean' or native_title->'title' is distinct from entry->'title' or native_title->'privateUpload' is distinct from entry->'ref'->'privateUpload' then return null;end if;
    if native_title->>'audienceIntent' is distinct from entry->>'requestedVisibility' then
     if not (entry->>'requestedVisibility'='unrecorded' and (native_title->>'audienceIntent' is null or (native_title->'privateUpload'='true'::jsonb and native_title->>'audienceIntent'='private'))) then return null;end if;
    end if;
   elsif entry->'ref'->>'kind'='external' then
    if entry->>'rightsState' is distinct from 'private-link-only' or entry->>'requestedVisibility' is distinct from 'private' or entry->>'hold' is distinct from 'private-external-link' then return null;end if;
   else return null;end if;
   pos:=pos+1;
  end loop;
 end loop;
 -- Retain exact v1 native manifest and V2 supplement; only new reader explicitly interpreting both can inspect future V2.
 body:=jsonb_build_object('version',2,'groups',p_native->'groups','mixed',m,'mixedManifestKey',p_mixed->'manifestKey','audience','owner-only','publication','held');
 if octet_length(body::text)>180000 then return null;end if;
 return jsonb_build_object('manifest',body,'manifestKey',encode(sha256(convert_to(body::text,'UTF8')),'hex'));
end$$;
revoke all on function sb_v11_external_private.combine_studio_mixed_capture(jsonb,jsonb,jsonb) from public,anon,authenticated,service_role;
-- Component: private-studio-native-capture-lock727.sql
-- LOCAL ONLY. Lock all native groups/rows before building the exact V1 projection for V2.
-- No new API, stored candidate, or permission widening; caller must already own current mixed review locks.
do $$begin
 if md5(pg_get_functiondef('sb_v11_group_guard.build_release_manifest(uuid,jsonb)'::regprocedure)) is distinct from 'b46fc3fb1237bca3c468fac24c614f1b'
 or md5(pg_get_functiondef('sb_v11_group_guard.mixed_playlist_snapshot(uuid,uuid)'::regprocedure)) is distinct from '1a1bf32adff14ccbfff40453ceb3af23'
 or md5(pg_get_functiondef('sb_v11_group_guard.private_video_eligible(uuid,uuid)'::regprocedure)) is distinct from 'ecc64a812fccd6c0bbdf60870c5a7503'
 or md5(pg_get_functiondef('sb_v11_group_guard.lock_direct_release_sources(uuid,jsonb)'::regprocedure)) is distinct from '10eb4cd119df25a8b1fa50d77b867d0f' then raise exception 'Native capture dependencies changed';end if;
end$$;
create function sb_v11_external_private.lock_studio_native_capture(p_owner uuid,p_draft jsonb,p_initial jsonb)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare g record;d record;parent uuid;k text;native jsonb;ids uuid[];n int:=0;locked_count int;v uuid;
begin
 if p_owner is null or p_owner is distinct from auth.uid() or current_setting('transaction_isolation')<>'read committed'
 or jsonb_typeof(p_initial) is distinct from 'object' or p_initial->'version' is distinct from '1'::jsonb or jsonb_typeof(p_initial->'groups') is distinct from 'array' or jsonb_array_length(p_initial->'groups')>120 or octet_length(p_initial::text)>180000
 or p_initial is distinct from sb_v11_group_guard.build_release_manifest(p_owner,p_draft) then return null;end if;
 -- Existing order: owner 11,23,713. Parent FOR UPDATE locks fence new FK references;
 -- per-parent member locks also fence reorder/delete and unchanged FK updates.
 perform pg_advisory_xact_lock(hashtextextended(p_owner::text,11));
 perform pg_advisory_xact_lock(hashtextextended(p_owner::text,23));
 perform pg_advisory_xact_lock(hashtextextended(p_owner::text,713));
 for g in select distinct x->>'kind' kind,(x->>'groupId')::uuid id from jsonb_array_elements(p_initial->'groups') x order by 1,2 loop
  if g.kind='private-playlist' then
   select x.* into d from public.sb_v11_private_playlist_drafts x where x.id=g.id and x.owner_id=p_owner for update;
   if not found then return null;end if;
   if d.legacy_playlist_id is not null then
    perform 1 from public.sb_playlists x where x.id=d.legacy_playlist_id and x.owner_id=p_owner and x.is_public=false for update;
    if not found then return null;end if;
    perform 1 from public.sb_playlist_movies x where x.playlist_id=d.legacy_playlist_id order by x.movie_id limit 51 for share;
    get diagnostics locked_count=row_count;
    if locked_count>50 then return null;end if;
   end if;
  elsif g.kind='playlist' then
   perform 1 from public.sb_playlists x where x.id=g.id and x.owner_id=p_owner for update;
   if not found then return null;end if;
   perform 1 from public.sb_playlist_movies x where x.playlist_id=g.id order by x.movie_id limit 201 for share;
   get diagnostics locked_count=row_count;if locked_count>200 then return null;end if;
  elsif g.kind='existing-collection' then
   perform 1 from public.sb_collections x where x.id=g.id and x.created_by=p_owner for update;
   if not found then return null;end if;
   perform 1 from public.sb_collection_movies x where x.collection_id=g.id order by x.movie_id limit 201 for share;
   get diagnostics locked_count=row_count;if locked_count>200 then return null;end if;
  elsif g.kind='existing-channel' then
   perform 1 from public.sb_channels x where x.id=g.id and x.owner_id=p_owner for update;
   if not found then return null;end if;
   -- Include currently unpublished rows; otherwise status edits could add a phantom to capture.
   perform 1 from public.sb_movies x where x.channel_id=g.id order by x.id limit 201 for share;
   get diagnostics locked_count=row_count;if locked_count>200 then return null;end if;
  elsif g.kind in('channel','collection') then
   perform 1 from public.sb_v11_creator_groups x where x.id=g.id and x.owner_id=p_owner and x.kind=g.kind for update;
   if not found then return null;end if;
   perform 1 from public.sb_v11_creator_group_titles x where x.group_id=g.id and x.owner_id=p_owner order by x.movie_id limit 101 for share;
   get diagnostics locked_count=row_count;if locked_count>100 then return null;end if;
  elsif g.kind not in('video','private-video') then return null;
  end if;
 end loop;
 -- Lock all exact V1 movie rows regardless of being mixed, private or legacy.
 select coalesce(array_agg(distinct (t->>'titleId')::uuid order by (t->>'titleId')::uuid),array[]::uuid[]) into ids
 from jsonb_array_elements(p_initial->'groups') grp cross join lateral jsonb_array_elements(grp->'titles') t;
 if cardinality(ids)>400 then return null;end if;
 foreach v in array ids loop
  perform 1 from public.sb_movies x where x.id=v and x.owner_id=p_owner for share;
  if not found then return null;end if;
 end loop;
 if not sb_v11_group_guard.lock_direct_release_sources(p_owner,p_draft) then return null;end if;
 -- A separate volatile SQL statement sees any committed changes after a contended row lock.
 native:=sb_v11_group_guard.build_release_manifest(p_owner,p_draft);
 if native is distinct from p_initial then return null;end if;
 return native;
end$$;
revoke all on function sb_v11_external_private.lock_studio_native_capture(uuid,jsonb,jsonb) from public,anon,authenticated,service_role;
-- Component: private-studio-mixed-capture-prepare727.sql
-- LOCAL ONLY. Internal caller-authenticated V2 preparation; never a public RPC.
-- No insertion, grant, candidate table/constraint/hold change, or publish.
create function sb_v11_external_private.prepare_studio_mixed_capture(p_site uuid,p_revision bigint,p_review_stamp text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid();mixed jsonb;native jsonb;draft jsonb;combined jsonb;again jsonb;
begin
 if a is null or p_site is null or p_revision is null or p_revision not between 1 and 9007199254740990 or p_review_stamp is null or p_review_stamp!~'^[a-f0-9]{64}$' or current_setting('transaction_isolation')<>'read committed' then raise exception 'Invalid capture scope' using errcode='22023';end if;
 -- This existing projection performs full current auth, owner/profile, session,
 -- saved site, review, typed order and source/rights locks before returning.
 mixed:=sb_v11_external_private.project_studio_mixed_capture(p_site,p_revision,p_review_stamp);
 select x.settings_json into draft from public.sb_site_pages x where x.id=p_site and x.owner_id=a and x.v11_revision=p_revision and x.page_type='v11_account_draft' and x.status='draft' and x.slug='v11-account-draft-'||a::text for share;
 if not found or jsonb_typeof(draft) is distinct from 'object' or jsonb_typeof(draft->'design') is distinct from 'object' or jsonb_typeof(draft->'pages') is distinct from 'array' or jsonb_array_length(draft->'pages') not between 1 and 12 or octet_length(draft::text)>180000 then raise exception 'Saved site changed' using errcode='42501';end if;
 native:=sb_v11_group_guard.build_release_manifest(a,draft);
 native:=sb_v11_external_private.lock_studio_native_capture(a,draft,native);
 if native is null then raise exception 'Native content changed; capture held' using errcode='42501';end if;
 combined:=sb_v11_external_private.combine_studio_mixed_capture(draft,native,mixed);
 if combined is null then raise exception 'Exact mixed capture unavailable' using errcode='42501';end if;
 again:=sb_v11_external_private.project_studio_mixed_capture(p_site,p_revision,p_review_stamp);
 if again is distinct from mixed or sb_v11_group_guard.build_release_manifest(a,draft) is distinct from native then raise exception 'Capture changed; reopen review' using errcode='42501';end if;
 return combined;
end$$;
revoke all on function sb_v11_external_private.prepare_studio_mixed_capture(uuid,bigint,text) from public,anon,authenticated,service_role;
-- Component: private-studio-mixed-frozen-labels729.sql
-- LOCAL ONLY future V2 immutable display projection. No read grants or existing reader changes.
-- Never infer current rights, playable access, or public entitlement from historic labels.
create function sb_v11_external_private.project_frozen_mixed_labels(p_snapshot jsonb,p_manifest jsonb,p_key text)
returns jsonb language plpgsql immutable security invoker set search_path='' as $$
declare validated jsonb;g jsonb;placement jsonb;e jsonb;native jsonb;groups jsonb:='[]'::jsonb;entries jsonb;expected text;pos int;n int:=0;
begin
 if jsonb_typeof(p_manifest) is distinct from 'object' or p_manifest->'version' is distinct from '2'::jsonb
 or p_manifest->>'audience' is distinct from 'owner-only' or p_manifest->>'publication' is distinct from 'held'
 or p_key is null or p_key!~'^[a-f0-9]{64}$' or p_key is distinct from encode(sha256(convert_to(p_manifest::text,'UTF8')),'hex')
 or octet_length(p_manifest::text)>180000 then return null;end if;
 validated:=sb_v11_external_private.combine_studio_mixed_capture(p_snapshot,jsonb_build_object('version',1,'groups',p_manifest->'groups'),jsonb_build_object('manifest',p_manifest->'mixed','manifestKey',p_manifest->'mixedManifestKey'));
 if validated is null or validated->'manifest' is distinct from p_manifest or validated->>'manifestKey' is distinct from p_key then return null;end if;
 for g in select value from jsonb_array_elements(p_manifest->'groups') loop
  placement:=null;
  if jsonb_typeof(g->'name') is distinct from 'string' or length(g->>'name') not between 1 and 240 or g->>'name'~'[[:cntrl:]]' or jsonb_typeof(g->'titles') is distinct from 'array' then return null;end if;
  select p into placement from jsonb_array_elements(p_manifest->'mixed'->'placements') p where p->'pageId'=g->'pageId' and p->'blockId'=g->'blockId';
  entries:='[]'::jsonb;pos:=0;
  if found then
   for e in select value from jsonb_array_elements(placement->'entries') loop
    if jsonb_typeof(e->'title') is distinct from 'string' or length(e->>'title') not between 1 and 240 or e->>'title'~'[[:cntrl:]]'
     or e->'position' is distinct from to_jsonb(pos) or coalesce(e->>'rightsState','') not in('not-recorded','current-declaration','withdrawn','source-changed','not-eligible','private-link-only')
     or coalesce(e->>'hold','') not in('private-external-link','private-native','separate-public-proof-required','audience-unrecorded') then return null;end if;
    entries:=entries||jsonb_build_array(jsonb_build_object('position',pos,'kind',e->'ref'->>'kind','title',e->'title','audience','owner-only','requestedVisibility',e->'requestedVisibility','historicalRightsState',e->'rightsState','hold',e->'hold'));
    pos:=pos+1;
   end loop;
  else
   for native in select value from jsonb_array_elements(g->'titles') loop
    if jsonb_typeof(native->'title') is distinct from 'string' or length(native->>'title') not between 1 and 240 or native->>'title'~'[[:cntrl:]]' or jsonb_typeof(native->'privateUpload') is distinct from 'boolean' or (native->>'audienceIntent' is not null and native->>'audienceIntent' not in('private','public')) then return null;end if;
    entries:=entries||jsonb_build_array(jsonb_build_object('position',pos,'kind','video','title',native->'title','audience','owner-only','requestedVisibility',coalesce(native->>'audienceIntent','unrecorded'),'historicalRightsState','not-captured','hold','private-native'));
    pos:=pos+1;
   end loop;
  end if;
  n:=n+pos;if n>800 then return null;end if;
  groups:=groups||jsonb_build_array(jsonb_build_object('kind',g->'kind','name',g->'name','mixed',placement is not null,'entries',entries));
 end loop;
 return jsonb_build_object('version',2,'captured',true,'audience','owner-only','publication','held','publishEnabled',false,'historicalOnly',true,'groups',groups);
end$$;
revoke all on function sb_v11_external_private.project_frozen_mixed_labels(jsonb,jsonb,text) from public,anon,authenticated,service_role;
-- Component: private-studio-mixed-candidate-storage729.sql
-- SB729 LOCAL ONLY. Do not apply against actual database until independent approval and all consumers/browser checks.
do $$begin
if (select md5(pg_get_functiondef(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname='sb_v11_capture_release_candidate') is distinct from '4ae09de884aca4fa4f877d30afe7bfbe' then raise exception 'Existing candidate contract changed: sb_v11_capture_release_candidate';end if;
if (select md5(pg_get_functiondef(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname='sb_v11_check_release_candidate') is distinct from '3e9b2e4a1a7c71b7e13ddb8fc631f850' then raise exception 'Existing candidate contract changed: sb_v11_check_release_candidate';end if;
if (select md5(pg_get_functiondef(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname='sb_v11_discard_release_candidate') is distinct from '3212ed839941c724e1a431ed26e94e33' then raise exception 'Existing candidate contract changed: sb_v11_discard_release_candidate';end if;
if (select md5(pg_get_functiondef(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname='sb_v11_restore_design_preflight') is distinct from '7b1edf6a12dfd8fa5637c2d1e47ef717' then raise exception 'Existing candidate contract changed: sb_v11_restore_design_preflight';end if;
if (select md5(pg_get_functiondef(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname='sb_v11_saved_release_draft') is distinct from 'e210fae6f3a98f119c01a3fc8e3d4efb' then raise exception 'Existing candidate contract changed: sb_v11_saved_release_draft';end if;
if (select md5(pg_get_functiondef(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='sb_v11_group_guard' and p.proname='hold_private_video_release') is distinct from 'd211d7f6125efb4d320a18423f5a2de7' then raise exception 'Existing candidate contract changed: hold_private_video_release';end if;
if (select md5(pg_get_functiondef(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='sb_v11_group_guard' and p.proname='pristine_retired_dependency_guard') is distinct from '170fabde68aa0293dbaf66d8f02c6e92' then raise exception 'Existing candidate contract changed: pristine_retired_dependency_guard';end if;
if (select md5(pg_get_functiondef(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='sb_v11_group_guard' and p.proname='sync_mixed_playlist_frozen_release') is distinct from '400dbe2edd85d6daaeeca0842c52efd7' then raise exception 'Existing candidate contract changed: sync_mixed_playlist_frozen_release';end if;
if (select md5(pg_get_functiondef(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='sb_v11_group_guard' and p.proname='sync_release') is distinct from '17f1b63bf1d98c7b866a862fe0a7ce9b' then raise exception 'Existing candidate contract changed: sync_release';end if;
if (select md5(pg_get_functiondef(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='sb_v11_group_guard' and p.proname='validate_frozen_release') is distinct from '2f2d667c3e94d3237220777e0f592ed7' then raise exception 'Existing candidate contract changed: validate_frozen_release';end if;
if (select md5(pg_get_functiondef(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='sb_v11_external_private' and p.proname='hold_studio_mixed_capture') is distinct from 'be4b31c1ef133127cd74ad809b407954' then raise exception 'Existing candidate contract changed: hold_studio_mixed_capture';end if;
end$$;
alter table public.sb_v11_release_candidates add constraint sb_v11_release_manifest_shape_v6 check((((((group_manifest IS NULL) AND (group_manifest_key = 'legacy-empty'::text) AND (NOT jsonb_path_exists(snapshot, '$."pages"[*]."blocks"[*]?(((@."type" == "draft-channel" || @."type" == "draft-collection") || @."type" == "draft-playlist") || @."type" == "draft-video")'::jsonpath))) OR ((group_manifest IS NOT NULL) AND (jsonb_typeof(group_manifest) = 'object'::text) AND ((group_manifest -> 'version'::text) = '1'::jsonb) AND (jsonb_typeof((group_manifest -> 'groups'::text)) = 'array'::text) AND (octet_length((group_manifest)::text) <= 180000) AND (((jsonb_array_length((group_manifest -> 'groups'::text)) = 0) AND (group_manifest_key = 'legacy-empty'::text) AND (NOT jsonb_path_exists(snapshot, '$."pages"[*]."blocks"[*]?(((@."type" == "draft-channel" || @."type" == "draft-collection") || @."type" == "draft-playlist") || @."type" == "draft-video")'::jsonpath))) OR ((jsonb_array_length((group_manifest -> 'groups'::text)) > 0) AND (group_manifest_key ~ '^[0-9a-f]{64}$'::text) AND jsonb_path_exists(snapshot, '$."pages"[*]."blocks"[*]?(((((((@."type" == "draft-channel" || @."type" == "draft-collection") || @."type" == "draft-playlist") || @."type" == "draft-video") || @."type" == "video") || @."type" == "playlist") || @."type" == "channel") || @."type" == "collection")'::jsonpath))))))) or ((
 jsonb_typeof(group_manifest)='object' and group_manifest->'version'='2'::jsonb and jsonb_typeof(group_manifest->'groups')='array'
 and group_manifest->>'audience'='owner-only' and group_manifest->>'publication'='held'
 and jsonb_typeof(group_manifest->'mixed')='object' and group_manifest->'mixed'->>'siteId'=site_id::text
 and group_manifest->'mixed'->'siteRevision'=to_jsonb(revision)
 and group_manifest->'mixed'->>'designSha'=encode(sha256(convert_to(snapshot::text,'UTF8')),'hex')
 and group_manifest->>'mixedManifestKey'=encode(sha256(convert_to((group_manifest->'mixed')::text,'UTF8')),'hex')
 and octet_length(group_manifest::text)<=180000 and group_manifest_key=encode(sha256(convert_to(group_manifest::text,'UTF8')),'hex')
 ) is true));
alter table public.sb_v11_release_candidates drop constraint sb_v11_release_manifest_shape_v5;
CREATE OR REPLACE FUNCTION sb_v11_external_private.hold_studio_mixed_capture()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
 if TG_TABLE_SCHEMA<>'public' or TG_TABLE_NAME<>'sb_v11_release_candidates' then raise exception 'Invalid trigger scope';end if;
 -- Existing release capture already holds owner 11. Direct service insertion must serialize too.
 if new.owner_id is null or new.site_id is null or current_setting('transaction_isolation')<>'read committed' then raise exception 'Invalid capture scope' using errcode='42501';end if;
 if TG_OP='UPDATE' and old.owner_id is distinct from new.owner_id then
  perform pg_advisory_xact_lock(hashtextextended(least(old.owner_id::text,new.owner_id::text),11));perform pg_advisory_xact_lock(hashtextextended(greatest(old.owner_id::text,new.owner_id::text),11));
 else perform pg_advisory_xact_lock(hashtextextended(new.owner_id::text,11));end if;
 if new.group_manifest->'version'='2'::jsonb then
  if TG_OP<>'INSERT' or auth.uid() is distinct from new.owner_id or auth.jwt()->>'role' is distinct from 'authenticated' or auth.jwt()->>'is_anonymous' is distinct from 'false' then raise exception 'Exact mixed candidate requires current owner' using errcode='42501';end if;
  if not exists(select 1 from sb_v11_external_private.studio_mixed_bindings x where x.owner_id=new.owner_id and x.site_id=new.site_id and x.active) then raise exception 'Mixed placement unavailable' using errcode='42501';end if;
  return new;
 end if;
 if exists(select 1 from sb_v11_external_private.studio_mixed_bindings x where x.owner_id=new.owner_id and x.site_id=new.site_id and x.active) then raise exception 'Private mixed placement release capture unavailable' using errcode='42501';end if;
 if TG_OP='UPDATE' then
  if exists(select 1 from sb_v11_external_private.studio_mixed_bindings x where x.owner_id=old.owner_id and x.site_id=old.site_id and x.active) then raise exception 'Private mixed placement release capture unavailable' using errcode='42501';end if;
 end if;
 return new;
end$function$
;
CREATE OR REPLACE FUNCTION sb_v11_group_guard.validate_frozen_release()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare normal jsonb; actual jsonb;
begin
 if TG_TABLE_SCHEMA<>'public' or TG_TABLE_NAME<>'sb_v11_release_candidates' then raise exception 'Invalid source'; end if;
 if TG_OP='UPDATE' then
  if new is distinct from old then raise exception 'Frozen release cannot be changed; capture a separate candidate' using errcode='23514'; end if;
  return new;
 end if;
 if not exists(select 1 from public.sb_site_pages s where s.id=new.site_id and s.owner_id=new.owner_id
       and s.page_type='v11_account_draft' and s.status='draft' and s.slug='v11-account-draft-'||new.owner_id::text
       and s.v11_revision=new.revision and s.settings_json=new.snapshot) then raise exception 'Invalid saved draft' using errcode='23514'; end if;
 if new.group_manifest->'version'='2'::jsonb then
  if auth.uid() is distinct from new.owner_id or auth.jwt()->>'role' is distinct from 'authenticated' or auth.jwt()->>'is_anonymous' is distinct from 'false' then raise exception 'Mixed owner scope unavailable' using errcode='42501';end if;
  actual:=sb_v11_external_private.prepare_studio_mixed_capture(new.site_id,new.revision,new.group_manifest->'mixed'->>'reviewStamp');
  if actual is null or new.group_manifest is distinct from actual->'manifest' or new.group_manifest_key is distinct from actual->>'manifestKey' or sb_v11_external_private.project_frozen_mixed_labels(new.snapshot,new.group_manifest,new.group_manifest_key) is null then raise exception 'Exact mixed manifest changed; reopen review' using errcode='23514';end if;
  return new;
 end if;
 normal:=coalesce(new.group_manifest,'{"version":1,"groups":[]}'::jsonb);
 actual:=sb_v11_group_guard.build_release_manifest(new.owner_id,new.snapshot);
 if actual is null or normal is distinct from actual or new.group_manifest_key is distinct from sb_v11_group_guard.release_manifest_key(actual) then raise exception 'Group manifest changed; reopen draft' using errcode='23514'; end if;
 return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION public.sb_v11_saved_release_draft(p_owner uuid, p_site uuid, p_id uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
 select pg_catalog.jsonb_build_object('revision',c.revision,'snapshot',c.snapshot)
 from public.sb_v11_release_candidates c
 join public.sb_site_pages s on s.id=c.site_id and s.owner_id=c.owner_id
 join public.sb_profiles p on p.id=c.owner_id
 where c.id=p_id and c.site_id=p_site and c.owner_id=p_owner
 and s.status='draft' and s.page_type='v11_account_draft' and s.slug='v11-account-draft-'||p_owner::text
 and (c.group_manifest is null or c.group_manifest->'version'='1'::jsonb)
 and p.account_status='active' and (p.role='admin' or p.admin_level='owner')
 and pg_catalog.jsonb_typeof(c.snapshot)='object' and pg_catalog.octet_length(c.snapshot::text)<=512000;
$function$
;
CREATE OR REPLACE FUNCTION public.sb_v11_check_release_candidate(p_owner uuid, p_site uuid, p_id uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
 select pg_catalog.jsonb_build_object(
  'revision',c.revision,
  'currentRevision',s.v11_revision,
  'pageCount',case when pg_catalog.jsonb_typeof(c.snapshot->'pages')='array' then pg_catalog.jsonb_array_length(c.snapshot->'pages') else 0 end,
  'formCount',case when pg_catalog.jsonb_typeof(c.snapshot->'forms')='array' then pg_catalog.jsonb_array_length(c.snapshot->'forms') else 0 end,
  'hasDesign',coalesce(pg_catalog.jsonb_typeof(c.snapshot->'design')='object',false),
  'comparison',case when c.revision=s.v11_revision then
   case when c.snapshot=s.settings_json and coalesce(c.group_manifest,'{"version":1,"groups":[]}'::jsonb)=sb_v11_group_guard.build_release_manifest(p_owner,s.settings_json) then 'matches' else 'mismatch' end
   when c.revision<s.v11_revision then 'earlier' else 'mismatch' end)
 from public.sb_v11_release_candidates c
 join public.sb_site_pages s on s.id=c.site_id and s.owner_id=c.owner_id
 join public.sb_profiles p on p.id=c.owner_id
 where c.id=p_id and c.site_id=p_site and c.owner_id=p_owner and s.status='draft'
 and s.page_type='v11_account_draft' and s.slug='v11-account-draft-'||p_owner::text
 and (c.group_manifest is null or c.group_manifest->'version'='1'::jsonb)
 and p.account_status='active' and (p.role='admin' or p.admin_level='owner');
$function$
;
CREATE OR REPLACE FUNCTION public.sb_v11_restore_design_preflight(p_owner uuid, p_site uuid, p_candidate uuid, p_expected bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare current_doc jsonb; saved_design jsonb; next_doc jsonb; actual bigint; target_rev bigint; current_manifest jsonb; current_key text; slots integer; existing record; result text;
begin
 if p_owner is null or p_site is null or p_candidate is null or p_expected is null or p_expected<1 or p_expected>=9007199254740990 then return null; end if;
 select s.settings_json,s.v11_revision,c.snapshot->'design',c.revision into current_doc,actual,saved_design,target_rev
 from public.sb_site_pages s join public.sb_v11_release_candidates c on c.site_id=s.id and c.owner_id=s.owner_id
 join public.sb_profiles p on p.id=s.owner_id
 where c.id=p_candidate and s.id=p_site and s.owner_id=p_owner and s.status='draft' and s.page_type='v11_account_draft' and s.slug='v11-account-draft-'||p_owner::text
 and p.account_status='active' and (p.role='admin' or p.admin_level='owner');
 if not found or actual is distinct from p_expected then return null; end if;
 if exists(select 1 from public.sb_v11_release_candidates c where c.id=p_candidate and c.owner_id=p_owner and c.site_id=p_site and c.group_manifest->'version'='2'::jsonb) or exists(select 1 from sb_v11_external_private.studio_mixed_bindings b where b.owner_id=p_owner and b.site_id=p_site and b.active) then return null;end if;
 if pg_catalog.jsonb_typeof(current_doc->'design') is distinct from 'object' or pg_catalog.jsonb_typeof(saved_design) is distinct from 'object' then return null; end if;
 if (select array_agg(k order by k) from pg_catalog.jsonb_object_keys(saved_design) k) is distinct from array['brand','description','nav','theme','title']::text[]
 or pg_catalog.jsonb_typeof(saved_design->'theme') is distinct from 'object'
 or pg_catalog.jsonb_typeof(saved_design->'brand') is distinct from 'object' then return null; end if;
 if (select array_agg(k order by k) from pg_catalog.jsonb_object_keys(saved_design->'theme') k) is distinct from array['background','menu','menuText','text']::text[]
 or (select array_agg(k order by k) from pg_catalog.jsonb_object_keys(saved_design->'brand') k) is distinct from array['footer','header','logo']::text[]
 or pg_catalog.jsonb_typeof(saved_design->'title') is distinct from 'string'
 or pg_catalog.jsonb_typeof(saved_design->'description') is distinct from 'string'
 or pg_catalog.jsonb_typeof(saved_design->'nav') is distinct from 'string'
 or saved_design->>'nav' not in ('top','top-center','top-right','left','right')
 or pg_catalog.char_length(saved_design->>'title') not between 1 and 80
 or pg_catalog.char_length(saved_design->>'description') not between 1 and 300
 or pg_catalog.btrim(saved_design->>'title') is distinct from saved_design->>'title'
 or pg_catalog.btrim(saved_design->>'description') is distinct from saved_design->>'description'
 or saved_design->>'title' ~ '[[:cntrl:]]' or saved_design->>'description' ~ '[[:cntrl:]]'
 or exists(select from pg_catalog.jsonb_each(saved_design->'theme') e where pg_catalog.jsonb_typeof(e.value) is distinct from 'string' or e.value#>>'{}' !~ '^#[0-9A-Fa-f]{6}$')
 or exists(select from pg_catalog.jsonb_each(saved_design->'brand') e where pg_catalog.jsonb_typeof(e.value) is distinct from 'string')
 or pg_catalog.char_length(saved_design->'brand'->>'header')>72 or pg_catalog.char_length(saved_design->'brand'->>'footer')>150
 or pg_catalog.btrim(saved_design->'brand'->>'header') is distinct from saved_design->'brand'->>'header'
 or pg_catalog.btrim(saved_design->'brand'->>'footer') is distinct from saved_design->'brand'->>'footer'
 or saved_design->'brand'->>'header' ~ '[[:cntrl:]]' or saved_design->'brand'->>'footer' ~ '[[:cntrl:]]'
 or pg_catalog.char_length(saved_design->'brand'->>'logo')>120000
 or (saved_design->'brand'->>'logo'<>'' and saved_design->'brand'->>'logo' !~ '^data:image/png;base64,iVBORw0KGgo[A-Za-z0-9+/=]+$')
 then return null; end if;
 select pg_catalog.count(*) into slots from public.sb_v11_release_candidates where owner_id=p_owner and site_id=p_site;
 if slots<1 or slots>5 then return null; end if;
 if current_doc->'design'=saved_design then result:='unchanged';
 else
  next_doc:=pg_catalog.jsonb_set(current_doc,'{design}',saved_design,false);
  if pg_catalog.octet_length(next_doc::text)>180000 then result:='draft-too-large';
  elsif pg_catalog.jsonb_typeof(current_doc->'pages') is distinct from 'array' then result:='no-backup';
  elsif pg_catalog.jsonb_array_length(current_doc->'pages')=0 or pg_catalog.octet_length(current_doc::text)>180000 then result:='no-backup';
  else
   current_manifest:=sb_v11_group_guard.build_release_manifest(p_owner,current_doc);
   if current_manifest is null then result:='media-unavailable';
   else
    current_key:=sb_v11_group_guard.release_manifest_key(current_manifest);
    select c.snapshot,c.group_manifest into existing from public.sb_v11_release_candidates c
    where c.owner_id=p_owner and c.site_id=p_site and c.revision=actual and c.group_manifest_key=current_key;
    if found then result:=case when existing.snapshot=current_doc and existing.group_manifest=current_manifest then 'matching-backup' else 'backup-conflict' end;
    elsif slots=5 then result:='slots-full';
    else result:='new-backup-slot'; end if;
   end if;
  end if;
 end if;
 return pg_catalog.jsonb_build_object('revision',actual,'savedRevision',target_rev,'slots',slots,'status',result,'restoreEnabled',false);
end $function$
;
CREATE OR REPLACE FUNCTION public.sb_v11_capture_release_candidate(p_owner uuid, p_site uuid, p_revision bigint, p_id uuid)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare draft jsonb; actual bigint; manifest jsonb; manifest_key text; existing record;
begin
 if p_owner is null or p_site is null or p_id is null or p_revision is null or p_revision<1 then return 0; end if;
 perform 1 from public.sb_profiles where id=p_owner and account_status='active' and (role='admin' or admin_level='owner'); if not found then return 0; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_owner::text,11));
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_owner::text,23));
 -- An existing V1 duplicate cannot masquerade as a capture of active mixed content.
 if exists(select 1 from sb_v11_external_private.studio_mixed_bindings x where x.owner_id=p_owner and x.site_id=p_site and x.active) then return 0;end if;
 perform 1 from public.sb_profiles where id=p_owner and account_status='active' and (role='admin' or admin_level='owner') for update; if not found then return 0; end if;
 select settings_json,v11_revision into draft,actual from public.sb_site_pages where id=p_site and owner_id=p_owner and status='draft' and page_type='v11_account_draft' and slug='v11-account-draft-'||p_owner::text for update;
 if not found or actual is distinct from p_revision or draft is null or pg_catalog.jsonb_typeof(draft->'design') is distinct from 'object' or pg_catalog.jsonb_typeof(draft->'pages') is distinct from 'array' then return 0; end if;
 if pg_catalog.jsonb_array_length(draft->'pages')=0 or pg_catalog.octet_length(draft::text)>180000 then return 0; end if;
 if not sb_v11_group_guard.lock_direct_release_sources(p_owner,draft) then return 0;end if;
 manifest:=sb_v11_group_guard.build_release_manifest(p_owner,draft);if manifest is null then return 0; end if;
 manifest_key:=sb_v11_group_guard.release_manifest_key(manifest);
 select c.snapshot,c.group_manifest into existing from public.sb_v11_release_candidates c where c.owner_id=p_owner and c.site_id=p_site and c.revision=p_revision and c.group_manifest_key=manifest_key;
 if found then return case when existing.snapshot=draft and coalesce(existing.group_manifest,'{"version":1,"groups":[]}'::jsonb)=manifest then 1 else 0 end; end if;
 if (select pg_catalog.count(*) from public.sb_v11_release_candidates where owner_id=p_owner and site_id=p_site)>=5 then return 0; end if;
 insert into public.sb_v11_release_candidates(id,owner_id,site_id,revision,snapshot,group_manifest,group_manifest_key) values(p_id,p_owner,p_site,p_revision,draft,manifest,manifest_key);
 return 1;
end;
$function$
;

-- Frozen opaque reference ledger: no source URL, provider token or entitlement.
create table sb_v11_external_private.frozen_candidate_links(
 candidate_id uuid not null references public.sb_v11_release_candidates(id) on delete cascade,
 owner_id uuid not null,page_id uuid not null,block_id uuid not null,position integer not null check(position between 0 and 199),
 source_id uuid not null references sb_v11_external_private.drafts(id) on delete restrict,
 source_revision bigint not null check(source_revision between 1 and 9007199254740990),
 assignment_revision bigint not null check(assignment_revision between 1 and 9007199254740990),
 primary key(candidate_id,page_id,block_id,position),unique(candidate_id,page_id,block_id,source_id)
);
alter table sb_v11_external_private.frozen_candidate_links enable row level security;
revoke all on sb_v11_external_private.frozen_candidate_links from public,anon,authenticated,service_role;
create function sb_v11_external_private.sync_frozen_candidate_links() returns trigger language plpgsql security definer set search_path='' as $$
declare pl jsonb; e jsonb; n int:=0;
begin
 if tg_table_schema<>'public' or tg_table_name<>'sb_v11_release_candidates' or tg_op<>'INSERT' or new.group_manifest->'version' is distinct from '2'::jsonb then raise exception 'Invalid frozen link source';end if;
 for pl in select value from jsonb_array_elements(new.group_manifest->'mixed'->'placements') loop
  for e in select value from jsonb_array_elements(pl->'entries') loop
   if e->'ref'->>'kind'='external' then
    insert into sb_v11_external_private.frozen_candidate_links values(new.id,new.owner_id,(pl->>'pageId')::uuid,(pl->>'blockId')::uuid,(e->>'position')::int,(e->'ref'->>'id')::uuid,(e->'ref'->>'sourceRevision')::bigint,(e->'ref'->>'assignmentRevision')::bigint);
    n:=n+1;
   end if;
  end loop;
 end loop;
 if n>400 then raise exception 'Frozen link limit';end if;
 return null;
end$$;
revoke all on function sb_v11_external_private.sync_frozen_candidate_links() from public,anon,authenticated,service_role;
create trigger sb_v11_frozen_candidate_links_insert after insert on public.sb_v11_release_candidates for each row when(new.group_manifest->'version'='2'::jsonb) execute function sb_v11_external_private.sync_frozen_candidate_links();
-- Authenticated exact capture only. V1 service capture unchanged. The fresh review hash and user confirmation are explicit.
create function sb_v11_external_private.capture_studio_mixed_candidate(p_site uuid,p_revision bigint,p_review_stamp text,p_candidate uuid,p_confirm boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid();combined jsonb;draft jsonb;r record;key text;
begin
 if a is null or p_site is null or p_revision is null or p_revision not between 1 and 9007199254740990 or p_candidate is null or p_review_stamp is null or p_review_stamp!~'^[a-f0-9]{64}$' or p_confirm is distinct from true or current_setting('transaction_isolation')<>'read committed' then raise exception 'Invalid capture request' using errcode='22023';end if;
 combined:=sb_v11_external_private.prepare_studio_mixed_capture(p_site,p_revision,p_review_stamp);
 key:=combined->>'manifestKey';
 select x.settings_json into draft from public.sb_site_pages x where x.id=p_site and x.owner_id=a and x.v11_revision=p_revision and x.page_type='v11_account_draft' and x.status='draft' and x.slug='v11-account-draft-'||a::text for share;
 if not found or combined is null or key is null or sb_v11_external_private.project_frozen_mixed_labels(draft,combined->'manifest',key) is null then raise exception 'Capture unavailable' using errcode='42501';end if;
 -- A caller-supplied candidate ID cannot be substituted, re-used with different content, or disclose another owner.
 if exists(select 1 from public.sb_v11_release_candidates c where c.id=p_candidate and (c.owner_id<>a or c.site_id<>p_site or c.revision<>p_revision or c.group_manifest_key<>key)) then raise exception 'Candidate unavailable' using errcode='42501';end if;
 select c.id,c.snapshot,c.group_manifest into r from public.sb_v11_release_candidates c where c.owner_id=a and c.site_id=p_site and c.revision=p_revision and c.group_manifest_key=key for share;
 if found then
  if r.snapshot is distinct from draft or r.group_manifest is distinct from combined->'manifest' then raise exception 'Candidate conflict' using errcode='23505';end if;
  return jsonb_build_object('ok',true,'id',r.id,'revision',p_revision,'version',2,'changed',false,'publishEnabled',false);
 end if;
 if (select count(*) from public.sb_v11_release_candidates c where c.owner_id=a and c.site_id=p_site)>=5 then raise exception 'Five saved copies already exist' using errcode='22023';end if;
 insert into public.sb_v11_release_candidates(id,owner_id,site_id,revision,snapshot,group_manifest,group_manifest_key) values(p_candidate,a,p_site,p_revision,draft,combined->'manifest',key);
 return jsonb_build_object('ok',true,'id',p_candidate,'revision',p_revision,'version',2,'changed',true,'publishEnabled',false);
end$$;
revoke all on function sb_v11_external_private.capture_studio_mixed_candidate(uuid,bigint,text,uuid,boolean) from public,anon,authenticated,service_role;
grant execute on function sb_v11_external_private.capture_studio_mixed_candidate(uuid,bigint,text,uuid,boolean) to authenticated;
create function public.sb_v11_capture_studio_mixed_candidate(p_site uuid,p_revision bigint,p_review_stamp text,p_candidate uuid,p_confirm boolean) returns jsonb language sql security invoker set search_path='' as $$select sb_v11_external_private.capture_studio_mixed_candidate(p_site,p_revision,p_review_stamp,p_candidate,p_confirm)$$;
revoke all on function public.sb_v11_capture_studio_mixed_candidate(uuid,bigint,text,uuid,boolean) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_capture_studio_mixed_candidate(uuid,bigint,text,uuid,boolean) to authenticated;

-- Component: private-studio-mixed-candidate-read731.sql
-- LOCAL ONLY. Scoped historical V2 candidate reader/current metadata review and exact draft export.
-- Current states are metadata checks, not licence validation, entitlement, or provider playback verification.
create function sb_v11_external_private.read_studio_mixed_candidate(p_action text,p_site uuid,p_candidate uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid();j jsonb:=auth.jwt();sid uuid;t timestamptz:=clock_timestamp();c record;s record;historical jsonb;current_groups jsonb:='[]'::jsonb;items jsonb;g jsonb;pl jsonb;e jsonb;nt jsonb;m record;d record;ext record;ass record;source_status text;rights_status text;intent text;sv text;pos int;ref_count int:=0;expected_refs int;current_match boolean:=false;review jsonb;result jsonb;candidate_list jsonb;
begin
 if a is null or j->>'role' is distinct from 'authenticated' or j->>'is_anonymous' is distinct from 'false' or coalesce(j->>'session_id','')!~'^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$' or public.sb_is_owner() is distinct from true or current_setting('transaction_isolation')<>'read committed' then raise exception 'Denied' using errcode='42501';end if;
 if p_action is null or p_action not in('list','inspect','export') or p_site is null or (p_action='list' and p_candidate is not null) or (p_action<>'list' and p_candidate is null) then raise exception 'Invalid candidate request' using errcode='22023';end if;
 perform pg_advisory_xact_lock(hashtextextended(a::text,11));perform pg_advisory_xact_lock(hashtextextended(a::text,23));perform pg_advisory_xact_lock(hashtextextended(a::text,713));
 sid:=(j->>'session_id')::uuid;
 perform 1 from auth.users u where u.id=a and u.deleted_at is null and not u.is_anonymous and u.email_confirmed_at is not null and lower(u.email)=lower(j->>'email') and (u.banned_until is null or u.banned_until<=t) for share;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 perform 1 from auth.sessions x where x.id=sid and x.user_id=a and (x.not_after is null or x.not_after>t) for share;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 perform 1 from public.sb_profiles x where x.id=a and x.account_status='active' and public.sb_is_owner() for share;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 select x.v11_revision,x.settings_json into s from public.sb_site_pages x where x.id=p_site and x.owner_id=a and x.page_type='v11_account_draft' and x.status='draft' and x.slug='v11-account-draft-'||a::text for share;
 if not found then raise exception 'Candidate unavailable' using errcode='42501';end if;
 if p_action='list' then
  if exists(select 1 from public.sb_v11_release_candidates x where x.owner_id=a and x.site_id=p_site and (x.revision>s.v11_revision or (x.group_manifest is not null and coalesce(x.group_manifest->>'version','') not in('1','2')))) then raise exception 'Candidate list unavailable' using errcode='42501';end if;
  select coalesce(jsonb_agg(jsonb_build_object('id',x.id,'revision',x.revision,'createdAt',x.created_at,'version',case when x.group_manifest->'version'='2'::jsonb then 2 else 1 end) order by x.revision desc,x.created_at desc,x.id),'[]'::jsonb) into candidate_list
  from (select * from public.sb_v11_release_candidates rc where rc.owner_id=a and rc.site_id=p_site order by rc.revision desc,rc.created_at desc,rc.id limit 6 for share) x;
  if jsonb_array_length(candidate_list)>5 then raise exception 'Candidate list unavailable' using errcode='42501';end if;
  return jsonb_build_object('ok',true,'siteId',p_site,'revision',s.v11_revision,'candidates',candidate_list);
 end if;
 select x.id,x.revision,x.created_at,x.snapshot,x.group_manifest,x.group_manifest_key into c from public.sb_v11_release_candidates x where x.id=p_candidate and x.owner_id=a and x.site_id=p_site and x.group_manifest->'version'='2'::jsonb for share;
 if not found or c.revision>s.v11_revision then raise exception 'Candidate unavailable' using errcode='42501';end if;
 historical:=sb_v11_external_private.project_frozen_mixed_labels(c.snapshot,c.group_manifest,c.group_manifest_key);
 if historical is null then raise exception 'Candidate unavailable' using errcode='42501';end if;
 -- Validate complete frozen external-reference ledger, not the current source. No silent loss.
 select count(*) into expected_refs from sb_v11_external_private.frozen_candidate_links x where x.candidate_id=c.id and x.owner_id=a;
 for g in select value from jsonb_array_elements(c.group_manifest->'groups') loop
  pl:=null;
  select v into pl from jsonb_array_elements(c.group_manifest->'mixed'->'placements') v where v->'pageId'=g->'pageId' and v->'blockId'=g->'blockId';
  items:='[]'::jsonb;pos:=0;
  for e in select value from jsonb_array_elements(case when pl is not null then pl->'entries' else g->'titles' end) loop
   if pl is not null and e->'ref'->>'kind'='external' then
    if not exists(select 1 from sb_v11_external_private.frozen_candidate_links x where x.candidate_id=c.id and x.owner_id=a and x.page_id=(pl->>'pageId')::uuid and x.block_id=(pl->>'blockId')::uuid and x.position=pos and x.source_id=(e->'ref'->>'id')::uuid and x.source_revision=(e->'ref'->>'sourceRevision')::bigint and x.assignment_revision=(e->'ref'->>'assignmentRevision')::bigint) then raise exception 'Frozen references unavailable' using errcode='42501';end if;
    ref_count:=ref_count+1;
    select x.active,x.revision into ext from sb_v11_external_private.drafts x where x.id=(e->'ref'->>'id')::uuid and x.owner_id=a for share;
    if not found then source_status:='unavailable';
    elsif not ext.active then source_status:='withdrawn';
    elsif ext.revision<>(e->'ref'->>'sourceRevision')::bigint then source_status:='source-changed';
    else
     select x.source_revision,x.revision,x.refs into ass from sb_v11_external_private.group_assignments x where x.source_id=(e->'ref'->>'id')::uuid and x.owner_id=a for share;
     if not found or ass.revision<>(e->'ref'->>'assignmentRevision')::bigint or ass.source_revision<>ext.revision or not exists(select 1 from jsonb_array_elements(ass.refs) v where v->'id'=pl->'groupId' and v->'kind'=pl->'kind') then source_status:='assignment-changed';else source_status:='reference-match';end if;
    end if;
    rights_status:='private-link-only';intent:='private';
   else
    if pl is not null then select v into nt from jsonb_array_elements(g->'titles') v where v->'titleId'=e->'ref'->'id';else nt:=e;end if;
    if nt is null then raise exception 'Frozen native reference unavailable' using errcode='42501';end if;
    select x.id,x.status,x.source_type,x.video_url,x.mux_playback_url,x.duration_seconds,x.tags,x.v11_visibility_intent into m from public.sb_movies x where x.id=(nt->>'titleId')::uuid and x.owner_id=a for share;
    rights_status:='not-eligible';intent:='unrecorded';
    if not found or m.status not in('draft','published') or '__sb_v11_private_removed_v1'=any(m.tags) or (nt->'privateUpload'='true'::jsonb and not sb_v11_group_guard.private_video_eligible(a,m.id)) then source_status:='unavailable';
    else
     intent:=case when m.v11_visibility_intent in('private','public') then m.v11_visibility_intent else 'unrecorded' end;
     sv:=sb_v11_group_guard.release_source_version(m.source_type,m.video_url,m.mux_playback_url,m.duration_seconds);
     source_status:=case when nt->>'sourceVersion' is null then 'unrecorded' when sv is null then 'unavailable' when sv=nt->>'sourceVersion' then 'metadata-match' else 'source-changed' end;
     if sb_v11_group_guard.private_video_eligible(a,m.id) then
      select x.owner_id,x.source_version,x.state,x.declaration_version into d from public.sb_v11_video_rights_declarations x where x.movie_id=m.id for share;
      if not found then rights_status:='not-recorded';
      elsif d.owner_id<>a or d.declaration_version<>1 or d.state not in('declared','withdrawn') then raise exception 'Current declaration unavailable' using errcode='42501';
      else rights_status:=case when d.state='withdrawn' then 'withdrawn' when d.source_version=sv then 'current-declaration' else 'source-changed' end;end if;
     end if;
    end if;
   end if;
   items:=items||jsonb_build_array(jsonb_build_object('position',pos,'sourceState',source_status,'rightsState',rights_status,'requestedVisibility',intent));pos:=pos+1;
  end loop;
  current_groups:=current_groups||jsonb_build_array(jsonb_build_object('kind',g->'kind','entries',items));
 end loop;
 if ref_count<>expected_refs or exists(select 1 from sb_v11_external_private.frozen_candidate_links x where x.candidate_id=c.id and x.owner_id<>a) then raise exception 'Frozen references unavailable' using errcode='42501';end if;
 if c.revision=s.v11_revision and c.snapshot=s.settings_json then
  begin
   review:=sb_v11_external_private.prepare_studio_mixed_capture(p_site,s.v11_revision,c.group_manifest->'mixed'->>'reviewStamp');
   current_match:=review->'manifest'=c.group_manifest and review->>'manifestKey'=c.group_manifest_key;
  exception when sqlstate '42501' or sqlstate '22023' then current_match:=false;
  end;
 end if;
 result:=jsonb_build_object('ok',true,'id',c.id,'revision',c.revision,'currentRevision',s.v11_revision,'createdAt',c.created_at,'comparison',case when c.revision<s.v11_revision then 'earlier' when current_match then 'matches' else 'changed' end,'historical',historical,'current',jsonb_build_object('groups',current_groups,'metadataOnly',true),'publishEnabled',false,'restoreEnabled',false);
 if p_action='export' then result:=result||jsonb_build_object('snapshot',c.snapshot);end if;
 if octet_length(result::text)>700000 then raise exception 'Candidate display limit' using errcode='22023';end if;
 return result;
end$$;
revoke all on function sb_v11_external_private.read_studio_mixed_candidate(text,uuid,uuid) from public,anon,authenticated,service_role;
grant execute on function sb_v11_external_private.read_studio_mixed_candidate(text,uuid,uuid) to authenticated;
create function public.sb_v11_read_studio_mixed_candidate(p_action text,p_site uuid,p_candidate uuid) returns jsonb language sql security invoker set search_path='' as $$select sb_v11_external_private.read_studio_mixed_candidate(p_action,p_site,p_candidate)$$;
revoke all on function public.sb_v11_read_studio_mixed_candidate(text,uuid,uuid) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_read_studio_mixed_candidate(text,uuid,uuid) to authenticated;
commit;
