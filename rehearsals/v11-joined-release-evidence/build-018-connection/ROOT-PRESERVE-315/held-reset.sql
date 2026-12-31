-- Candidate ONLY: reset editable draft of SAME private website; not website cancellation.
-- Requires an exact previously saved release copy and current reviewed impact.
-- Address, member/cost/reviewer/receipt preparation blocks reset. Retained copy remains readable.
-- No root delete, real site release, permissions, billing, registrar or user-record change.
create function public.sb_v11_reset_private_website_draft(p_site uuid,p_revision bigint,p_backup uuid,p_review jsonb,p_confirm boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid();current_doc jsonb;next_doc jsonb;report jsonb;backup record;
begin
 if a is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.sb_is_owner() is distinct from true then raise exception 'Denied' using errcode='42501';end if;
 if p_site is null or p_backup is null or p_revision is null or p_revision<1 or p_revision>=9007199254740990 or p_review is null or jsonb_typeof(p_review) is distinct from 'object' or octet_length(p_review::text)>4096 or p_confirm is distinct from true then raise exception 'Invalid reset request' using errcode='22023';end if;
 -- Match the existing release-capture advisory locks and profile then root ordering.
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(a::text,11));
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(a::text,23));
 perform 1 from public.sb_profiles where id=a and account_status='active' for update;
 if not found or public.sb_is_owner() is distinct from true then raise exception 'Denied' using errcode='42501';end if;
 select s.settings_json into current_doc from public.sb_site_pages s where s.id=p_site and s.owner_id=a and s.page_type='v11_account_draft' and s.status='draft' and s.slug='v11-account-draft-'||a::text and s.v11_revision=p_revision for update;
 if not found then raise exception 'Draft changed or unavailable' using errcode='40001';end if;
 report:=public.sb_v11_own_private_site_impact(p_site,p_revision);
 if report is null or report is distinct from p_review then raise exception 'Review changed' using errcode='40001';end if;
 -- This is deliberately NOT an archive of a live/multi-member website.
 if current_doc ? 'address' and current_doc->'address' is distinct from '{"kind":"later","value":""}'::jsonb then raise exception 'Address preparation must be handled separately' using errcode='42501';end if;
 if jsonb_typeof(current_doc->'design') is distinct from 'object' or (report->>'pages')::bigint=0 or (report->>'savedReleaseCopies')::bigint<1 then raise exception 'No exact saved website copy' using errcode='42501';end if;
 -- Block site-specific operational preparations and any receipts, including unexpected owner mismatches.
 if exists(select 1 from public.sb_v11_creator_memberships x where x.site_id=p_site)
 or exists(select 1 from public.sb_v11_creator_prices x where x.site_id=p_site)
 or exists(select 1 from public.sb_v11_creator_subscription_drafts x where x.site_id=p_site)
 or exists(select 1 from public.sb_v11_creator_member_plan_drafts x where x.site_id=p_site)
 or exists(select 1 from public.sb_v11_creator_reviewer_proposals x where x.site_id=p_site)
 or exists(select 1 from public.sb_v11_review_site_bindings x where x.site_id=p_site)
 or exists(select 1 from public.sb_v11_site_contact_receipts x where x.site_id=p_site)
 or exists(select 1 from public.sb_form_submissions x where x.v11_site_id=p_site)
 or exists(select 1 from public.sb_v11_own_site_review_receipts x where x.site_id=p_site)
 or exists(select 1 from public.sb_v11_release_candidates x where x.site_id=p_site and x.owner_id is distinct from a)
 then raise exception 'Website has retained records; draft reset unavailable' using errcode='42501';end if;
 -- Do not treat same revision and title as a backup. It must be this exact frozen document.
 select c.id,c.snapshot,c.group_manifest,c.group_manifest_key into backup
 from public.sb_v11_release_candidates c where c.id=p_backup and c.site_id=p_site and c.owner_id=a and c.revision=p_revision and c.snapshot=current_doc for share;
 if not found or backup.group_manifest is null or jsonb_typeof(backup.group_manifest->'groups') is distinct from 'array' or backup.group_manifest->'version' is distinct from '1'::jsonb then raise exception 'Exact saved copy is required' using errcode='42501';end if;
 -- Validate frozen manifest using existing helper. Existing immutable capture and
 -- registry triggers ensure saved refs remain sound; no raw source URL in output.
 if sb_v11_group_guard.lock_direct_release_sources(a,current_doc) is distinct from true or backup.group_manifest is distinct from sb_v11_group_guard.build_release_manifest(a,current_doc) or backup.group_manifest_key is distinct from sb_v11_group_guard.release_manifest_key(backup.group_manifest) then raise exception 'Saved copy not verified' using errcode='42501';end if;
 next_doc:='{"forms":[],"pages":[]}'::jsonb;
 if current_doc ? 'address' then next_doc:=next_doc||jsonb_build_object('address',current_doc->'address');end if;
 update public.sb_site_pages set settings_json=next_doc,v11_revision=p_revision+1,updated_at=pg_catalog.now()
 where id=p_site and owner_id=a and v11_revision=p_revision and settings_json=current_doc;
 if not found then raise exception 'Draft changed' using errcode='40001';end if;
 -- Existing placement triggers should remove draft links, never release links.
 if exists(select 1 from public.sb_v11_group_placements x where x.scope='draft' and x.reference_id=p_site)
 or exists(select 1 from public.sb_v11_private_playlist_placements x where x.scope='draft' and x.reference_id=p_site)
 or not exists(select 1 from public.sb_v11_release_candidates c where c.id=p_backup and c.site_id=p_site and c.owner_id=a and c.snapshot=current_doc and c.group_manifest=backup.group_manifest and c.group_manifest_key=backup.group_manifest_key)
 then raise exception 'Reset dependencies unverified' using errcode='40001';end if;
 return pg_catalog.jsonb_build_object('ok',true,'siteId',p_site,'revision',p_revision+1,'retainedCopyId',p_backup,'resetDraft',true,'websiteCancelled',false);
end $$;
revoke all on function public.sb_v11_reset_private_website_draft(uuid,bigint,uuid,jsonb,boolean) from public,anon,authenticated,service_role;
-- HELD: no grants in this candidate; test-only role grant within disposable database.
