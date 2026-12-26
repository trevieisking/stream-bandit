-- Exact platform-owner scoped all-page search of already-approved read-only account fields.
-- No additional identifiers, private email, admin notes, permission JSON or billing.
begin;
do $$begin
 if not exists(select 1 from pg_catalog.pg_class where oid='public.sb_profiles'::regclass and relrowsecurity) then raise exception 'Expected profile protection changed';end if;
end$$;
create function public.sb_v11_platform_account_search(p_query text,p_status text,p_plan text,p_offset integer)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare a uuid:=auth.uid(); result jsonb;
 known constant text[]:=array['free','viewer_plus','creator_starter','creator_growth','creator_pro','studio_business','platform_owner','enterprise'];
begin
 if a is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.sb_is_owner() is not true
 or not exists(select 1 from public.sb_profiles p where p.id=a and p.role='admin' and p.admin_level='owner' and p.account_status='active' and p.plan_key='platform_owner')
 or p_query is null or length(p_query)>100 or p_query~'[[:cntrl:]]' or p_status is null or p_status not in ('all','active','limited','restricted','banned','review')
 or p_plan is null or not(p_plan='all' or p_plan='unmapped' or p_plan=any(known)) or p_offset is null or p_offset<0 or p_offset%25<>0 or p_offset>1000000000 then return null;end if;
 with projected as materialized (
  select p.id,coalesce(nullif(left(btrim(p.display_name),100),''),nullif(left(btrim(p.username),100),''),'Account') as display_name,
   coalesce(left(btrim(p.channel_name),100),'') as channel,p.role,p.admin_level,p.account_status,left(btrim(p.plan_key),80) as plan,p.can_submit
  from public.sb_profiles p
 ), matched as materialized (
  select * from projected where (p_status='all' or account_status=p_status)
   and (p_plan='all' or p_plan='free' and plan in ('free','free_viewer') or p_plan='unmapped' and not(plan=any(known) or plan='free_viewer') or plan=p_plan and p_plan=any(known))
   and (btrim(p_query)='' or strpos(lower(display_name),lower(btrim(p_query)))>0 or strpos(lower(channel),lower(btrim(p_query)))>0)
 ), page as (select * from matched order by id limit 25 offset p_offset)
 select jsonb_build_object('ok',true,'query',p_query,'statusFilter',p_status,'planFilter',p_plan,'offset',p_offset,'total',(select count(*) from matched),
   'hasMore',(select count(*) from matched)>p_offset::bigint+25,
   'accounts',coalesce((select jsonb_agg(jsonb_build_object('displayName',display_name,'channel',channel,'role',role,'adminLevel',admin_level,'status',account_status,'plan',plan,'canSubmit',can_submit,'self',id=a) order by id) from page),'[]'::jsonb))
 into result;
 return result;
end$$;
revoke all on function public.sb_v11_platform_account_search(text,text,text,integer) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_platform_account_search(text,text,text,integer) to authenticated;
commit;
