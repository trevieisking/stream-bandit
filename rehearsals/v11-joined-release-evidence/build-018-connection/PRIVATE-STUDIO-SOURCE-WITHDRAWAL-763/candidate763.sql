-- LOCAL ONLY: frozen owner-private source availability status; no source locator,
-- playback authorization, change to existing source removal, or new FK to source rows.
begin;
do $$begin
 if md5(pg_get_functiondef('sb_v11_direct_private.command(text,uuid,bigint,uuid,text,text,text,text,boolean,boolean)'::regprocedure)) is distinct from '0b64a6fe4a180451b579fd95fff50473'
 or md5(pg_get_functiondef('sb_v11_direct_private.group_assignment(text,uuid,bigint,bigint,jsonb,uuid,boolean)'::regprocedure)) is distinct from 'a4fb359abae47d85ad2e0245c7002f9b'
 or md5(pg_get_functiondef('sb_v11_direct_private.mixed_queue748(text,text,uuid,text,bigint,integer,jsonb,boolean)'::regprocedure)) is distinct from '1f6f18f2d7efdd021255a0490f906457'
 or md5(pg_get_functiondef('sb_v11_direct_private.retire_group_assignment745()'::regprocedure)) is distinct from '6fd5fe61433198dcbd051e14faf0b70e'
 or md5(pg_get_functiondef('sb_v11_external_private.command(text,uuid,bigint,uuid,text,text,text,text,boolean,boolean)'::regprocedure)) is distinct from 'd1bfaf1288b58db28ff7a978338c2f12'
 or md5(pg_get_functiondef('sb_v11_external_private.group_assignment(text,uuid,bigint,bigint,jsonb,uuid,boolean)'::regprocedure)) is distinct from 'f9bca0d4a35b568b57a1c425c20c6143'
 then raise exception 'Exact installed source retirement prerequisites changed';end if;
end$$;
create function sb_v11_direct_private.frozen_source_status763(p_site uuid,p_site_revision bigint,p_candidate uuid,p_copy_revision bigint)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid();checked jsonb;r sb_v11_direct_private.studio_direct_candidates757%rowtype;route jsonb;p jsonb;e jsonb;ref jsonb;out jsonb:='[]';kind text;s record;asgn record;state text;
begin
 -- Existing reader proves current owner/session/site and frozen digest/shape,
 -- even when historical, but explicitly never authorizes playback.
 checked:=sb_v11_direct_private.read_studio_copy758(p_site,p_site_revision,p_candidate,p_copy_revision);
 if checked->'ok' is distinct from 'true'::jsonb or checked->'publishEnabled' is distinct from 'false'::jsonb or checked->'playbackEnabled' is distinct from 'false'::jsonb then raise exception 'Private copy unavailable' using errcode='42501';end if;
 select * into r from sb_v11_direct_private.studio_direct_candidates757 c where c.id=p_candidate and c.owner_id=a and c.site_id=p_site and c.revision=p_copy_revision for share;
 if not found then raise exception 'Private copy unavailable' using errcode='42501';end if;
 for route in select value from jsonb_array_elements(r.manifest->'placementKinds') loop
  if route->>'source' not in('direct','mixed') then continue;end if;
  select value into p from jsonb_array_elements(r.manifest->(route->>'source')->'placements') where value->'pageId'=route->'pageId' and value->'blockId'=route->'blockId';
  for e in select value from jsonb_array_elements(p->'entries') loop
   ref:=e->'ref';kind:=ref->>'kind';if kind not in('direct','external') then continue;end if;
   state:='unavailable';s:=null;asgn:=null;
   if kind='direct' then
    select d.active,d.revision,d.rights_confirmed_at into s from sb_v11_direct_private.drafts d where d.id=(ref->>'id')::uuid and d.owner_id=a for share;
    if found then
     if not s.active or s.rights_confirmed_at is null then state:='withdrawn';
     elsif s.revision<>(ref->>'sourceRevision')::bigint then state:='review-required';
     else
      select d.revision,d.source_revision,d.refs into asgn from sb_v11_direct_private.group_assignments d where d.source_id=(ref->>'id')::uuid and d.owner_id=a for share;
      if found and asgn.revision=(ref->>'assignmentRevision')::bigint and asgn.source_revision=s.revision and exists(select from jsonb_array_elements(asgn.refs) q where q->>'id'=p->>'groupId' and q->>'kind'=p->>'kind') then state:='reference-recorded';else state:='review-required';end if;
     end if;
    end if;
   else
    select d.active,d.revision,d.rights_confirmed_at into s from sb_v11_external_private.drafts d where d.id=(ref->>'id')::uuid and d.owner_id=a for share;
    if found then
     if not s.active or s.rights_confirmed_at is null then state:='withdrawn';
     elsif s.revision<>(ref->>'sourceRevision')::bigint then state:='review-required';
     else
      select d.revision,d.source_revision,d.refs into asgn from sb_v11_external_private.group_assignments d where d.source_id=(ref->>'id')::uuid and d.owner_id=a for share;
      if found and asgn.revision=(ref->>'assignmentRevision')::bigint and asgn.source_revision=s.revision and exists(select from jsonb_array_elements(asgn.refs) q where q->>'id'=p->>'groupId' and q->>'kind'=p->>'kind') then state:='reference-recorded';else state:='review-required';end if;
     end if;
    end if;
   end if;
   -- Only location + position + status. No source ID, locator, grant, or claim of playability.
   out:=out||jsonb_build_array(jsonb_build_object('pageId',route->'pageId','blockId',route->'blockId','position',e->'position','kind',kind,'state',state));
  end loop;
 end loop;
 return jsonb_build_object('ok',true,'id',r.id,'revision',r.revision,'currentState',checked->'state','sourceStates',out,'publishEnabled',false,'playbackEnabled',false);
end$$;
revoke all on function sb_v11_direct_private.frozen_source_status763(uuid,bigint,uuid,bigint) from public,anon,authenticated,service_role;
commit;
