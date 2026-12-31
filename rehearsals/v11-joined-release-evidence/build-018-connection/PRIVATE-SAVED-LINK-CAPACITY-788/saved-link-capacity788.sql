-- Read-only private pilot usage. No tables, existing grants, commands, records or quotas changed.
begin;
create function sb_v11_direct_private.link_capacity788() returns jsonb
language plpgsql security definer set search_path='' as $fn$
declare a uuid:=auth.uid();j jsonb:=auth.jwt();sid uuid;t timestamptz:=clock_timestamp();result jsonb;
begin
 if a is null or j->>'role' is distinct from 'authenticated' or j->>'is_anonymous' is distinct from 'false' or
    coalesce(j->>'session_id','')!~'^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$' or public.sb_is_owner() is distinct from true
 then raise exception 'Denied' using errcode='42501';end if;
 sid:=(j->>'session_id')::uuid;
 perform 1 from auth.users u where u.id=a and u.deleted_at is null and not u.is_anonymous and u.email_confirmed_at is not null and lower(u.email)=lower(j->>'email') and (u.banned_until is null or u.banned_until<=t) for share;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 perform 1 from auth.sessions s where s.id=sid and s.user_id=a and (s.not_after is null or s.not_after>t) for share;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 perform 1 from public.sb_profiles p where p.id=a and p.account_status='active' and public.sb_is_owner() for share;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 -- One statement observes both aggregates in one snapshot. No row, source ID, or media URL returned.
 select jsonb_build_object('externalActive',e.active_count,'externalTotal',e.total_count,'directActive',d.active_count,'directTotal',d.total_count) into result
 from (select count(*) filter(where x.active) active_count,count(*) total_count from sb_v11_external_private.drafts x where x.owner_id=a)e
 cross join (select count(*) filter(where x.active) active_count,count(*) total_count from sb_v11_direct_private.drafts x where x.owner_id=a)d;
 if auth.uid() is distinct from a or public.sb_is_owner() is distinct from true then raise exception 'Denied' using errcode='42501';end if;
 return result;
end $fn$;
revoke all on function sb_v11_direct_private.link_capacity788() from public,anon,authenticated,service_role;
grant execute on function sb_v11_direct_private.link_capacity788() to authenticated;
create function public.sb_v11_own_saved_link_capacity_788() returns jsonb
language sql security invoker set search_path='' as $wrap$
 select sb_v11_direct_private.link_capacity788()
$wrap$;
revoke all on function public.sb_v11_own_saved_link_capacity_788() from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_own_saved_link_capacity_788() to authenticated;
commit;
