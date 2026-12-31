-- Local preparation only. Internal typed, rights-scoped projection; no capture write or new API.
-- Existing old manifests and capture/retirement holds unchanged.
begin;
create function sb_v11_direct_private.project_studio_direct_capture754(p_site uuid,p_revision bigint,p_expected text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid();s jsonb;b jsonb;r jsonb;q jsonb;e jsonb;ref jsonb;entries jsonb;placements jsonb:='[]';proof jsonb:='[]';rights_proof jsonb;site jsonb;m record;d record;src record;source_version text;rights text;intent text;audience text;hold text;pos int;n int:=0;body jsonb;stamp text;
begin
 if p_site is null or p_revision is null or p_revision not between 1 and 9007199254740990 or (p_expected is not null and p_expected!~'^[a-f0-9]{64}$') or current_setting('transaction_isolation')<>'read committed' then raise exception 'Invalid private capture review' using errcode='22023';end if;
 s:=sb_v11_direct_private.studio_direct_summary751(p_site,p_revision);
 if s->>'ok' is distinct from 'true' or jsonb_typeof(s->'bindings') is distinct from 'array' or jsonb_array_length(s->'bindings') not between 1 and 32 then raise exception 'Direct binding unavailable' using errcode='42501';end if;
 select x.settings_json into site from public.sb_site_pages x where x.id=p_site and x.owner_id=a and x.page_type='v11_account_draft' and x.status='draft' and x.v11_revision=p_revision for share;
 if not found or jsonb_typeof(site) is distinct from 'object' or octet_length(site::text)>180000 then raise exception 'Site changed' using errcode='42501';end if;
 for b in select value from jsonb_array_elements(s->'bindings') loop
  if b->>'designCurrent' is distinct from 'true' or b->>'placementPresent' is distinct from 'true' then raise exception 'Direct placement needs review' using errcode='42501';end if;
  r:=sb_v11_direct_private.studio_direct_binding750('read',p_site,(b->>'pageId')::uuid,(b->>'blockId')::uuid,p_revision,null,null,null,null,null,false);
  if r->>'status' is distinct from 'bound' or r->'bindingRevision' is distinct from b->'bindingRevision' then raise exception 'Direct placement changed' using errcode='42501';end if;
  q:=sb_v11_direct_private.studio_direct_binding750('queue',p_site,(b->>'pageId')::uuid,(b->>'blockId')::uuid,p_revision,r->>'siteStamp',(b->>'bindingRevision')::bigint,null,null,null,true);
  if q->>'ok' is distinct from 'true' or q->'queue'->>'ok' is distinct from 'true' or q->'queue'->>'orderKind' is distinct from 'direct-mixed' or q->'queue'->'scope' is distinct from r->'candidate'->'scope' or q->'queue'->'revision' is distinct from r->'candidate'->'revision' or q->'queue'->'kind' is distinct from r->'candidate'->'kind' or q->'queue'->'groupId' is distinct from r->'candidate'->'groupId' or jsonb_typeof(q->'queue'->'entries') is distinct from 'array' or jsonb_array_length(q->'queue'->'entries') not between 1 and 200 then raise exception 'Direct order changed' using errcode='42501';end if;
  pos:=0;entries:='[]';
  for e in select value from jsonb_array_elements(q->'queue'->'entries') loop
   n:=n+1;if n>400 then raise exception 'Capture review limit' using errcode='22023';end if;
   if coalesce(e->>'id','')!~'^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$' or coalesce(length(e->>'title'),0) not between 1 and 240 or e->>'title'~'[[:cntrl:]]' then raise exception 'Invalid entry' using errcode='42501';end if;
   rights_proof:=null;intent:='private';audience:='owner-only';
   if e->>'kind'='direct' then
    if (select count(*) from jsonb_object_keys(e))<>6 or not(e?'sourceRevision' and e?'assignmentRevision' and e?'provider' and e?'title' and e?'id' and e?'kind') or e->>'provider' not in('mp4','webm','hls') or (e->>'sourceRevision')::bigint not between 1 and 9007199254740990 or (e->>'assignmentRevision')::bigint not between 1 and 9007199254740990 then raise exception 'Invalid direct entry' using errcode='42501';end if;
    select x.revision,x.provider,x.title,x.rights_confirmed_at into src from sb_v11_direct_private.drafts x where x.id=(e->>'id')::uuid and x.owner_id=a and x.active and x.revision=(e->>'sourceRevision')::bigint and sb_v11_direct_private.source_kind(x.provider_id)=x.provider for share;
    if not found or src.rights_confirmed_at is null or src.provider is distinct from e->>'provider' or src.title is distinct from e->>'title' then raise exception 'Direct rights or source changed' using errcode='42501';end if;
    ref:=jsonb_build_object('kind','direct','id',e->'id','sourceRevision',e->'sourceRevision','assignmentRevision',e->'assignmentRevision');rights:='private-link-confirmed';hold:='private-direct-link';rights_proof:=jsonb_build_array(src.revision,src.rights_confirmed_at);
   elsif e->>'kind'='external' then
    if (select count(*) from jsonb_object_keys(e))<>6 or e->>'provider' not in('youtube','vimeo') or (e->>'sourceRevision')::bigint not between 1 and 9007199254740990 or (e->>'assignmentRevision')::bigint not between 1 and 9007199254740990 then raise exception 'Invalid external entry' using errcode='42501';end if;
    ref:=jsonb_build_object('kind','external','id',e->'id','sourceRevision',e->'sourceRevision','assignmentRevision',e->'assignmentRevision');rights:='private-link-only';hold:='private-external-link';
   elsif e->>'kind'='video' then
    if (select count(*) from jsonb_object_keys(e))<>5 or coalesce(e->>'stamp','')!~'^[a-f0-9]{64}$' or jsonb_typeof(e->'privateUpload') is distinct from 'boolean' then raise exception 'Invalid native reference' using errcode='42501';end if;
    select x.status,x.source_type,x.video_url,x.mux_playback_url,x.duration_seconds,x.tags,x.v11_visibility_intent into m from public.sb_movies x where x.id=(e->>'id')::uuid and x.owner_id=a for share;
    if not found then raise exception 'Native source changed' using errcode='42501';end if;
    intent:=case when m.v11_visibility_intent in('private','public') then m.v11_visibility_intent else 'unrecorded' end;rights:='not-eligible';
    if m.status='draft' and m.source_type='mux' and '__sb_v11_owner_upload_v1'=any(m.tags) and not('__sb_v11_private_removed_v1'=any(m.tags)) and m.video_url=m.mux_playback_url and m.video_url~'^https://stream[.]mux[.]com/[A-Za-z0-9_-]{5,128}[.]m3u8$' then
     source_version:=encode(sha256(convert_to(jsonb_build_array(m.source_type,m.video_url,m.mux_playback_url,m.duration_seconds)::text,'UTF8')),'hex');
     select x.owner_id,x.source_version,x.revision,x.state,x.declaration_version into d from public.sb_v11_video_rights_declarations x where x.movie_id=(e->>'id')::uuid for share;
     if not found then rights:='not-recorded';rights_proof:=jsonb_build_array(source_version,null);
     else
      if d.owner_id<>a or d.declaration_version<>1 or d.state not in('declared','withdrawn') then raise exception 'Rights review unavailable' using errcode='42501';end if;
      rights:=case when d.state='withdrawn' then 'withdrawn' when d.source_version=source_version then 'current-declaration' else 'source-changed' end;rights_proof:=jsonb_build_array(source_version,d.source_version,d.revision,d.state,d.declaration_version);
     end if;
    end if;
    audience:=case when e->>'privateUpload'='true' or intent='private' then 'owner-only' when intent='public' then 'public-intent' else 'unrecorded' end;
    hold:=case audience when 'owner-only' then 'private-native' when 'public-intent' then 'separate-public-proof-required' else 'audience-unrecorded' end;
    ref:=jsonb_build_object('kind','video','id',e->'id','stamp',e->'stamp','privateUpload',e->'privateUpload');
   else raise exception 'Unknown source type' using errcode='42501';end if;
   if exists(select 1 from jsonb_array_elements(entries) v where v->'ref'->'id'=ref->'id' and v->'ref'->'kind'=ref->'kind') then raise exception 'Duplicate reference' using errcode='42501';end if;
   entries:=entries||jsonb_build_array(jsonb_build_object('ref',ref,'position',pos,'title',e->'title','reviewAudience',audience,'requestedVisibility',intent,'rightsState',rights,'hold',hold,'audience','owner-only'));
   proof:=proof||jsonb_build_array(jsonb_build_array(b->'pageId',b->'blockId',ref,rights_proof));pos:=pos+1;
  end loop;
  if not exists(select 1 from jsonb_array_elements(entries) v where v->'ref'->>'kind'='direct') then raise exception 'Missing direct entry' using errcode='42501';end if;
  placements:=placements||jsonb_build_array(jsonb_build_object('pageId',b->'pageId','blockId',b->'blockId','bindingRevision',b->'bindingRevision','siteStamp',r->'siteStamp','kind',q->'queue'->'kind','groupId',q->'queue'->'groupId','groupScope',q->'queue'->'scope','groupRevision',q->'queue'->'revision','entries',entries));
 end loop;
 body:=jsonb_build_object('version',1,'scope','direct-bindings-only','siteId',p_site,'siteRevision',p_revision,'designSha',encode(sha256(convert_to(site::text,'UTF8')),'hex'),'audience','owner-only','publication','held','placements',placements);
 if octet_length(body::text)>180000 then raise exception 'Review limit' using errcode='22023';end if;
 stamp:=encode(sha256(convert_to(jsonb_build_array('sb754-direct-private-review-v1',body,proof)::text,'UTF8')),'hex');
 if p_expected is not null and p_expected is distinct from stamp then raise exception 'Direct review changed' using errcode='42501';end if;
 body:=body||jsonb_build_object('reviewStamp',stamp);
 return jsonb_build_object('manifest',body,'manifestKey',encode(sha256(convert_to(body::text,'UTF8')),'hex'));
end$$;
revoke all on function sb_v11_direct_private.project_studio_direct_capture754(uuid,bigint,text) from public,anon,authenticated,service_role;
commit;
