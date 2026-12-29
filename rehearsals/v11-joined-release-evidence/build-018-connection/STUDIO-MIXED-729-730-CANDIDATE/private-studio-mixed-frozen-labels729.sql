-- LOCAL ONLY future V2 immutable display projection. No read grants or existing reader changes.
-- Never infer current rights, playable access, or public entitlement from historic labels.
begin;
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
commit;
