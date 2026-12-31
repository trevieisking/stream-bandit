-- Read-only exact private V11 cover usage. Counts the same owner rows and byte
-- payloads as the already installed 32 MiB cap; NOT storage bucket/billing usage.
begin;
do $guard$
begin
 if not exists(select 1 from pg_catalog.pg_proc p where p.oid=pg_catalog.to_regprocedure('public.sb_v11_own_group_cover(text,text,uuid,bigint,text)') and pg_catalog.md5(p.prosrc)='7a92f2858ecd41347a56fda1babec88a' and p.prosecdef and p.proconfig=array['search_path=""']) then raise exception 'Exact cover-cap contract changed';end if;
 if not exists(select 1 from pg_catalog.pg_class c where c.oid=pg_catalog.to_regclass('public.sb_v11_group_covers') and c.relrowsecurity and not pg_catalog.has_table_privilege('anon',c.oid,'SELECT') and not pg_catalog.has_table_privilege('authenticated',c.oid,'SELECT') and not pg_catalog.has_table_privilege('service_role',c.oid,'SELECT')) then raise exception 'Cover table access changed';end if;
end $guard$;
create function public.sb_v11_own_group_cover_usage() returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare a uuid:=auth.uid(); cover_count bigint; used_bytes bigint; cap constant bigint:=33554432;
begin
 if a is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.sb_is_owner() is not true or not exists(select 1 from public.sb_profiles p where p.id=a and p.account_status='active') then return null;end if;
 select pg_catalog.count(c.webp),coalesce(pg_catalog.sum(pg_catalog.octet_length(c.webp)),0) into cover_count,used_bytes
 from public.sb_v11_group_covers c where c.owner_id=a;
 return pg_catalog.jsonb_build_object('covers',cover_count,'usedBytes',used_bytes,'capBytes',cap,'remainingBytes',greatest(cap-used_bytes,0));
end $$;
revoke all on function public.sb_v11_own_group_cover_usage() from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_own_group_cover_usage() to authenticated;
commit;
