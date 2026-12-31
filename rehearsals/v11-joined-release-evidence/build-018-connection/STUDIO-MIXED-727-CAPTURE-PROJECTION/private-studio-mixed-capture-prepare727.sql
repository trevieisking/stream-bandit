-- LOCAL ONLY. Internal caller-authenticated V2 preparation; never a public RPC.
-- No insertion, grant, candidate table/constraint/hold change, or publish.
begin;
create function sb_v11_external_private.prepare_studio_mixed_capture(p_site uuid,p_revision bigint,p_review_stamp text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid();mixed jsonb;native jsonb;draft jsonb;combined jsonb;again jsonb;
begin
 if a is null or p_site is null or p_revision is null or p_revision not between 1 and 9007199254740990 or p_review_stamp is null or p_review_stamp!~'^[a-f0-9]{64}$' or current_setting('transaction_isolation')<>'read committed' then raise exception 'Invalid capture scope' using errcode='22023';end if;
 -- This existing projection performs full current auth, owner/profile, session,
 -- saved site, review, typed order and source/rights locks before returning.
 mixed:=sb_v11_external_private.project_studio_mixed_capture(p_site,p_revision,p_review_stamp);
 select x.settings_json into draft from public.sb_site_pages x where x.id=p_site and x.owner_id=a and x.v11_revision=p_revision and x.page_type='v11_account_draft' and x.status='draft' and x.slug='v11-account-draft-'||a::text for share;
 if not found or jsonb_typeof(draft) is distinct from 'object' or jsonb_typeof(draft->'design') is distinct from 'object' or jsonb_typeof(draft->'pages') is distinct from 'array' or jsonb_array_length(draft->'pages') not between 1 and 12 or octet_length(draft::text)>180000 then raise exception 'Saved site changed' using errcode='42501';end if;
 native:=sb_v11_group_guard.build_release_manifest(a,draft);
 native:=sb_v11_external_private.lock_studio_native_capture(a,draft,native);
 if native is null then raise exception 'Native content changed; capture held' using errcode='42501';end if;
 combined:=sb_v11_external_private.combine_studio_mixed_capture(draft,native,mixed);
 if combined is null then raise exception 'Exact mixed capture unavailable' using errcode='42501';end if;
 again:=sb_v11_external_private.project_studio_mixed_capture(p_site,p_revision,p_review_stamp);
 if again is distinct from mixed or sb_v11_group_guard.build_release_manifest(a,draft) is distinct from native then raise exception 'Capture changed; reopen review' using errcode='42501';end if;
 return combined;
end$$;
revoke all on function sb_v11_external_private.prepare_studio_mixed_capture(uuid,bigint,text) from public,anon,authenticated,service_role;
commit;
