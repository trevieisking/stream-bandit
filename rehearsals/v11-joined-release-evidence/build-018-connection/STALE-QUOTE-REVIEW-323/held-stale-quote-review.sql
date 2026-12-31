-- Current owner-only review queue for stale private member plan quotes.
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
create function public.sb_v11_own_stale_member_quote_page(p_site uuid,p_offset integer)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare a uuid:=auth.uid(); current_revision bigint; site_title text; result jsonb;
begin
 if a is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.sb_is_owner() is not true
 or not exists(select 1 from public.sb_profiles p where p.id=a and p.account_status='active')
 or p_site is null or p_offset is null or p_offset<0 or p_offset%25<>0 or p_offset>1000000000 then return null;end if;
 select coalesce(c.revision,0),case when length(btrim(s.settings_json->'design'->>'title')) between 1 and 80
 and length(s.settings_json->'design'->>'title')<=80 and s.settings_json->'design'->>'title'!~'[[:cntrl:]]'
 then s.settings_json->'design'->>'title' else 'Private website draft' end into current_revision,site_title
 from public.sb_site_pages s left join public.sb_v11_creator_subscription_drafts c on c.site_id=s.id and c.owner_id=a
 where s.id=p_site and s.owner_id=a and s.page_type='v11_account_draft' and s.status='draft' and s.slug='v11-account-draft-'||a::text;
 if not found then return null;end if;
 with stale as materialized (
  select m.id,m.member_id,m.draft_status,m.revision,m.created_at,d.revision plan_revision,d.quote
  from public.sb_v11_creator_member_plan_drafts d join public.sb_v11_creator_memberships m
   on m.id=d.membership_id and m.owner_id=d.owner_id and m.site_id=d.site_id
  where d.owner_id=a and d.site_id=p_site and d.quote is not null and m.member_id<>a
   and m.draft_status in ('Active','Pending','Suspended') and
   (d.quote->>'membershipRevision' is distinct from m.revision::text or d.quote->>'catalogueRevision' is distinct from current_revision::text
    or (d.quote->'offer'->>'end' is not null and d.quote->'offer'->>'end'<to_char(timezone('Europe/London',now())::date,'YYYY-MM-DD')))
 ), page as (
  select * from stale order by created_at desc,id asc limit 25 offset p_offset
 ), projected as (
  select r.id,r.created_at,jsonb_build_object('id',r.id,
   'name',case when length(btrim(p.display_name)) between 1 and 100 and length(p.display_name)<=100 and p.display_name!~'[[:cntrl:]]' then btrim(p.display_name)
    when length(btrim(p.username)) between 1 and 100 and length(p.username)<=100 and p.username!~'[[:cntrl:]]' then btrim(p.username) else 'Member' end,
   'status',r.draft_status,'revision',r.revision,'joinedAt',r.created_at,
   'plan',jsonb_build_object('membershipId',r.id,'membershipRevision',r.revision,'catalogueRevision',current_revision,'planRevision',r.plan_revision,'stale',true,
    'quote',jsonb_build_object('tierId',r.quote->'tierId','name',r.quote->'name','cycle',r.quote->'cycle','regularPrice',r.quote->'regularPrice',
     'catalogueRevision',r.quote->'catalogueRevision','membershipRevision',r.quote->'membershipRevision',
     'offer',case when jsonb_typeof(r.quote->'offer')='object' then jsonb_build_object('id',r.quote->'offer'->'id','name',r.quote->'offer'->'name','price',r.quote->'offer'->'price','cycles',r.quote->'offer'->'cycles','start',r.quote->'offer'->'start','end',r.quote->'offer'->'end') else null end))) item
  from page r left join public.sb_profiles p on p.id=r.member_id
 )
 select jsonb_build_object('ok',true,'site',jsonb_build_object('id',p_site,'title',site_title),'offset',p_offset,
   'hasMore',(select count(*) from stale)>p_offset::bigint+25,'total',(select count(*) from stale),
   'members',coalesce((select jsonb_agg(item order by created_at desc,id asc) from projected),'[]'::jsonb)) into result;
 return result;
end $$;
revoke all on function public.sb_v11_own_stale_member_quote_page(uuid,integer) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_own_stale_member_quote_page(uuid,integer) to authenticated;
commit;
