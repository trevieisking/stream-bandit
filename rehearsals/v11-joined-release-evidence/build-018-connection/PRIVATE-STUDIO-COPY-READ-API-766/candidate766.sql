-- LOCAL ONLY: narrow owner-private read-only UI contract, no capture/discard,
-- publication, playback, old reader change or new source disclosure.
begin;
create function public.sb_v11_private_studio_copies766(p_site uuid,p_site_revision bigint)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=sb_v11_direct_private.actor_copy_impact759();r jsonb;
begin
 r:=sb_v11_direct_private.list_studio_copies757(p_site,p_site_revision);
 if r->'ok' is distinct from 'true'::jsonb or r->>'siteId' is distinct from p_site::text or r->'revision' is distinct from to_jsonb(p_site_revision) or jsonb_typeof(r->'candidates') is distinct from 'array' then raise exception 'Private copy list unavailable' using errcode='42501';end if;
 return r||jsonb_build_object('publishEnabled',false,'playbackEnabled',false);
end$$;
create function public.sb_v11_private_studio_copy766(p_site uuid,p_site_revision bigint,p_candidate uuid,p_copy_revision bigint,p_view text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=sb_v11_direct_private.actor_copy_impact759();listed jsonb;item jsonb;copy jsonb;ss jsonb;vs jsonb;placement jsonb;ent jsonb;current jsonb;entries jsonb;out jsonb:='[]';n int:=0;v int;
begin
 if p_view is null or p_view not in('detail','export') or p_candidate is null or p_copy_revision is null or p_copy_revision not between 1 and p_site_revision then raise exception 'Invalid private copy view' using errcode='22023';end if;
 listed:=sb_v11_direct_private.list_studio_copies757(p_site,p_site_revision);
 select value into item from jsonb_array_elements(listed->'candidates') where value->>'id'=p_candidate::text and value->'revision'=to_jsonb(p_copy_revision);
 if not found then raise exception 'Private copy unavailable' using errcode='42501';end if;
 v:=(item->>'version')::int;
 -- Preserve legacy reader and export paths rather than reinterpreting V1/V2.
 if v in(1,2) then return jsonb_build_object('ok',true,'siteId',p_site,'siteRevision',p_site_revision,'candidate',item,'legacyReaderRequired',true,'publishEnabled',false,'playbackEnabled',false);end if;
 if v<>3 then raise exception 'Private copy version unavailable' using errcode='42501';end if;
 if p_view='export' then
  return jsonb_build_object('ok',true,'siteId',p_site,'siteRevision',p_site_revision,'candidate',item,'legacyReaderRequired',false,'export',sb_v11_direct_private.export_copy_metadata759(p_site,p_site_revision,p_candidate,p_copy_revision),'publishEnabled',false,'playbackEnabled',false);
 end if;
 copy:=sb_v11_direct_private.read_studio_copy758(p_site,p_site_revision,p_candidate,p_copy_revision);
 ss:=sb_v11_direct_private.frozen_source_status763(p_site,p_site_revision,p_candidate,p_copy_revision);
 vs:=sb_v11_direct_private.frozen_video_status764(p_site,p_site_revision,p_candidate,p_copy_revision);
 if copy->'ok' is distinct from 'true'::jsonb or copy->'id' is distinct from to_jsonb(p_candidate) or copy->'revision' is distinct from to_jsonb(p_copy_revision)
 or copy->'publishEnabled' is distinct from 'false'::jsonb or copy->'playbackEnabled' is distinct from 'false'::jsonb
 or ss->'ok' is distinct from 'true'::jsonb or vs->'ok' is distinct from 'true'::jsonb or ss->'id' is distinct from copy->'id' or vs->'id' is distinct from copy->'id'
 or ss->'revision' is distinct from copy->'revision' or vs->'revision' is distinct from copy->'revision' or ss->'currentState' is distinct from copy->'state' or vs->'currentState' is distinct from copy->'state'
 or ss->'publishEnabled' is distinct from 'false'::jsonb or ss->'playbackEnabled' is distinct from 'false'::jsonb or vs->'publishEnabled' is distinct from 'false'::jsonb or vs->'playbackEnabled' is distinct from 'false'::jsonb
 or jsonb_typeof(copy->'placements') is distinct from 'array' or jsonb_typeof(ss->'sourceStates') is distinct from 'array' or jsonb_typeof(vs->'videoStates') is distinct from 'array'
 then raise exception 'Private copy status unavailable' using errcode='42501';end if;
 for placement in select value from jsonb_array_elements(copy->'placements') loop
  entries:='[]';
  for ent in select value from jsonb_array_elements(placement->'entries') loop
   n:=n+1;if n>1000 then raise exception 'Private copy view limit' using errcode='22023';end if;
   select value into current from jsonb_array_elements(case when ent->>'kind'='video' then vs->'videoStates' else ss->'sourceStates' end) where value->'pageId'=placement->'pageId' and value->'blockId'=placement->'blockId' and value->'position'=ent->'position' and value->'kind'=ent->'kind';
   if not found or (select count(*) from jsonb_array_elements(case when ent->>'kind'='video' then vs->'videoStates' else ss->'sourceStates' end) where value->'pageId'=placement->'pageId' and value->'blockId'=placement->'blockId' and value->'position'=ent->'position' and value->'kind'=ent->'kind')<>1 then raise exception 'Private copy position unavailable' using errcode='42501';end if;
   if ent->>'kind'='video' then
    if (select count(*) from jsonb_object_keys(current))<>7 or current->>'eligibility' not in('unavailable','withdrawn','private-eligible-reference','legacy-reference-only') or current->>'currentRights' not in('not-verified','not-recorded','withdrawn','current-declaration','source-changed') or current->>'currentIntent' not in('unrecorded','private','public') then raise exception 'Private video status unavailable' using errcode='42501';end if;
    current:=jsonb_build_object('eligibility',current->'eligibility','rights',current->'currentRights','intent',current->'currentIntent');
   else
    if ent->>'kind' not in('external','direct') or (select count(*) from jsonb_object_keys(current))<>5 or current->>'state' not in('unavailable','withdrawn','review-required','reference-recorded') then raise exception 'Private source status unavailable' using errcode='42501';end if;
    current:=jsonb_build_object('state',current->'state');
   end if;
   entries:=entries||jsonb_build_array(ent||jsonb_build_object('currentStatus',current));
  end loop;
  out:=out||jsonb_build_array(placement||jsonb_build_object('entries',entries));
 end loop;
 if n<>jsonb_array_length(ss->'sourceStates')+jsonb_array_length(vs->'videoStates') or sb_v11_direct_private.read_studio_copy758(p_site,p_site_revision,p_candidate,p_copy_revision) is distinct from copy then raise exception 'Private copy changed' using errcode='42501';end if;
 return jsonb_build_object('ok',true,'siteId',p_site,'siteRevision',p_site_revision,'candidate',item,'legacyReaderRequired',false,'copy',copy||jsonb_build_object('placements',out),'publishEnabled',false,'playbackEnabled',false);
end$$;
create function public.sb_v11_private_studio_copy_impact766(p_kind text,p_target uuid,p_revision bigint)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=sb_v11_direct_private.actor_copy_impact759();delta jsonb;legacy_merged jsonb;
begin
 delta:=sb_v11_direct_private.copy_impact759(p_kind,p_target,p_revision);
 if p_kind='account' then legacy_merged:=sb_v11_direct_private.closure_impact761();
 elsif p_kind='site' then legacy_merged:=sb_v11_direct_private.site_impact760(p_target,p_revision);
 elsif p_kind='video' then legacy_merged:=sb_v11_direct_private.upload_impact761(p_target);
 elsif p_kind='playlist' then legacy_merged:=sb_v11_direct_private.playlist_impact760(p_target,p_revision);
 elsif p_kind in('channel','collection') then legacy_merged:=sb_v11_direct_private.group_impact760(p_kind,p_target);
 elsif p_kind in('direct','external') then legacy_merged:=null;
 else raise exception 'Invalid impact kind' using errcode='22023';end if;
 if legacy_merged is not null and (legacy_merged->'savedReleaseCopies' is null or (legacy_merged->>'savedReleaseCopies')::bigint<(delta->>'directInclusiveSavedCopies')::bigint) then raise exception 'Private impact inconsistent' using errcode='42501';end if;
 return jsonb_build_object('ok',true,'kind',p_kind,'targetId',p_target,'revision',p_revision,'v3Impact',delta,'combinedImpact',legacy_merged,'legacyImpactIncluded',legacy_merged is not null,'removalEnabled',false,'publishEnabled',false,'playbackEnabled',false);
end$$;
revoke all on function public.sb_v11_private_studio_copies766(uuid,bigint),public.sb_v11_private_studio_copy766(uuid,bigint,uuid,bigint,text),public.sb_v11_private_studio_copy_impact766(text,uuid,bigint) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_private_studio_copies766(uuid,bigint),public.sb_v11_private_studio_copy766(uuid,bigint,uuid,bigint,text),public.sb_v11_private_studio_copy_impact766(text,uuid,bigint) to authenticated;
commit;
