CREATE OR REPLACE FUNCTION public.sb_v11_discard_release_candidate(p_owner uuid, p_site uuid, p_id uuid)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE n integer;
BEGIN
 IF p_owner IS NULL OR p_site IS NULL OR p_id IS NULL THEN RETURN 0; END IF;
 PERFORM 1 FROM public.sb_profiles WHERE id=p_owner AND account_status='active' AND (role='admin' OR admin_level='owner') FOR UPDATE; IF NOT FOUND THEN RETURN 0; END IF;
 PERFORM 1 FROM public.sb_site_pages WHERE id=p_site AND owner_id=p_owner AND status='draft' AND page_type='v11_account_draft' AND slug='v11-account-draft-'||p_owner::text FOR UPDATE; IF NOT FOUND THEN RETURN 0; END IF;
 DELETE FROM public.sb_v11_release_candidates WHERE owner_id=p_owner AND site_id=p_site AND id=p_id;
 GET DIAGNOSTICS n=ROW_COUNT;RETURN n;
END;
$function$

;revoke all on function public.sb_v11_discard_release_candidate(uuid,uuid,uuid) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_discard_release_candidate(uuid,uuid,uuid) to service_role;

