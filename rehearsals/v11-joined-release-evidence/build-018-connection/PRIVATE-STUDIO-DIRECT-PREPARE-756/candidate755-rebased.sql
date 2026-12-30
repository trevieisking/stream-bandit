-- LOCAL ONLY. Compose a new V3 private copy, never mutate existing V1/V2.
-- This internal pure function accepts only independently locked and verified projections.
-- No new route, storage, grant, trigger, public/native capture or release changes.
begin;
create function sb_v11_direct_private.combine_studio_direct_capture755(p_snapshot jsonb,p_native jsonb,p_mixed jsonb,p_direct jsonb,p_readiness jsonb)
returns jsonb language plpgsql immutable security invoker set search_path='' as $$
declare d jsonb;m jsonb;old jsonb;g jsonb;pg jsonb;b jsonb;placement jsonb;entry jsonb;ref jsonb;match_title jsonb;ready jsonb;old_placement jsonb;native_ids jsonb;non_direct jsonb;old_entries jsonb;body jsonb;routes jsonb:='[]';kind text;expected_kind text;design_sha text;uuid_re text:='^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$';n int:=0;pos int;groups_n int:=0;draft_n int:=0;d_n int:=0;old_n int:=0;total_n int:=0;
begin
 if jsonb_typeof(p_snapshot) is distinct from 'object' or octet_length(p_snapshot::text)>180000 or jsonb_typeof(p_snapshot->'pages') is distinct from 'array' or jsonb_array_length(p_snapshot->'pages') not between 1 and 12 then return null;end if;
 if jsonb_typeof(p_native) is distinct from 'object' or (select count(*) from jsonb_object_keys(p_native))<>2 or p_native->'version' is distinct from '1'::jsonb or jsonb_typeof(p_native->'groups') is distinct from 'array' or jsonb_array_length(p_native->'groups') not between 1 and 120 or octet_length(p_native::text)>180000 then return null;end if;
 if (select count(distinct (v->>'pageId',v->>'blockId')) from jsonb_array_elements(p_native->'groups') v)<>jsonb_array_length(p_native->'groups') then return null;end if;
 design_sha:=encode(sha256(convert_to(p_snapshot::text,'UTF8')),'hex');
 if jsonb_typeof(p_direct) is distinct from 'object' or (select count(*) from jsonb_object_keys(p_direct))<>2 or jsonb_typeof(p_direct->'manifest') is distinct from 'object' then return null;end if;
 d:=p_direct->'manifest';
 if (select count(*) from jsonb_object_keys(d))<>9 or p_direct->>'manifestKey' is distinct from encode(sha256(convert_to(d::text,'UTF8')),'hex') or d->'version' is distinct from '1'::jsonb or d->>'scope' is distinct from 'direct-bindings-only' or d->>'audience' is distinct from 'owner-only' or d->>'publication' is distinct from 'held' or d->>'designSha' is distinct from design_sha or coalesce(d->>'siteId','')!~uuid_re or coalesce(d->>'reviewStamp','')!~'^[0-9a-f]{64}$' or jsonb_typeof(d->'siteRevision') is distinct from 'number' or (d->>'siteRevision')::numeric not between 1 and 9007199254740990 or trunc((d->>'siteRevision')::numeric)<>(d->>'siteRevision')::numeric or jsonb_typeof(d->'placements') is distinct from 'array' or jsonb_array_length(d->'placements') not between 1 and 32 then return null;end if;
 if (select count(distinct (v->>'pageId',v->>'blockId')) from jsonb_array_elements(d->'placements') v)<>jsonb_array_length(d->'placements') then return null;end if;
 if jsonb_typeof(p_readiness) is distinct from 'object' or p_readiness->>'ok' is distinct from 'true' or p_readiness->'siteId' is distinct from d->'siteId' or p_readiness->'siteRevision' is distinct from d->'siteRevision' or p_readiness->'publishEnabled' is distinct from 'false'::jsonb or coalesce(p_readiness->>'reviewStamp','')!~'^[0-9a-f]{64}$' or jsonb_typeof(p_readiness->'placements') is distinct from 'array' or jsonb_array_length(p_readiness->'placements') not between 1 and 120 then return null;end if;
 if (select count(distinct (v->>'pageId',v->>'blockId')) from jsonb_array_elements(p_readiness->'placements') v)<>jsonb_array_length(p_readiness->'placements') then return null;end if;
 if p_mixed is not null then
  old:=sb_v11_external_private.combine_studio_mixed_capture(p_snapshot,p_native,p_mixed);
  if old is null then return null;end if;
  m:=p_mixed->'manifest';
  if m->'siteId' is distinct from d->'siteId' or m->'siteRevision' is distinct from d->'siteRevision' or (select count(*) from jsonb_object_keys(m))<>9 or coalesce(m->>'reviewStamp','')!~'^[0-9a-f]{64}$' then return null;end if;
  -- Validate every old placement too; no unknown ref fields or source locators in V3.
  for old_placement in select value from jsonb_array_elements(m->'placements') loop
   if (select count(*) from jsonb_object_keys(old_placement))<>9 or coalesce(old_placement->>'siteStamp','')!~'^[0-9a-f]{64}$' or coalesce(old_placement->>'groupScope','')!~'^[0-9a-f]{64}$' or coalesce(old_placement->>'bindingRevision','')!~'^[1-9][0-9]{0,15}$' or coalesce(old_placement->>'groupRevision','')!~'^[1-9][0-9]{0,15}$' or (old_placement->>'bindingRevision')::numeric>9007199254740990 or (old_placement->>'groupRevision')::numeric>9007199254740990 then return null;end if;
   if (select count(distinct (v->'ref'->>'kind',v->'ref'->>'id')) from jsonb_array_elements(old_placement->'entries') v)<>jsonb_array_length(old_placement->'entries') then return null;end if;
   for entry in select value from jsonb_array_elements(old_placement->'entries') loop
    ref:=entry->'ref';kind:=ref->>'kind';
    if not(entry?'ref' and entry?'position' and entry?'title' and entry?'reviewAudience' and entry?'requestedVisibility' and entry?'rightsState' and entry?'hold' and entry?'audience') or coalesce(length(entry->>'title'),0) not between 1 and 240 or entry->>'title'~'[[:cntrl:]]' then return null;end if;
    if kind='video' then
     if (select count(*) from jsonb_object_keys(ref))<>4 or not(ref?'kind' and ref?'id' and ref?'stamp' and ref?'privateUpload') or coalesce(ref->>'stamp','')!~'^[0-9a-f]{64}$' or jsonb_typeof(ref->'privateUpload') is distinct from 'boolean' or coalesce(entry->>'rightsState','') not in('not-recorded','not-eligible','current-declaration','withdrawn','source-changed') or coalesce(entry->>'reviewAudience','') not in('owner-only','public-intent','unrecorded') or coalesce(entry->>'hold','') not in('private-native','separate-public-proof-required','audience-unrecorded') then return null;end if;
    elsif kind='external' then
     if (select count(*) from jsonb_object_keys(ref))<>4 or not(ref?'kind' and ref?'id' and ref?'sourceRevision' and ref?'assignmentRevision') or coalesce(ref->>'sourceRevision','')!~'^[1-9][0-9]{0,15}$' or coalesce(ref->>'assignmentRevision','')!~'^[1-9][0-9]{0,15}$' or (ref->>'sourceRevision')::numeric>9007199254740990 or (ref->>'assignmentRevision')::numeric>9007199254740990 or entry->>'reviewAudience' is distinct from 'owner-only' then return null;end if;
    else return null;end if;
   end loop;
  end loop;
 else m:=null;end if;
 -- Verify exactly one native group for each recognized saved video block, and every draft group
 -- appears once in the direct readiness projection (even if zero direct links).
 for pg in select value from jsonb_array_elements(p_snapshot->'pages') loop
  if jsonb_typeof(pg) is distinct from 'object' then return null;end if;
  if not(pg?'blocks') then continue;end if;
  if jsonb_typeof(pg->'blocks') is distinct from 'array' or jsonb_array_length(pg->'blocks')>100 then return null;end if;
  for b in select value from jsonb_array_elements(pg->'blocks') loop
   if jsonb_typeof(b) is distinct from 'object' then return null;end if;
   expected_kind:=case b->>'type' when 'draft-playlist' then 'private-playlist' when 'draft-video' then 'private-video' when 'draft-channel' then 'channel' when 'draft-collection' then 'collection' when 'video' then 'video' when 'playlist' then 'playlist' when 'channel' then 'existing-channel' when 'collection' then 'existing-collection' else null end;
   if expected_kind is null then continue;end if;
   if pg->>'mode' is distinct from 'video' or coalesce(pg->>'id','')!~uuid_re or coalesce(b->>'id','')!~uuid_re or coalesce(b->>'sourceId','')!~uuid_re then return null;end if;
   if (select count(*) from jsonb_array_elements(p_native->'groups') v where v->'pageId'=pg->'id' and v->'blockId'=b->'id' and v->'groupId'=b->'sourceId' and v->>'kind'=expected_kind)<>1 then return null;end if;
   groups_n:=groups_n+1;
   if b->>'type' in('draft-playlist','draft-channel','draft-collection') then
    draft_n:=draft_n+1;
    select v into ready from jsonb_array_elements(p_readiness->'placements') v where v->'pageId'=pg->'id' and v->'blockId'=b->'id' and v->>'kind'=substring(b->>'type' from 7);
    if not found or (select count(*) from jsonb_object_keys(ready))<>6 or ready->'unavailable' is distinct from 'false'::jsonb or ready->'staleCount' is distinct from '0'::jsonb or jsonb_typeof(ready->'directCount') is distinct from 'number' or (ready->>'directCount')::numeric not between 0 and 200 or trunc((ready->>'directCount')::numeric)<>(ready->>'directCount')::numeric then return null;end if;
    if (select count(*) from jsonb_array_elements(d->'placements') v where v->'pageId'=pg->'id' and v->'blockId'=b->'id' and v->'groupId'=b->'sourceId' and v->>'kind'=substring(b->>'type' from 7)) is distinct from (case when (ready->>'directCount')::int>0 then 1 else 0 end)::bigint then return null;end if;
   end if;
  end loop;
 end loop;
 if groups_n<>jsonb_array_length(p_native->'groups') or draft_n<>jsonb_array_length(p_readiness->'placements') or p_readiness->>'state' is distinct from 'needs-review' or p_readiness->'issueCount' is distinct from to_jsonb(jsonb_array_length(d->'placements')) then return null;end if;
 for g in select value from jsonb_array_elements(p_native->'groups') loop
  if jsonb_typeof(g) is distinct from 'object' or not(g?'pageId' and g?'blockId' and g?'groupId' and g?'kind' and g?'name' and g?'titles') or exists(select 1 from jsonb_object_keys(g) k where k not in('pageId','blockId','groupId','kind','name','titles','groupAudience','official')) or coalesce(length(g->>'name'),0) not between 1 and 240 or g->>'name'~'[[:cntrl:]]' or jsonb_typeof(g->'titles') is distinct from 'array' or jsonb_array_length(g->'titles')>200 then return null;end if;
  if g?'groupAudience' and coalesce(g->>'groupAudience','') not in('private','public') or g?'official' and jsonb_typeof(g->'official') is distinct from 'boolean' then return null;end if;
  for match_title in select value from jsonb_array_elements(g->'titles') loop
   if jsonb_typeof(match_title) is distinct from 'object' or (select count(*) from jsonb_object_keys(match_title))<>5 or not(match_title?'titleId' and match_title?'title' and match_title?'privateUpload' and match_title?'audienceIntent' and match_title?'sourceVersion') or (match_title->'sourceVersion' is distinct from 'null'::jsonb and (jsonb_typeof(match_title->'sourceVersion') is distinct from 'string' or coalesce(match_title->>'sourceVersion','')!~'^[0-9a-f]{64}$')) or coalesce(match_title->>'titleId','')!~uuid_re or coalesce(length(match_title->>'title'),0) not between 1 and 240 or match_title->>'title'~'[[:cntrl:]]' or jsonb_typeof(match_title->'privateUpload') is distinct from 'boolean' or coalesce(match_title->>'audienceIntent','unrecorded') not in('private','public','unrecorded') then return null;end if;
  end loop;
  if (select count(distinct v->>'titleId') from jsonb_array_elements(g->'titles') v)<>jsonb_array_length(g->'titles') then return null;end if;
  placement:=null;old_placement:=null;
  select v into placement from jsonb_array_elements(d->'placements') v where v->'pageId'=g->'pageId' and v->'blockId'=g->'blockId';
  if m is not null then select v into old_placement from jsonb_array_elements(m->'placements') v where v->'pageId'=g->'pageId' and v->'blockId'=g->'blockId';end if;
  if old_placement is not null then old_n:=old_n+1;end if;
  if placement is null then
   routes:=routes||jsonb_build_array(jsonb_build_object('pageId',g->'pageId','blockId',g->'blockId','source',case when old_placement is null then 'native' else 'mixed' end));
   total_n:=total_n+case when old_placement is null then jsonb_array_length(g->'titles') else jsonb_array_length(old_placement->'entries') end;
   continue;
  end if;
  d_n:=d_n+1;
  expected_kind:=case placement->>'kind' when 'playlist' then 'private-playlist' when 'channel' then 'channel' when 'collection' then 'collection' else null end;
  if expected_kind is null or g->>'kind' is distinct from expected_kind or g->'groupId' is distinct from placement->'groupId' or (select count(*) from jsonb_object_keys(placement))<>9 or jsonb_typeof(placement->'entries') is distinct from 'array' or jsonb_array_length(placement->'entries') not between 1 and 200 or coalesce(placement->>'siteStamp','')!~'^[a-f0-9]{64}$' or coalesce(placement->>'groupScope','')!~'^[a-f0-9]{64}$' or coalesce(placement->>'bindingRevision','')!~'^[1-9][0-9]{0,15}$' or coalesce(placement->>'groupRevision','')!~'^[1-9][0-9]{0,15}$' or (placement->>'bindingRevision')::numeric>9007199254740990 or (placement->>'groupRevision')::numeric>9007199254740990 then return null;end if;
  select v into ready from jsonb_array_elements(p_readiness->'placements') v where v->'pageId'=g->'pageId' and v->'blockId'=g->'blockId';
  if not found or (select count(*) from jsonb_array_elements(placement->'entries') v where v->'ref'->>'kind'='direct') is distinct from (ready->>'directCount')::bigint or (ready->>'directCount')::int<1 then return null;end if;
  native_ids:=coalesce((select jsonb_agg(v->'ref'->'id') from jsonb_array_elements(placement->'entries') v where v->'ref'->>'kind'='video'),'[]');
  if jsonb_array_length(native_ids)<>jsonb_array_length(g->'titles') or (select count(distinct v) from jsonb_array_elements(native_ids) v)<>jsonb_array_length(native_ids) then return null;end if;
  if (select count(distinct (v->'ref'->>'kind',v->'ref'->>'id')) from jsonb_array_elements(placement->'entries') v)<>jsonb_array_length(placement->'entries') then return null;end if;
  pos:=0;
  for entry in select value from jsonb_array_elements(placement->'entries') loop
   ref:=entry->'ref';kind:=ref->>'kind';
   if jsonb_typeof(entry) is distinct from 'object' or (select count(*) from jsonb_object_keys(entry))<>8 or not(entry?'ref' and entry?'position' and entry?'title' and entry?'reviewAudience' and entry?'requestedVisibility' and entry?'rightsState' and entry?'hold' and entry?'audience') or entry->'position' is distinct from to_jsonb(pos) or entry->>'audience' is distinct from 'owner-only' or coalesce(length(entry->>'title'),0) not between 1 and 240 or entry->>'title'~'[[:cntrl:]]' or jsonb_typeof(ref) is distinct from 'object' or coalesce(ref->>'id','')!~uuid_re then return null;end if;
   if kind='video' then
    if (select count(*) from jsonb_object_keys(ref))<>4 or not(ref?'kind' and ref?'id' and ref?'stamp' and ref?'privateUpload') or coalesce(ref->>'stamp','')!~'^[0-9a-f]{64}$' or jsonb_typeof(ref->'privateUpload') is distinct from 'boolean' or coalesce(entry->>'rightsState','') not in('not-recorded','not-eligible','current-declaration','withdrawn','source-changed') or coalesce(entry->>'requestedVisibility','') not in('private','public','unrecorded') or coalesce(entry->>'reviewAudience','') not in('owner-only','public-intent','unrecorded') or coalesce(entry->>'hold','') not in('private-native','separate-public-proof-required','audience-unrecorded') then return null;end if;
    select v into match_title from jsonb_array_elements(g->'titles') v where v->'titleId'=ref->'id';
    if not found or match_title->'title' is distinct from entry->'title' or match_title->'privateUpload' is distinct from ref->'privateUpload' then return null;end if;
    if match_title->>'audienceIntent' is distinct from entry->>'requestedVisibility' and not(entry->>'requestedVisibility'='unrecorded' and (match_title->>'audienceIntent' is null or (match_title->'privateUpload'='true'::jsonb and match_title->>'audienceIntent'='private'))) then return null;end if;
   elsif kind in('direct','external') then
    if (select count(*) from jsonb_object_keys(ref))<>4 or not(ref?'kind' and ref?'id' and ref?'sourceRevision' and ref?'assignmentRevision') or coalesce(ref->>'sourceRevision','')!~'^[1-9][0-9]{0,15}$' or coalesce(ref->>'assignmentRevision','')!~'^[1-9][0-9]{0,15}$' or (ref->>'sourceRevision')::numeric>9007199254740990 or (ref->>'assignmentRevision')::numeric>9007199254740990 or entry->>'reviewAudience' is distinct from 'owner-only' or entry->>'requestedVisibility' is distinct from 'private' or entry->>'rightsState' is distinct from (case kind when 'direct' then 'private-link-confirmed' else 'private-link-only' end) or entry->>'hold' is distinct from (case kind when 'direct' then 'private-direct-link' else 'private-external-link' end) then return null;end if;
   else return null;end if;
   pos:=pos+1;
  end loop;
  if old_placement is not null then
   non_direct:=coalesce((select jsonb_agg(v-'position' order by i) from jsonb_array_elements(placement->'entries') with ordinality z(v,i) where v->'ref'->>'kind'<>'direct'),'[]');
   old_entries:=coalesce((select jsonb_agg(v-'position' order by i) from jsonb_array_elements(old_placement->'entries') with ordinality z(v,i)),'[]');
   if non_direct is distinct from old_entries then return null;end if;
  end if;
  total_n:=total_n+pos;
  routes:=routes||jsonb_build_array(jsonb_build_object('pageId',g->'pageId','blockId',g->'blockId','source','direct'));
 end loop;
 if d_n<>jsonb_array_length(d->'placements') or (m is not null and old_n<>jsonb_array_length(m->'placements')) or total_n>800 then return null;end if;
 body:=jsonb_build_object('version',3,'groups',p_native->'groups','mixed',m,'mixedManifestKey',p_mixed->'manifestKey','direct',d,'directManifestKey',p_direct->'manifestKey','placementKinds',routes,'readinessStamp',p_readiness->'reviewStamp','audience','owner-only','publication','held');
 if octet_length(body::text)>180000 then return null;end if;
 return jsonb_build_object('manifest',body,'manifestKey',encode(sha256(convert_to(body::text,'UTF8')),'hex'));
end$$;
revoke all on function sb_v11_direct_private.combine_studio_direct_capture755(jsonb,jsonb,jsonb,jsonb,jsonb) from public,anon,authenticated,service_role;
commit;
