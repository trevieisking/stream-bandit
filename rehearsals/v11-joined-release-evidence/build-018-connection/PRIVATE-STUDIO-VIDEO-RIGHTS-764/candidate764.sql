-- LOCAL ONLY: current video rights/eligibility state for historical private copy.
-- Never a playback grant, public declaration, source locator or mutation.
begin;
do $$begin
 if md5(pg_get_functiondef('sb_v11_group_guard.private_video_eligible(uuid,uuid)'::regprocedure)) is distinct from 'ecc64a812fccd6c0bbdf60870c5a7503'
 or md5(pg_get_functiondef('public.sb_v11_video_rights_draft(text,uuid,integer,text,boolean)'::regprocedure)) is distinct from 'dc55cdeeedb11202d6e2c695c5df1960'
 then raise exception 'Exact installed video rights prerequisites changed';end if;
end$$;
create function sb_v11_direct_private.frozen_video_status764(p_site uuid,p_site_revision bigint,p_candidate uuid,p_copy_revision bigint)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid();checked jsonb;r sb_v11_direct_private.studio_direct_candidates757%rowtype;route jsonb;p jsonb;e jsonb;ref jsonb;out jsonb:='[]';mid uuid;pos int;was_private boolean;m record;d record;eligibility text;rights text;intent text;source_version text;
begin
 checked:=sb_v11_direct_private.read_studio_copy758(p_site,p_site_revision,p_candidate,p_copy_revision);
 if checked->'ok' is distinct from 'true'::jsonb or checked->'publishEnabled' is distinct from 'false'::jsonb or checked->'playbackEnabled' is distinct from 'false'::jsonb then raise exception 'Private copy unavailable' using errcode='42501';end if;
 select * into r from sb_v11_direct_private.studio_direct_candidates757 c where c.id=p_candidate and c.owner_id=a and c.site_id=p_site and c.revision=p_copy_revision for share;
 if not found then raise exception 'Private copy unavailable' using errcode='42501';end if;
 for route in select value from jsonb_array_elements(r.manifest->'placementKinds') loop
  if route->>'source'='native' then
   select value into p from jsonb_array_elements(r.manifest->'groups') where value->'pageId'=route->'pageId' and value->'blockId'=route->'blockId';
  else
   select value into p from jsonb_array_elements(r.manifest->(route->>'source')->'placements') where value->'pageId'=route->'pageId' and value->'blockId'=route->'blockId';
  end if;
  pos:=-1;
  for e in select value from jsonb_array_elements(case when route->>'source'='native' then p->'titles' else p->'entries' end) loop
   pos:=pos+1;
   if route->>'source'='native' then mid:=(e->>'titleId')::uuid;was_private:=coalesce((e->>'privateUpload')::boolean,false);
   else ref:=e->'ref';if ref->>'kind'<>'video' then continue;end if;mid:=(ref->>'id')::uuid;was_private:=(ref->>'privateUpload')::boolean;end if;
   eligibility:='unavailable';rights:='not-verified';intent:='unrecorded';m:=null;d:=null;
   select x.status,x.source_type,x.video_url,x.mux_playback_url,x.duration_seconds,x.tags,x.v11_visibility_intent into m from public.sb_movies x where x.id=mid and x.owner_id=a for share;
   if found then
    if '__sb_v11_private_removed_v1'=any(m.tags) then eligibility:='withdrawn';
    elsif was_private and sb_v11_group_guard.private_video_eligible(a,mid) then
     eligibility:='private-eligible-reference';intent:=coalesce(m.v11_visibility_intent,'private');
     source_version:=encode(sha256(convert_to(jsonb_build_array(m.source_type,m.video_url,m.mux_playback_url,m.duration_seconds)::text,'UTF8')),'hex');
     select x.owner_id,x.source_version,x.state,x.declaration_version into d from public.sb_v11_video_rights_declarations x where x.movie_id=mid for share;
     if not found then rights:='not-recorded';
     elsif d.owner_id<>a or d.declaration_version<>1 then rights:='not-verified';
     elsif d.state='withdrawn' then rights:='withdrawn';
     elsif d.state='declared' and d.source_version=source_version then rights:='current-declaration';
     elsif d.state='declared' then rights:='source-changed';end if;
    elsif not was_private and m.status='published' then eligibility:='legacy-reference-only';end if;
   end if;
   out:=out||jsonb_build_array(jsonb_build_object('pageId',route->'pageId','blockId',route->'blockId','position',pos,'kind','video','eligibility',eligibility,'currentRights',rights,'currentIntent',intent));
  end loop;
 end loop;
 return jsonb_build_object('ok',true,'id',r.id,'revision',r.revision,'currentState',checked->'state','videoStates',out,'publishEnabled',false,'playbackEnabled',false);
end$$;
revoke all on function sb_v11_direct_private.frozen_video_status764(uuid,bigint,uuid,bigint) from public,anon,authenticated,service_role;
commit;
