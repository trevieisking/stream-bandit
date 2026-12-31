-- LOCAL ONLY: exact current owner-private capture preparation.
-- No candidate write, API, provider contact, grant or hold removal.
begin;
create function sb_v11_direct_private.prepare_studio_direct_capture756(p_site uuid,p_revision bigint,p_expected text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid();direct jsonb;ready jsonb;old_summary jsonb;old_review jsonb;mixed jsonb;draft jsonb;native jsonb;combined jsonb;again_direct jsonb;again_ready jsonb;again_old_summary jsonb;again_mixed jsonb;stamp text;
begin
 if a is null or p_site is null or p_revision is null or p_revision not between 1 and 9007199254740990 or (p_expected is not null and p_expected!~'^[a-f0-9]{64}$') or current_setting('transaction_isolation')<>'read committed' then raise exception 'Invalid private copy scope' using errcode='22023';end if;
 -- Exact 751 signed owner/site/actor checks and lock order 11 -> 23.
 -- All remaining reads share the same transaction, owner locks and row fences.
 perform sb_v11_direct_private.studio_direct_summary751(p_site,p_revision);
 perform pg_advisory_xact_lock(hashtextextended(a::text,713));
 direct:=sb_v11_direct_private.project_studio_direct_capture754(p_site,p_revision,null);
 ready:=sb_v11_direct_private.studio_direct_readiness749(p_site,p_revision);
 old_summary:=sb_v11_external_private.studio_mixed_summary(p_site,p_revision);
 if old_summary->>'ok' is distinct from 'true' or jsonb_typeof(old_summary->'bindings') is distinct from 'array' or jsonb_array_length(old_summary->'bindings')>32 then raise exception 'Old mixed binding unavailable' using errcode='42501';end if;
 if jsonb_array_length(old_summary->'bindings')>0 then
  old_review:=sb_v11_external_private.studio_mixed_rights_review(p_site,p_revision,null);
  if old_review->>'state' is distinct from 'current' or coalesce(old_review->>'reviewStamp','')!~'^[a-f0-9]{64}$' or old_review->'publishEnabled' is distinct from 'false'::jsonb then raise exception 'Old mixed binding needs review' using errcode='42501';end if;
  mixed:=sb_v11_external_private.project_studio_mixed_capture(p_site,p_revision,old_review->>'reviewStamp');
 end if;
 select x.settings_json into draft from public.sb_site_pages x where x.id=p_site and x.owner_id=a and x.v11_revision=p_revision and x.page_type='v11_account_draft' and x.status='draft' and x.slug='v11-account-draft-'||a::text for share;
 if not found or jsonb_typeof(draft) is distinct from 'object' or jsonb_typeof(draft->'design') is distinct from 'object' or jsonb_typeof(draft->'pages') is distinct from 'array' or jsonb_array_length(draft->'pages') not between 1 and 12 or octet_length(draft::text)>180000 then raise exception 'Saved site changed' using errcode='42501';end if;
 native:=sb_v11_group_guard.build_release_manifest(a,draft);
 native:=sb_v11_external_private.lock_studio_native_capture(a,draft,native);
 if native is null then raise exception 'Native content changed; private copy held' using errcode='42501';end if;
 combined:=sb_v11_direct_private.combine_studio_direct_capture755(draft,native,mixed,direct,ready);
 if combined is null then raise exception 'Exact direct-inclusive private copy unavailable' using errcode='42501';end if;
 -- Repeat the full projections after native locks (not just visible labels).
 again_direct:=sb_v11_direct_private.project_studio_direct_capture754(p_site,p_revision,direct->'manifest'->>'reviewStamp');
 again_ready:=sb_v11_direct_private.studio_direct_readiness749(p_site,p_revision);
 again_old_summary:=sb_v11_external_private.studio_mixed_summary(p_site,p_revision);
 if mixed is not null then again_mixed:=sb_v11_external_private.project_studio_mixed_capture(p_site,p_revision,old_review->>'reviewStamp');end if;
 if again_direct is distinct from direct or again_ready is distinct from ready or again_old_summary is distinct from old_summary or again_mixed is distinct from mixed or sb_v11_group_guard.build_release_manifest(a,draft) is distinct from native then raise exception 'Private copy review changed' using errcode='42501';end if;
 stamp:=encode(sha256(convert_to(jsonb_build_array('sb756-current-private-copy-v3',p_site,p_revision,combined->'manifestKey',again_ready->'reviewStamp',again_direct->'manifest'->'reviewStamp',old_review->'reviewStamp')::text,'UTF8')),'hex');
 if p_expected is not null and p_expected is distinct from stamp then raise exception 'Private copy review changed; reopen review' using errcode='42501';end if;
 return combined||jsonb_build_object('reviewStamp',stamp,'publishEnabled',false);
end$$;
revoke all on function sb_v11_direct_private.prepare_studio_direct_capture756(uuid,bigint,text) from public,anon,authenticated,service_role;
commit;
