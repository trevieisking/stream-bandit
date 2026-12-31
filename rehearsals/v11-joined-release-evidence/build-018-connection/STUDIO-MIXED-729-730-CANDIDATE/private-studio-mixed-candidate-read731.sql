-- LOCAL ONLY. Scoped historical V2 candidate reader/current metadata review and exact draft export.
-- Current states are metadata checks, not licence validation, entitlement, or provider playback verification.
begin;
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
