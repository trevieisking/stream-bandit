CREATE OR REPLACE FUNCTION public.sb_v11_own_private_site_impact_v2(p_site uuid, p_revision bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare actor uuid:=auth.uid(); base jsonb;
begin
 base:=public.sb_v11_own_private_site_impact(p_site,p_revision);
 if actor is null or base is null or base->>'siteId' is distinct from p_site::text or base->>'revision' is distinct from p_revision::text then return null;end if;
 return base||jsonb_build_object('websitePolicyDrafts',(select count(*) from public.sb_v11_creator_site_policy_drafts d where d.owner_id=actor and d.site_id=p_site),'invitationDrafts',(select count(*) from public.sb_v11_invitation_drafts d where d.owner_id=actor and d.site_id=p_site));
end$function$
;
revoke all on function public.sb_v11_own_private_site_impact_v2(uuid,bigint) from public,anon,service_role;
grant execute on function public.sb_v11_own_private_site_impact_v2(uuid,bigint) to authenticated;
