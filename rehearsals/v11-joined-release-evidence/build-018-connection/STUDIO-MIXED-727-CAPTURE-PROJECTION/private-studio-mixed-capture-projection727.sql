-- SB727 LOCAL preparation only. Internal exact typed supplement to future immutable private capture.
-- Existing release_candidates constraint, frozen manifests, capture hold and public publish remain unchanged.
begin;
do $$begin
 if md5(pg_get_functiondef('sb_v11_external_private.studio_mixed_rights_review(uuid,bigint,text)'::regprocedure)) is distinct from 'c56d13efca6c9603e026e77771917fd9'
 or md5(pg_get_functiondef('sb_v11_external_private.studio_mixed_summary(uuid,bigint)'::regprocedure)) is distinct from '3cac520af10ef46d92be11a2af4a6383'
 or md5(pg_get_functiondef('sb_v11_external_private.studio_mixed_binding(text,uuid,uuid,uuid,bigint,text,bigint,text,bigint,uuid,boolean)'::regprocedure)) is distinct from '335885c84fdc6217b19ac18c6812a518'
 or md5(pg_get_functiondef('sb_v11_external_private.mixed_group_queue(text,text,uuid,text,bigint,integer,jsonb,boolean)'::regprocedure)) is distinct from 'a47dc756dfaf3a9ea26e37d070d868ec'
 or md5(pg_get_functiondef('sb_v11_external_private.hold_studio_mixed_capture()'::regprocedure)) is distinct from 'be4b31c1ef133127cd74ad809b407954' then raise exception 'Exact capture readiness dependencies changed';end if;
end$$;
create function sb_v11_external_private.project_studio_mixed_capture(p_site uuid,p_revision bigint,p_review_stamp text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid();review jsonb;again jsonb;site jsonb;site_summary jsonb;row jsonb;binding jsonb;queue jsonb;item jsonb;labels jsonb;label jsonb;refs jsonb;ref jsonb;placements jsonb:='[]'::jsonb;body jsonb;count_items int:=0;pos int;
begin
 if p_site is null or p_revision is null or p_revision not between 1 and 9007199254740990 or p_review_stamp is null or p_review_stamp!~'^[a-f0-9]{64}$' or current_setting('transaction_isolation')<>'read committed' then raise exception 'Invalid mixed capture projection' using errcode='22023';end if;
 -- Existing authenticated-owner/session/site checks and exact 11->23->713 locks plus source/rights row locks.
 review:=sb_v11_external_private.studio_mixed_rights_review(p_site,p_revision,p_review_stamp);
 if review is null or review->>'ok' is distinct from 'true' or review->>'state' is distinct from 'current' or review->>'reviewStamp' is distinct from p_review_stamp or review->'publishEnabled' is distinct from 'false'::jsonb then raise exception 'Mixed review changed; capture is held' using errcode='42501';end if;
 site_summary:=sb_v11_external_private.studio_mixed_summary(p_site,p_revision);
 if site_summary is null or site_summary->>'ok' is distinct from 'true' or jsonb_typeof(site_summary->'bindings') is distinct from 'array' or jsonb_array_length(site_summary->'bindings') not between 1 and 32 or jsonb_array_length(site_summary->'bindings')<>jsonb_array_length(review->'placements') then raise exception 'Mixed placement unavailable' using errcode='42501';end if;
 select x.settings_json into site from public.sb_site_pages x where x.id=p_site and x.owner_id=a and x.v11_revision=p_revision and x.page_type='v11_account_draft' and x.status='draft' for share;
 if not found or jsonb_typeof(site) is distinct from 'object' or octet_length(site::text)>180000 then raise exception 'Site changed' using errcode='42501';end if;
 for row in select value from jsonb_array_elements(site_summary->'bindings') loop
  if row->>'designCurrent' is distinct from 'true' or row->>'placementPresent' is distinct from 'true' then raise exception 'Mixed placement needs review' using errcode='42501';end if;
  binding:=sb_v11_external_private.studio_mixed_binding('read',p_site,(row->>'pageId')::uuid,(row->>'blockId')::uuid,p_revision,null,null,null,null,null,false);
  if binding is null or binding->>'status' is distinct from 'bound' or binding->'bindingRevision' is distinct from row->'bindingRevision' then raise exception 'Mixed placement changed' using errcode='42501';end if;
  queue:=sb_v11_external_private.studio_mixed_binding('queue',p_site,(row->>'pageId')::uuid,(row->>'blockId')::uuid,p_revision,binding->>'siteStamp',(row->>'bindingRevision')::bigint,null,null,null,true);
  if queue is null or queue->>'ok' is distinct from 'true' or queue->'queue'->>'ok' is distinct from 'true' or jsonb_typeof(queue->'queue'->'entries') is distinct from 'array' or queue->'queue'->>'scope' is distinct from binding->'candidate'->>'scope' or queue->'queue'->'revision' is distinct from binding->'candidate'->'revision' or queue->'queue'->'groupId' is distinct from binding->'candidate'->'groupId' or queue->'queue'->'kind' is distinct from binding->'candidate'->'kind' then raise exception 'Mixed queue changed' using errcode='42501';end if;
  if (select count(*) from jsonb_array_elements(review->'placements') v where v->'pageId'=row->'pageId' and v->'blockId'=row->'blockId' and v->'bindingRevision'=row->'bindingRevision' and v->>'state'='current')<>1 then raise exception 'Mixed review placement changed' using errcode='42501';end if;
  select v->'entries' into labels from jsonb_array_elements(review->'placements') v where v->'pageId'=row->'pageId' and v->'blockId'=row->'blockId';
  if jsonb_typeof(labels) is distinct from 'array' or jsonb_array_length(labels)<>jsonb_array_length(queue->'queue'->'entries') or jsonb_array_length(labels) not between 1 and 200 then raise exception 'Mixed source review changed' using errcode='42501';end if;
  count_items:=count_items+jsonb_array_length(labels);if count_items>400 then raise exception 'Mixed projection limit' using errcode='22023';end if;
  pos:=0;refs:='[]'::jsonb;
  for item in select value from jsonb_array_elements(queue->'queue'->'entries') loop
   label:=labels->pos;
   if label->>'title' is distinct from item->>'title' or label->>'kind' is distinct from item->>'kind' or label->'position' is distinct from to_jsonb(pos) then raise exception 'Mixed order changed' using errcode='42501';end if;
   if item->>'kind'='video' then
    if (select count(*) from jsonb_object_keys(item))<>5 or not(item?'id' and item?'stamp' and item?'privateUpload' and item?'title' and item?'kind') or coalesce(item->>'stamp','')!~'^[a-f0-9]{64}$' or jsonb_typeof(item->'privateUpload') is distinct from 'boolean' then raise exception 'Invalid typed native reference' using errcode='42501';end if;
    ref:=jsonb_build_object('kind','video','id',item->'id','stamp',item->'stamp','privateUpload',item->'privateUpload');
   elsif item->>'kind'='external' then
    if (select count(*) from jsonb_object_keys(item))<>6 or not(item?'id' and item?'sourceRevision' and item?'assignmentRevision' and item?'title' and item?'provider' and item?'kind') or item->>'provider' not in('youtube','vimeo') or (item->>'sourceRevision')::bigint not between 1 and 9007199254740990 or (item->>'assignmentRevision')::bigint not between 1 and 9007199254740990 then raise exception 'Invalid typed link reference' using errcode='42501';end if;
    ref:=jsonb_build_object('kind','external','id',item->'id','sourceRevision',item->'sourceRevision','assignmentRevision',item->'assignmentRevision');
   else raise exception 'Mixed source unavailable' using errcode='42501';end if;
   if coalesce(ref->>'id','')!~'^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$' then raise exception 'Invalid typed reference' using errcode='42501';end if;
   if exists(select 1 from jsonb_array_elements(refs) v where v->'ref'->'id'=ref->'id' and v->'ref'->'kind'=ref->'kind') then raise exception 'Duplicate typed reference' using errcode='42501';end if;
   -- Frozen label/intent is historical evidence only; actual access ALWAYS private/held.
   refs:=refs||jsonb_build_array(jsonb_build_object('ref',ref,'position',pos,'title',label->'title','reviewAudience',label->'audience','requestedVisibility',label->'requestedVisibility','rightsState',label->'rightsState','hold',label->'hold','audience','owner-only'));
   pos:=pos+1;
  end loop;
  placements:=placements||jsonb_build_array(jsonb_build_object('pageId',row->'pageId','blockId',row->'blockId','bindingRevision',row->'bindingRevision','siteStamp',binding->'siteStamp','kind',queue->'queue'->'kind','groupId',queue->'queue'->'groupId','groupScope',queue->'queue'->'scope','groupRevision',queue->'queue'->'revision','entries',refs));
 end loop;
 again:=sb_v11_external_private.studio_mixed_rights_review(p_site,p_revision,p_review_stamp);
 if again is distinct from review then raise exception 'Mixed rights review changed' using errcode='42501';end if;
 body:=jsonb_build_object('version',1,'scope','mixed-bindings-only','siteId',p_site,'siteRevision',p_revision,'designSha',encode(sha256(convert_to(site::text,'UTF8')),'hex'),'reviewStamp',p_review_stamp,'audience','owner-only','publication','held','placements',placements);
 if octet_length(body::text)>180000 then raise exception 'Mixed projection limit' using errcode='22023';end if;
 return jsonb_build_object('manifest',body,'manifestKey',encode(sha256(convert_to(body::text,'UTF8')),'hex'));
end$$;
-- It is not a public API. Future exact capture may invoke internally, only after separate review.
revoke all on function sb_v11_external_private.project_studio_mixed_capture(uuid,bigint,text) from public,anon,authenticated,service_role;
commit;
