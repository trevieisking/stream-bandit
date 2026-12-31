-- LOCAL ONLY: canonical version-2 preparation from existing v1 manifest and exact mixed supplement.
-- Existing storage constraints/validation/capture and readers remain unchanged. Never pass this to production capture yet.
begin;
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
commit;
