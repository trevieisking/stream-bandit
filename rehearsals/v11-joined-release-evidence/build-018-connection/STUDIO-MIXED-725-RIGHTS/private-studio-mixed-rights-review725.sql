-- SB725 candidate: read-only review of exact existing rights declarations alongside current mixed placements.
-- Does not capture a release, write an approval, grant playback, or change existing guards.
begin;
do $$begin
 if md5(pg_get_functiondef('sb_v11_external_private.studio_mixed_release_review(uuid,bigint,text)'::regprocedure)) is distinct from '771ce0b1491bcf76f6b23dd90290f195'
 or md5(pg_get_functiondef('public.sb_v11_video_rights_draft(text,uuid,integer,text,boolean)'::regprocedure)) is distinct from 'dc55cdeeedb11202d6e2c695c5df1960'
 or md5(pg_get_functiondef('sb_v11_external_private.studio_mixed_summary(uuid,bigint)'::regprocedure)) is distinct from '3cac520af10ef46d92be11a2af4a6383'
 or md5(pg_get_functiondef('sb_v11_external_private.studio_mixed_binding(text,uuid,uuid,uuid,bigint,text,bigint,text,bigint,uuid,boolean)'::regprocedure)) is distinct from '335885c84fdc6217b19ac18c6812a518'
 or md5(pg_get_functiondef('sb_v11_external_private.mixed_group_queue(text,text,uuid,text,bigint,integer,jsonb,boolean)'::regprocedure)) is distinct from 'a47dc756dfaf3a9ea26e37d070d868ec' then raise exception 'Exact Studio review dependencies changed';end if;
end$$;
create function sb_v11_external_private.studio_mixed_rights_review(p_site uuid,p_revision bigint,p_review_stamp text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid();s jsonb;b jsonb;r jsonb;q jsonb;e jsonb;rows jsonb:='[]'::jsonb;entries jsonb;proof jsonb:='[]'::jsonb;stamp text;audience text;intent text;disposition text;status text:='current';n int:=0;pos int;m record;d record;rights text;requested text;source_version text;rights_proof jsonb;entry_proofs jsonb;
begin
 if p_site is null or p_revision is null or p_revision not between 1 and 9007199254740990 or (p_review_stamp is not null and p_review_stamp!~'^[a-f0-9]{64}$') or current_setting('transaction_isolation')<>'read committed' then raise exception 'Invalid review' using errcode='22023';end if;
 -- Exact existing caller/site/session checks, owner locks 11 -> 23 and site-row sharing. No raw customer access.
 s:=sb_v11_external_private.studio_mixed_summary(p_site,p_revision);
 if s is null or s->>'ok' is distinct from 'true' or jsonb_typeof(s->'bindings') is distinct from 'array' then raise exception 'Review unavailable' using errcode='42501';end if;
 if jsonb_array_length(s->'bindings')>32 then
  return jsonb_build_object('ok',true,'siteId',p_site,'siteRevision',p_revision,'state','review-limit','reviewStamp',null,'placements','[]'::jsonb,'publishEnabled',false);
 end if;
 for b in select value from jsonb_array_elements(s->'bindings') loop
  entries:='[]'::jsonb;entry_proofs:='[]'::jsonb;
  if b->>'designCurrent'='true' then
   r:=sb_v11_external_private.studio_mixed_binding('read',p_site,(b->>'pageId')::uuid,(b->>'blockId')::uuid,p_revision,null,null,null,null,null,false);
  else r:=null;end if;
  if r is null or r->>'status' is distinct from 'bound' or r->'bindingRevision' is distinct from b->'bindingRevision' then
   status:='needs-review';
   rows:=rows||jsonb_build_array(jsonb_build_object('pageId',b->'pageId','blockId',b->'blockId','bindingRevision',b->'bindingRevision','state','needs-review','entries',entries));
   proof:=proof||jsonb_build_array(jsonb_build_array(b,r));
   continue;
  end if;
  q:=sb_v11_external_private.studio_mixed_binding('queue',p_site,(b->>'pageId')::uuid,(b->>'blockId')::uuid,p_revision,r->>'siteStamp',(b->>'bindingRevision')::bigint,null,null,null,true);
  if q is null or q->>'ok' is distinct from 'true' or jsonb_typeof(q->'queue'->'entries') is distinct from 'array' then raise exception 'Review unavailable' using errcode='42501';end if;
  n:=n+jsonb_array_length(q->'queue'->'entries');
  if n>400 then
   return jsonb_build_object('ok',true,'siteId',p_site,'siteRevision',p_revision,'state','review-limit','reviewStamp',null,'placements','[]'::jsonb,'publishEnabled',false);
  end if;
  pos:=0;
  for e in select value from jsonb_array_elements(q->'queue'->'entries') loop
   if e->>'kind'='external' then
    audience:='owner-only';disposition:='private-external-link';requested:='private';rights:='private-link-only';rights_proof:=null;
   elsif e->>'kind'='video' then
    -- Existing queue locks the precise movie row. Recheck owner and intent; public intent alone is never eligibility.
    select x.id,x.status,x.source_type,x.video_url,x.mux_playback_url,x.duration_seconds,x.tags,x.v11_visibility_intent into m from public.sb_movies x where x.id=(e->>'id')::uuid and x.owner_id=a for share;
    if not found then raise exception 'Review unavailable' using errcode='42501';end if;
    intent:=m.v11_visibility_intent;
    requested:=case when intent in ('private','public') then intent else 'unrecorded' end;
    rights:='not-eligible';rights_proof:=null;
    -- Same source digest and eligibility as the existing owner declaration. Never infer a licence or access.
    if m.status='draft' and m.source_type='mux' and '__sb_v11_owner_upload_v1'=any(m.tags)
      and not('__sb_v11_private_removed_v1'=any(m.tags))
      and m.video_url=m.mux_playback_url and m.video_url~'^https://stream[.]mux[.]com/[A-Za-z0-9_-]{5,128}[.]m3u8$' then
     source_version:=encode(sha256(convert_to(jsonb_build_array(m.source_type,m.video_url,m.mux_playback_url,m.duration_seconds)::text,'UTF8')),'hex');
     select x.owner_id,x.source_version,x.revision,x.state,x.declaration_version into d from public.sb_v11_video_rights_declarations x where x.movie_id=m.id for share;
     if not found then rights:='not-recorded';rights_proof:=jsonb_build_array(source_version,null);
     else
      if d.owner_id<>a or d.declaration_version<>1 or d.state not in ('declared','withdrawn') then raise exception 'Review unavailable' using errcode='42501';end if;
      rights:=case when d.state='withdrawn' then 'withdrawn' when d.source_version=source_version then 'current-declaration' else 'source-changed' end;
      rights_proof:=jsonb_build_array(source_version,d.source_version,d.revision,d.state,d.declaration_version);
     end if;
    end if;
    audience:=case when e->>'privateUpload'='true' or intent='private' then 'owner-only' when intent='public' then 'public-intent' else 'unrecorded' end;
    disposition:=case audience when 'owner-only' then 'private-native' when 'public-intent' then 'separate-public-proof-required' else 'audience-unrecorded' end;
   else raise exception 'Review unavailable' using errcode='42501';end if;
   if e->>'title' is null or length(e->>'title') not between 1 and 240 or e->>'title'~'[[:cntrl:]]' then raise exception 'Review unavailable' using errcode='42501';end if;
   entries:=entries||jsonb_build_array(jsonb_build_object('position',pos,'kind',e->>'kind','title',e->>'title','audience',audience,'hold',disposition,'requestedVisibility',requested,'rightsState',rights));
   entry_proofs:=entry_proofs||jsonb_build_array(rights_proof);
   pos:=pos+1;
  end loop;
  rows:=rows||jsonb_build_array(jsonb_build_object('pageId',b->'pageId','blockId',b->'blockId','bindingRevision',b->'bindingRevision','state','current','entries',entries));
  -- Exact current typed source identity/revisions, order, placement generation and audience. Raw queue never returned.
  proof:=proof||jsonb_build_array(jsonb_build_array(b,r,q,entries,entry_proofs));
 end loop;
 if jsonb_array_length(rows)=0 then status:='empty';end if;
 stamp:=encode(sha256(convert_to(jsonb_build_array('sb725-owner-rights-review-v1',p_site,p_revision,s,proof)::text,'UTF8')),'hex');
 -- Existing review may be checked, never silently substitute current content on mismatch.
 if p_review_stamp is not null and p_review_stamp<>stamp then
  return jsonb_build_object('ok',true,'siteId',p_site,'siteRevision',p_revision,'state','changed','reviewStamp',null,'placements','[]'::jsonb,'publishEnabled',false);
 end if;
 return jsonb_build_object('ok',true,'siteId',p_site,'siteRevision',p_revision,'state',status,'reviewStamp',stamp,'placements',rows,'publishEnabled',false);
end$$;
revoke all on function sb_v11_external_private.studio_mixed_rights_review(uuid,bigint,text) from public,anon,authenticated,service_role;
grant execute on function sb_v11_external_private.studio_mixed_rights_review(uuid,bigint,text) to authenticated;
create function public.sb_v11_private_studio_mixed_rights_review(p_site uuid,p_revision bigint,p_review_stamp text)
returns jsonb language sql security invoker set search_path='' as $$select sb_v11_external_private.studio_mixed_rights_review(p_site,p_revision,p_review_stamp)$$;
revoke all on function public.sb_v11_private_studio_mixed_rights_review(uuid,bigint,text) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_private_studio_mixed_rights_review(uuid,bigint,text) to authenticated;
commit;
