-- LOCAL ONLY: read-only exact V3 private copy dependencies, never a removal permission.
-- Separate scoped count, to be added to each existing legacy impact projection exactly once.
begin;
create function sb_v11_direct_private.actor_copy_impact759()
returns uuid language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid();j jsonb:=auth.jwt();sid uuid;t timestamptz:=clock_timestamp();
begin
 if a is null or j->>'role' is distinct from 'authenticated' or j->>'is_anonymous' is distinct from 'false' or coalesce(j->>'session_id','')!~'^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$' or public.sb_is_owner() is distinct from true or current_setting('transaction_isolation')<>'read committed' then raise exception 'Denied' using errcode='42501';end if;
 perform pg_advisory_xact_lock(hashtextextended(a::text,11));perform pg_advisory_xact_lock(hashtextextended(a::text,23));perform pg_advisory_xact_lock(hashtextextended(a::text,713));
 sid:=(j->>'session_id')::uuid;
 perform 1 from auth.users u where u.id=a and u.deleted_at is null and not u.is_anonymous and u.email_confirmed_at is not null and lower(u.email)=lower(j->>'email') and (u.banned_until is null or u.banned_until<=t) for share;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 perform 1 from auth.sessions x where x.id=sid and x.user_id=a and (x.not_after is null or x.not_after>t) for share;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 perform 1 from public.sb_profiles x where x.id=a and x.account_status='active' and public.sb_is_owner() for share;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 return a;
end $$;
revoke all on function sb_v11_direct_private.actor_copy_impact759() from public,anon,authenticated,service_role;
create function sb_v11_direct_private.copy_impact759(p_kind text,p_target uuid,p_revision bigint)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=sb_v11_direct_private.actor_copy_impact759();r sb_v11_direct_private.studio_direct_candidates757%rowtype;g jsonb;route jsonb;p jsonb;e jsonb;match_copy boolean;cnt bigint:=0;total bigint:=0;legacy bigint:=null;
begin
 if p_kind not in('account','site','video','direct','external','playlist','channel','collection') or p_kind is null
 or (p_kind='account' and (p_target is not null or p_revision is not null))
 or (p_kind<>'account' and p_target is null)
 or (p_kind in('site','direct','external','playlist') and (p_revision is null or p_revision not between 1 and 9007199254740990))
 or (p_kind in('video','channel','collection') and p_revision is not null) then raise exception 'Invalid private impact scope' using errcode='22023';end if;
 if p_kind='site' then
  perform sb_v11_direct_private.studio_direct_summary751(p_target,p_revision);
 elsif p_kind='video' then
  perform 1 from public.sb_movies m where m.id=p_target and m.owner_id=a for share;if not found then raise exception 'Private title unavailable' using errcode='42501';end if;
 elsif p_kind='direct' then
  perform 1 from sb_v11_direct_private.drafts d where d.id=p_target and d.owner_id=a and d.revision=p_revision for share;if not found then raise exception 'Private source unavailable' using errcode='42501';end if;
 elsif p_kind='external' then
  perform 1 from sb_v11_external_private.drafts d where d.id=p_target and d.owner_id=a and d.revision=p_revision for share;if not found then raise exception 'Private source unavailable' using errcode='42501';end if;
 elsif p_kind='playlist' then
  perform 1 from public.sb_v11_private_playlist_drafts d where d.id=p_target and d.owner_id=a and d.revision=p_revision for share;if not found then raise exception 'Private playlist unavailable' using errcode='42501';end if;
 elsif p_kind in('channel','collection') then
  perform 1 from public.sb_v11_creator_groups d where d.id=p_target and d.owner_id=a and d.kind=p_kind for share;if not found then raise exception 'Private group unavailable' using errcode='42501';end if;
 end if;
 -- Strictly validate all own candidate identities and stored frozen evidence before any count.
 -- Do not pretend an unexpected/malformed record is zero impact.
 for r in select c.* from sb_v11_direct_private.studio_direct_candidates757 c where c.owner_id=a order by c.site_id,c.id for share loop
  total:=total+1;if total>500 then raise exception 'Private inventory too large' using errcode='22023';end if;
  perform 1 from public.sb_site_pages s where s.id=r.site_id and s.owner_id=a and s.page_type='v11_account_draft' and s.status='draft' and s.slug='v11-account-draft-'||a::text and s.v11_revision>=r.revision for share;
  if not found or sb_v11_direct_private.frozen_copy_labels758(r.snapshot,r.manifest,r.manifest_key,r.site_id,r.revision,r.review_stamp) is null then raise exception 'Private copy evidence unavailable' using errcode='42501';end if;
  match_copy:=p_kind='account' or (p_kind='site' and r.site_id=p_target);
  if p_kind in('video','playlist','channel','collection','direct','external') then
   for route in select value from jsonb_array_elements(r.manifest->'placementKinds') loop
    select value into g from jsonb_array_elements(r.manifest->'groups') where value->'pageId'=route->'pageId' and value->'blockId'=route->'blockId';
    if p_kind in('playlist','channel','collection') and g->>'groupId'=p_target::text and g->>'kind'=(case p_kind when 'playlist' then 'private-playlist' else p_kind end) then match_copy:=true;end if;
    if p_kind='video' and exists(select from jsonb_array_elements(g->'titles') v where v->>'titleId'=p_target::text) then match_copy:=true;end if;
    if p_kind in('direct','external') and route->>'source' in('mixed','direct') then
     select value into p from jsonb_array_elements(r.manifest->(route->>'source')->'placements') where value->'pageId'=route->'pageId' and value->'blockId'=route->'blockId';
     if exists(select from jsonb_array_elements(p->'entries') v where v->'ref'->>'kind'=p_kind and v->'ref'->>'id'=p_target::text) then match_copy:=true;end if;
    end if;
   end loop;
  end if;
  if match_copy then cnt:=cnt+1;end if;
 end loop;
 -- Account/site can also prove combined V1/V2 plus V3 in a single owner-lock scope.
 if p_kind in('account','site') then
  select count(*) into legacy from public.sb_v11_release_candidates c where c.owner_id=a and (p_kind='account' or c.site_id=p_target);
  if p_kind='site' and legacy+cnt>5 then raise exception 'Private copy quota inconsistent' using errcode='42501';end if;
 end if;
 return jsonb_build_object('ok',true,'kind',p_kind,'targetId',p_target,'revision',p_revision,'directInclusiveSavedCopies',cnt,'legacySavedCopies',legacy,'combinedSavedCopies',case when legacy is not null then legacy+cnt else null end,'removalEnabled',false,'publishEnabled',false);
end $$;
revoke all on function sb_v11_direct_private.copy_impact759(text,uuid,bigint) from public,anon,authenticated,service_role;
-- Export only explicit metadata labels from the previously verified exact reader.
-- This is not an executable website or media download, and never contains locators.
create function sb_v11_direct_private.export_copy_metadata759(p_site uuid,p_site_revision bigint,p_candidate uuid,p_copy_revision bigint)
returns jsonb language plpgsql security definer set search_path='' as $$
declare x jsonb;
begin
 x:=sb_v11_direct_private.read_studio_copy758(p_site,p_site_revision,p_candidate,p_copy_revision);
 if x->>'ok' is distinct from 'true' or x->'version' is distinct from '3'::jsonb or x->'publishEnabled' is distinct from 'false'::jsonb or x->'playbackEnabled' is distinct from 'false'::jsonb then raise exception 'Private export unavailable' using errcode='42501';end if;
 return jsonb_build_object('format','stream-bandit-private-copy-metadata-v3','copyRevision',x->'revision','currentState',x->'state','createdAt',x->'createdAt','audience','owner-only','publication','held','playbackEnabled',false,'placements',x->'placements');
end $$;
revoke all on function sb_v11_direct_private.export_copy_metadata759(uuid,bigint,uuid,bigint) from public,anon,authenticated,service_role;
commit;
