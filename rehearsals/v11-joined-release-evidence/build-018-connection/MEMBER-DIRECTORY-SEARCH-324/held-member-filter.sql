-- Current owner-only exact site-wide name/status filter; optional outdated quote review.
-- Same membership labels and quote snapshots already available in Creator Members.
-- No write, payment, plan activation, account or permission changes.
begin;
do $guard$
declare tbl regclass;
begin
 foreach tbl in array array['public.sb_site_pages'::regclass,'public.sb_v11_creator_subscription_drafts'::regclass,
 'public.sb_v11_creator_memberships'::regclass,'public.sb_v11_creator_member_plan_drafts'::regclass] loop
  if not exists(select 1 from pg_catalog.pg_class where oid=tbl and relrowsecurity) then raise exception 'Expected private record protection changed';end if;
 end loop;
 if not exists(select 1 from pg_catalog.pg_index where indexrelid='public.sb_site_pages_v11_owner_unique'::regclass and indisunique) then raise exception 'Expected current root scope changed';end if;
 if exists(select 1 from pg_catalog.pg_class c where c.oid in ('public.sb_v11_creator_subscription_drafts'::regclass,'public.sb_v11_creator_memberships'::regclass,'public.sb_v11_creator_member_plan_drafts'::regclass)
 and (has_table_privilege('anon',c.oid,'SELECT') or has_table_privilege('authenticated',c.oid,'SELECT'))) then raise exception 'Unexpected direct private quote reads';end if;
end $guard$;
create function public.sb_v11_own_member_directory_filter(p_site uuid,p_offset integer,p_query text,p_status text,p_review_only boolean)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare a uuid:=auth.uid(); current_revision bigint; site_title text; result jsonb;
begin
 if a is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.sb_is_owner() is not true
 or not exists(select 1 from public.sb_profiles p where p.id=a and p.account_status='active')
 or p_site is null or p_offset is null or p_offset<0 or p_offset%25<>0 or p_offset>1000000000 or p_query is null or length(p_query)>80 or p_query~'[[:cntrl:]]' or p_status is null or p_status not in ('All statuses','Active','Pending','Suspended') or p_review_only is null then return null;end if;
 select coalesce(c.revision,0),case when length(btrim(s.settings_json->'design'->>'title')) between 1 and 80
 and length(s.settings_json->'design'->>'title')<=80 and s.settings_json->'design'->>'title'!~'[[:cntrl:]]'
 then s.settings_json->'design'->>'title' else 'Private website draft' end into current_revision,site_title
 from public.sb_site_pages s left join public.sb_v11_creator_subscription_drafts c on c.site_id=s.id and c.owner_id=a
 where s.id=p_site and s.owner_id=a and s.page_type='v11_account_draft' and s.status='draft' and s.slug='v11-account-draft-'||a::text;
 if not found then return null;end if;
 with current_members as materialized (
  select m.id,m.draft_status,m.revision,m.created_at,coalesce(d.revision,0) plan_revision,d.quote,
   case when length(btrim(p.display_name)) between 1 and 100 and length(p.display_name)<=100 and p.display_name!~'[[:cntrl:]]' then btrim(p.display_name)
    when length(btrim(p.username)) between 1 and 100 and length(p.username)<=100 and p.username!~'[[:cntrl:]]' then btrim(p.username) else 'Member' end label,
   coalesce(d.quote is not null and (d.quote->>'membershipRevision' is distinct from m.revision::text or d.quote->>'catalogueRevision' is distinct from current_revision::text
    or (d.quote->'offer'->>'end' is not null and d.quote->'offer'->>'end'<to_char(timezone('Europe/London',now())::date,'YYYY-MM-DD'))),false) stale
  from public.sb_v11_creator_memberships m left join public.sb_v11_creator_member_plan_drafts d
   on m.id=d.membership_id and m.owner_id=d.owner_id and m.site_id=d.site_id
  left join public.sb_profiles p on p.id=m.member_id
  where m.owner_id=a and m.site_id=p_site and m.member_id<>a and m.draft_status in ('Active','Pending','Suspended')
 ), matched as materialized (
  select * from current_members where (p_status='All statuses' or draft_status=p_status)
   and (not p_review_only or stale) and (btrim(p_query)='' or strpos(lower(label),lower(btrim(p_query)))>0)
 ), page as (
  select * from matched order by created_at desc,id asc limit 25 offset p_offset
 ), projected as (
  select r.id,r.created_at,jsonb_build_object('id',r.id,'name',r.label,'status',r.draft_status,'revision',r.revision,'joinedAt',r.created_at,
   'plan',jsonb_build_object('membershipId',r.id,'membershipRevision',r.revision,'catalogueRevision',current_revision,'planRevision',r.plan_revision,'stale',r.stale,
    'quote',case when r.quote is null then null else jsonb_build_object('tierId',r.quote->'tierId','name',r.quote->'name','cycle',r.quote->'cycle','regularPrice',r.quote->'regularPrice',
     'catalogueRevision',r.quote->'catalogueRevision','membershipRevision',r.quote->'membershipRevision',
     'offer',case when jsonb_typeof(r.quote->'offer')='object' then jsonb_build_object('id',r.quote->'offer'->'id','name',r.quote->'offer'->'name','price',r.quote->'offer'->'price','cycles',r.quote->'offer'->'cycles','start',r.quote->'offer'->'start','end',r.quote->'offer'->'end') else null end) end)) item
  from page r
 )
 select jsonb_build_object('ok',true,'site',jsonb_build_object('id',p_site,'title',site_title),'offset',p_offset,
   'hasMore',(select count(*) from matched)>p_offset::bigint+25,'total',(select count(*) from matched),
   'query',p_query,'statusFilter',p_status,'reviewOnly',p_review_only,'members',coalesce((select jsonb_agg(item order by created_at desc,id asc) from projected),'[]'::jsonb)) into result;
 return result;
end $$;
revoke all on function public.sb_v11_own_member_directory_filter(uuid,integer,text,text,boolean) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_own_member_directory_filter(uuid,integer,text,text,boolean) to authenticated;
commit;
