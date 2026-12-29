-- SB724 candidate: owner-only read-only review of current mixed placements.
-- Does not capture a release, write an approval, grant playback, or change existing guards.
begin;
do $$begin
 if md5(pg_get_functiondef('sb_v11_external_private.studio_mixed_summary(uuid,bigint)'::regprocedure)) is distinct from '3cac520af10ef46d92be11a2af4a6383'
 or md5(pg_get_functiondef('sb_v11_external_private.studio_mixed_binding(text,uuid,uuid,uuid,bigint,text,bigint,text,bigint,uuid,boolean)'::regprocedure)) is distinct from '335885c84fdc6217b19ac18c6812a518'
 or md5(pg_get_functiondef('sb_v11_external_private.mixed_group_queue(text,text,uuid,text,bigint,integer,jsonb,boolean)'::regprocedure)) is distinct from 'a47dc756dfaf3a9ea26e37d070d868ec' then raise exception 'Exact Studio review dependencies changed';end if;
end$$;
create function sb_v11_external_private.studio_mixed_release_review(p_site uuid,p_revision bigint,p_review_stamp text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid();s jsonb;b jsonb;r jsonb;q jsonb;e jsonb;rows jsonb:='[]'::jsonb;entries jsonb;proof jsonb:='[]'::jsonb;stamp text;audience text;intent text;disposition text;status text:='current';n int:=0;pos int;
begin
 if p_site is null or p_revision is null or p_revision not between 1 and 9007199254740990 or (p_review_stamp is not null and p_review_stamp!~'^[a-f0-9]{64}$') or current_setting('transaction_isolation')<>'read committed' then raise exception 'Invalid review' using errcode='22023';end if;
 -- Exact existing caller/site/session checks, owner locks 11 -> 23 and site-row sharing. No raw customer access.
 s:=sb_v11_external_private.studio_mixed_summary(p_site,p_revision);
 if s is null or s->>'ok' is distinct from 'true' or jsonb_typeof(s->'bindings') is distinct from 'array' then raise exception 'Review unavailable' using errcode='42501';end if;
 if jsonb_array_length(s->'bindings')>32 then
  return jsonb_build_object('ok',true,'siteId',p_site,'siteRevision',p_revision,'state','review-limit','reviewStamp',null,'placements','[]'::jsonb,'publishEnabled',false);
 end if;
 for b in select value from jsonb_array_elements(s->'bindings') loop
  entries:='[]'::jsonb;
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
    audience:='owner-only';disposition:='private-external-link';
   elsif e->>'kind'='video' then
    -- Existing queue locks the precise movie row. Recheck owner and intent; public intent alone is never eligibility.
    select m.v11_visibility_intent into intent from public.sb_movies m where m.id=(e->>'id')::uuid and m.owner_id=a for share;
    if not found then raise exception 'Review unavailable' using errcode='42501';end if;
    audience:=case when e->>'privateUpload'='true' or intent='private' then 'owner-only' when intent='public' then 'public-intent' else 'unrecorded' end;
    disposition:=case audience when 'owner-only' then 'private-native' when 'public-intent' then 'separate-public-proof-required' else 'audience-unrecorded' end;
   else raise exception 'Review unavailable' using errcode='42501';end if;
   if e->>'title' is null or length(e->>'title') not between 1 and 240 or e->>'title'~'[[:cntrl:]]' then raise exception 'Review unavailable' using errcode='42501';end if;
   entries:=entries||jsonb_build_array(jsonb_build_object('position',pos,'kind',e->>'kind','title',e->>'title','audience',audience,'hold',disposition));
   pos:=pos+1;
  end loop;
  rows:=rows||jsonb_build_array(jsonb_build_object('pageId',b->'pageId','blockId',b->'blockId','bindingRevision',b->'bindingRevision','state','current','entries',entries));
  -- Exact current typed source identity/revisions, order, placement generation and audience. Raw queue never returned.
  proof:=proof||jsonb_build_array(jsonb_build_array(b,r,q,entries));
 end loop;
 if jsonb_array_length(rows)=0 then status:='empty';end if;
 stamp:=encode(sha256(convert_to(jsonb_build_array('sb724-owner-review-v1',p_site,p_revision,s,proof)::text,'UTF8')),'hex');
 -- Existing review may be checked, never silently substitute current content on mismatch.
 if p_review_stamp is not null and p_review_stamp<>stamp then
  return jsonb_build_object('ok',true,'siteId',p_site,'siteRevision',p_revision,'state','changed','reviewStamp',null,'placements','[]'::jsonb,'publishEnabled',false);
 end if;
 return jsonb_build_object('ok',true,'siteId',p_site,'siteRevision',p_revision,'state',status,'reviewStamp',stamp,'placements',rows,'publishEnabled',false);
end$$;
revoke all on function sb_v11_external_private.studio_mixed_release_review(uuid,bigint,text) from public,anon,authenticated,service_role;
grant execute on function sb_v11_external_private.studio_mixed_release_review(uuid,bigint,text) to authenticated;
create function public.sb_v11_private_studio_mixed_release_review(p_site uuid,p_revision bigint,p_review_stamp text)
returns jsonb language sql security invoker set search_path='' as $$select sb_v11_external_private.studio_mixed_release_review(p_site,p_revision,p_review_stamp)$$;
revoke all on function public.sb_v11_private_studio_mixed_release_review(uuid,bigint,text) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_private_studio_mixed_release_review(uuid,bigint,text) to authenticated;
commit;
