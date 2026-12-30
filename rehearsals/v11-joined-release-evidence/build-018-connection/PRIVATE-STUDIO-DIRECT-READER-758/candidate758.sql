-- LOCAL ONLY: validate frozen V3 using its capture schema; disclose only ordered labels.
-- Reconstructed readiness is structural evidence, never a current rights/permission assertion.
begin;
create function sb_v11_direct_private.frozen_copy_labels758(p_snapshot jsonb,p_manifest jsonb,p_key text,p_site uuid,p_revision bigint,p_stamp text)
returns jsonb language plpgsql immutable security invoker set search_path='' as $$
declare rr jsonb:='[]';pg jsonb;b jsonb;dp jsonb;ready jsonb;combined jsonb;g jsonb;route jsonb;p jsonb;e jsonb;labels jsonb:='[]';es jsonb;pos int;cnt int;
begin
 if p_key is distinct from encode(sha256(convert_to(p_manifest::text,'UTF8')),'hex') or p_manifest->'version' is distinct from '3'::jsonb or p_manifest->'direct'->>'siteId' is distinct from p_site::text or p_manifest->'direct'->'siteRevision' is distinct from to_jsonb(p_revision) then return null;end if;
 if p_stamp is distinct from encode(sha256(convert_to(jsonb_build_array('sb756-current-private-copy-v3',p_site,p_revision,to_jsonb(p_key),p_manifest->'readinessStamp',p_manifest->'direct'->'reviewStamp',p_manifest->'mixed'->'reviewStamp')::text,'UTF8')),'hex') then return null;end if;
 for pg in select value from jsonb_array_elements(p_snapshot->'pages') loop
  for b in select value from jsonb_array_elements(pg->'blocks') loop
   if b->>'type' not in('draft-playlist','draft-channel','draft-collection') then continue;end if;
   select value into dp from jsonb_array_elements(p_manifest->'direct'->'placements') where value->'pageId'=pg->'id' and value->'blockId'=b->'id';
   select count(*) into cnt from jsonb_array_elements(dp->'entries') where value->'ref'->>'kind'='direct';
   rr:=rr||jsonb_build_array(jsonb_build_object('pageId',pg->'id','blockId',b->'id','kind',substring(b->>'type' from 7),'directCount',cnt,'staleCount',0,'unavailable',false));
  end loop;
 end loop;
 ready:=jsonb_build_object('ok',true,'siteId',p_site,'siteRevision',p_revision,'reviewStamp',p_manifest->'readinessStamp','placements',rr,'issueCount',jsonb_array_length(p_manifest->'direct'->'placements'),'state','needs-review','publishEnabled',false);
 combined:=sb_v11_direct_private.combine_studio_direct_capture755(p_snapshot,jsonb_build_object('version',1,'groups',p_manifest->'groups'),case when p_manifest->'mixed'='null'::jsonb then null else jsonb_build_object('manifest',p_manifest->'mixed','manifestKey',p_manifest->'mixedManifestKey') end,jsonb_build_object('manifest',p_manifest->'direct','manifestKey',p_manifest->'directManifestKey'),ready);
 if combined is null or combined->'manifest' is distinct from p_manifest or combined->>'manifestKey' is distinct from p_key then return null;end if;
 for route in select value from jsonb_array_elements(p_manifest->'placementKinds') loop
  select value into g from jsonb_array_elements(p_manifest->'groups') where value->'pageId'=route->'pageId' and value->'blockId'=route->'blockId';
  es:='[]';pos:=0;
  if route->>'source'='native' then
   for e in select value from jsonb_array_elements(g->'titles') loop
    es:=es||jsonb_build_array(jsonb_build_object('position',pos,'kind','video','title',e->'title','audienceIntent',coalesce(e->>'audienceIntent','unrecorded'),'rightsAtCapture','not-verified'));pos:=pos+1;
   end loop;
  else
   select value into p from jsonb_array_elements(p_manifest->(route->>'source')->'placements') where value->'pageId'=route->'pageId' and value->'blockId'=route->'blockId';
   for e in select value from jsonb_array_elements(p->'entries') loop
    es:=es||jsonb_build_array(jsonb_build_object('position',pos,'kind',e->'ref'->>'kind','title',e->'title','audienceIntent',e->>'requestedVisibility','rightsAtCapture',e->>'rightsState'));pos:=pos+1;
   end loop;
  end if;
  labels:=labels||jsonb_build_array(jsonb_build_object('pageId',route->'pageId','blockId',route->'blockId','groupName',g->'name','kind',g->'kind','source',route->'source','entries',es));
 end loop;
 return labels;
exception when data_exception then return null;
end $$;
revoke all on function sb_v11_direct_private.frozen_copy_labels758(jsonb,jsonb,text,uuid,bigint,text) from public,anon,authenticated,service_role;
create function sb_v11_direct_private.read_studio_copy758(p_site uuid,p_site_revision bigint,p_candidate uuid,p_copy_revision bigint)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid();r sb_v11_direct_private.studio_direct_candidates757%rowtype;labels jsonb;fresh jsonb;state text:='review-required';
begin
 if a is null or p_site is null or p_candidate is null or p_site_revision is null or p_copy_revision is null or p_copy_revision not between 1 and p_site_revision or current_setting('transaction_isolation')<>'read committed' then raise exception 'Invalid private copy scope' using errcode='22023';end if;
 perform sb_v11_direct_private.studio_direct_summary751(p_site,p_site_revision);
 select * into r from sb_v11_direct_private.studio_direct_candidates757 x where x.id=p_candidate and x.owner_id=a and x.site_id=p_site and x.revision=p_copy_revision for share;
 if not found then raise exception 'Private copy unavailable' using errcode='42501';end if;
 labels:=sb_v11_direct_private.frozen_copy_labels758(r.snapshot,r.manifest,r.manifest_key,r.site_id,r.revision,r.review_stamp);
 if labels is null then raise exception 'Private copy evidence unavailable' using errcode='42501';end if;
 if p_site_revision<>p_copy_revision then state:='historical';
 else
  begin
   fresh:=sb_v11_direct_private.prepare_studio_direct_capture756(p_site,p_site_revision,r.review_stamp);
   if fresh->'manifest' is not distinct from r.manifest and fresh->>'manifestKey'=r.manifest_key and fresh->>'reviewStamp'=r.review_stamp then state:='matches-current-private-draft';end if;
  exception when insufficient_privilege then state:='review-required';
  end;
 end if;
 return jsonb_build_object('ok',true,'id',r.id,'siteId',r.site_id,'revision',r.revision,'siteRevision',p_site_revision,'version',3,'createdAt',r.created_at,'state',state,'audience','owner-only','publishEnabled',false,'playbackEnabled',false,'placements',labels);
end $$;
revoke all on function sb_v11_direct_private.read_studio_copy758(uuid,bigint,uuid,bigint) from public,anon,authenticated,service_role;
commit;
