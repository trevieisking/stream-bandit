-- Restore only design/branding from an immutable private Studio copy, with current draft backup.
-- No page, form, address, media membership, public release, account, or billing changes.
begin;
do $$begin
 if md5(pg_get_functiondef('public.sb_v11_restore_design_preflight(uuid,uuid,uuid,bigint)'::regprocedure)) is distinct from '7b1edf6a12dfd8fa5637c2d1e47ef717'
 or md5(pg_get_functiondef('public.sb_v11_capture_release_candidate(uuid,uuid,bigint,uuid)'::regprocedure)) is distinct from '4ae09de884aca4fa4f877d30afe7bfbe'
 or md5(pg_get_functiondef('public.sb_v11_discard_release_candidate(uuid,uuid,uuid)'::regprocedure)) is distinct from '3212ed839941c724e1a431ed26e94e33'
 or md5(pg_get_functiondef('public.sb_is_owner()'::regprocedure)) is distinct from '1c339730d3133f20f2444129b840a370'
 or not coalesce((select relrowsecurity from pg_class where oid='public.sb_site_pages'::regclass),false)
 or not coalesce((select relrowsecurity from pg_class where oid='public.sb_v11_release_candidates'::regclass),false)
 then raise exception 'Exact private restore contracts changed';end if;
end$$;
create function public.sb_v11_own_restore_private_design(p_site uuid,p_candidate uuid,p_expected bigint,p_saved_revision bigint,p_backup uuid,p_confirm boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid(); current_doc jsonb; earlier_design jsonb; next_doc jsonb; actual bigint; check_result jsonb; manifest jsonb; manifest_key text; backup_id uuid; result_revision bigint;
begin
 if a is null or public.sb_is_owner() is distinct from true or auth.jwt()->>'is_anonymous' is distinct from 'false' or p_site is null or p_candidate is null or p_backup is null or p_candidate=p_backup or p_confirm is distinct from true or p_expected is null or p_expected<2 or p_expected>=9007199254740990 or p_saved_revision is null or p_saved_revision<1 or p_saved_revision>=p_expected then return null;end if;
 -- Same lock order as frozen candidate capture, then profile, then root, then candidate.
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(a::text,11));
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(a::text,23));
 perform 1 from public.sb_profiles where id=a and account_status='active' and (role='admin' or admin_level='owner') for update;
 if not found or public.sb_is_owner() is distinct from true then return null;end if;
 select settings_json,v11_revision into current_doc,actual from public.sb_site_pages where id=p_site and owner_id=a and status='draft' and page_type='v11_account_draft' and slug='v11-account-draft-'||a::text for update;
 if not found or actual is distinct from p_expected then return null;end if;
 select snapshot->'design' into earlier_design from public.sb_v11_release_candidates where id=p_candidate and owner_id=a and site_id=p_site and revision=p_saved_revision for share;
 if not found then return null;end if;
 check_result:=public.sb_v11_restore_design_preflight(a,p_site,p_candidate,p_expected);
 if check_result is null or check_result->>'status' not in ('matching-backup','new-backup-slot') or (check_result->>'savedRevision')::bigint is distinct from p_saved_revision then return null;end if;
 next_doc:=jsonb_set(current_doc,'{design}',earlier_design,false);
 if next_doc is null or next_doc=current_doc or next_doc-'design' is distinct from current_doc-'design' or octet_length(next_doc::text)>180000 then return null;end if;
 -- This existing, guarded capture locks source references and creates or reuses
 -- an exact immutable rollback copy. If any later check fails, abort both writes.
 if public.sb_v11_capture_release_candidate(a,p_site,p_expected,p_backup) is distinct from 1 then return null;end if;
 manifest:=sb_v11_group_guard.build_release_manifest(a,current_doc);if manifest is null then raise exception 'Current rollback unavailable';end if;
 manifest_key:=sb_v11_group_guard.release_manifest_key(manifest);
 select id into backup_id from public.sb_v11_release_candidates where site_id=p_site and owner_id=a and revision=p_expected and group_manifest_key=manifest_key and snapshot=current_doc and group_manifest=manifest for share;
 if not found or backup_id=p_candidate then raise exception 'Exact rollback unavailable';end if;
 update public.sb_site_pages set settings_json=next_doc,v11_revision=p_expected+1,updated_at=clock_timestamp()
 where id=p_site and owner_id=a and page_type='v11_account_draft' and status='draft' and slug='v11-account-draft-'||a::text and v11_revision=p_expected returning v11_revision into result_revision;
 if not found or result_revision<>p_expected+1 then raise exception 'Draft changed; restore rolled back';end if;
 return jsonb_build_object('siteId',p_site,'candidateId',p_candidate,'backupId',backup_id,'previousRevision',p_expected,'revision',result_revision,'savedRevision',p_saved_revision,'restored','design-only');
end$$;
revoke all on function public.sb_v11_own_restore_private_design(uuid,uuid,bigint,bigint,uuid,boolean) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_own_restore_private_design(uuid,uuid,bigint,bigint,uuid,boolean) to authenticated;
commit;
