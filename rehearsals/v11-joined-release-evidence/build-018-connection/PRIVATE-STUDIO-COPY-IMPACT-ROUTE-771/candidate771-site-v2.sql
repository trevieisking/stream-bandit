-- LOCAL ONLY. Supersede the local V3 website impact projection's legacy V1 reader
-- with the actual installed V2 contract, preserving policy and invitation counts.
begin;
do $$begin if md5(pg_get_functiondef('public.sb_v11_own_private_site_impact_v2(uuid,bigint)'::regprocedure)) is distinct from '41fa2cc618f4b7c4cbdca8b1e576d439'
 then raise exception 'Exact current website impact V2 contract changed';end if;end$$;
create or replace function sb_v11_direct_private.site_impact760(p_site uuid,p_revision bigint)
returns jsonb language plpgsql security definer set search_path='' as $$
declare delta jsonb;old jsonb;out jsonb;
begin
 delta:=sb_v11_direct_private.copy_impact759('site',p_site,p_revision);
 old:=public.sb_v11_own_private_site_impact_v2(p_site,p_revision);
 if old->>'siteId' is distinct from p_site::text or old->'revision' is distinct from to_jsonb(p_revision) or old->'removalEnabled' is distinct from 'false'::jsonb or jsonb_typeof(old->'websitePolicyDrafts') is distinct from 'number' or jsonb_typeof(old->'invitationDrafts') is distinct from 'number' then raise exception 'Private website impact unavailable' using errcode='42501';end if;
 out:=sb_v11_direct_private.merge_impact760(old,delta);
 if out is null then raise exception 'Private website impact inconsistent' using errcode='42501';end if;
 return out;
end$$;
revoke all on function sb_v11_direct_private.site_impact760(uuid,bigint) from public,anon,authenticated,service_role;
commit;
