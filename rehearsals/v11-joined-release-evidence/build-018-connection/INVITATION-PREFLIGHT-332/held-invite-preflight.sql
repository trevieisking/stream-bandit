-- Private preflight only; no invitation, membership, account or entitlement is created.
begin;
create function public.sb_v11_own_invitation_preflight(p_site uuid,p_username text)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare actor uuid:=auth.uid();target uuid;eligible_count integer;already boolean;
begin
 if actor is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or not public.sb_is_owner() or p_site is null
 or p_username is null or p_username<>btrim(p_username) or length(p_username) not between 2 and 80 or p_username!~'^[a-zA-Z0-9_.-]+$' then return null;end if;
 if not exists(select 1 from public.sb_profiles p where p.id=actor and p.account_status='active') or not exists(select 1 from public.sb_site_pages s where s.id=p_site and s.owner_id=actor and s.page_type='v11_account_draft' and s.status='draft' and s.slug='v11-account-draft-'||actor::text) then return null;end if;
 -- Exact public username, not a directory or email lookup. Do not disclose UUID, email, role, or other-site membership.
 select count(*)::integer,min(p.id::text)::uuid into eligible_count,target from public.sb_profiles p where lower(p.username)=lower(p_username) and p.account_status='active' and p.id<>actor;
 if eligible_count<>1 then return jsonb_build_object('ok',true,'siteId',p_site,'username',p_username,'eligible',false,'existingDraft',false,'invitationEnabled',false);end if;
 select exists(select 1 from public.sb_v11_creator_memberships m where m.site_id=p_site and m.owner_id=actor and m.member_id=target) into already;
 return jsonb_build_object('ok',true,'siteId',p_site,'username',p_username,'eligible',not already,'existingDraft',already,'invitationEnabled',false);
end $$;
revoke all on function public.sb_v11_own_invitation_preflight(uuid,text) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_own_invitation_preflight(uuid,text) to authenticated;
commit;
