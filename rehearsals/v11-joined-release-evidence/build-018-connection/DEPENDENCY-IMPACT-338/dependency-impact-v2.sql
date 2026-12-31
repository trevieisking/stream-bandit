-- Additive versioned counts. Existing RPCs and old preview rollback contracts remain intact.
begin;
do $$begin
 if (select md5(prosrc) from pg_proc where oid='public.sb_v11_own_private_site_impact(uuid,bigint)'::regprocedure) is distinct from '38384014e83a571f7a70fb19e1af9cb9'
 or (select md5(prosrc) from pg_proc where oid='public.sb_v11_own_closure_impact()'::regprocedure) is distinct from 'd8e4ab1dec8cea07522dd2a08442b6ff'
 or to_regclass('public.sb_v11_creator_site_policy_drafts') is null or to_regclass('public.sb_v11_invitation_drafts') is null then raise exception 'Dependency prerequisite changed';end if;
end$$;
create function public.sb_v11_own_private_site_impact_v2(p_site uuid,p_revision bigint)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare actor uuid:=auth.uid(); base jsonb;
begin
 base:=public.sb_v11_own_private_site_impact(p_site,p_revision);
 if actor is null or base is null or base->>'siteId' is distinct from p_site::text or base->>'revision' is distinct from p_revision::text then return null;end if;
 return base||jsonb_build_object('websitePolicyDrafts',(select count(*) from public.sb_v11_creator_site_policy_drafts d where d.owner_id=actor and d.site_id=p_site),'invitationDrafts',(select count(*) from public.sb_v11_invitation_drafts d where d.owner_id=actor and d.site_id=p_site));
end$$;
create function public.sb_v11_own_closure_impact_v2()
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare actor uuid:=auth.uid();base jsonb;
begin
 base:=public.sb_v11_own_closure_impact();
 if actor is null or base is null then return null;end if;
 return base||jsonb_build_object('websitePolicyDrafts',(select count(*) from public.sb_v11_creator_site_policy_drafts d where d.owner_id=actor),'ownedInvitationDrafts',(select count(*) from public.sb_v11_invitation_drafts d where d.owner_id=actor),'invitationAccountReferences',(select count(*) from public.sb_v11_invitation_drafts d where d.recipient_id=actor));
end$$;
revoke all on function public.sb_v11_own_private_site_impact_v2(uuid,bigint),public.sb_v11_own_closure_impact_v2() from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_own_private_site_impact_v2(uuid,bigint),public.sb_v11_own_closure_impact_v2() to authenticated;
commit;
