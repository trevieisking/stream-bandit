-- Read-only aggregate for the owner notification centre. No titles, receipt IDs or member data.
create function public.sb_v11_own_site_review_pending_count(p_owner uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare n bigint;total bigint;
begin
 if p_owner is null or not exists(select 1 from public.sb_profiles where id=p_owner and account_status='active' and (role='admin' or admin_level='owner')) then raise exception 'Denied' using errcode='42501';end if;
 select count(*) filter(where status='Pending' and archived is false),count(*) into n,total from public.sb_v11_own_site_review_receipts where owner_id=p_owner;
 if total>50 then raise exception 'Count not confirmed' using errcode='22023';end if;
 return jsonb_build_object('ok',true,'pending',n,'memberIntakeEnabled',false);
end $$;
revoke all on function public.sb_v11_own_site_review_pending_count(uuid) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_own_site_review_pending_count(uuid) to service_role;
