-- Owner-only, read-only retained creator record activity. No viewer tracking or metering.
begin;
create function public.sb_v11_own_site_activity()
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare a uuid:=auth.uid();site uuid;site_count integer;last_day date:=timezone('Europe/London',now())::date;first_day date:=last_day-29;start_at timestamptz:=first_day::timestamp at time zone 'Europe/London';cutoff timestamptz:=now();result jsonb;
begin
 if a is null or public.sb_is_owner() is distinct from true or not exists(select 1 from public.sb_profiles p where p.id=a and p.account_status='active') then return null;end if;
 select count(*) into site_count from public.sb_site_pages s where s.owner_id=a and s.page_type='v11_account_draft' and s.status='draft' and s.slug='v11-account-draft-'||a::text;
 if site_count>1 then return null;end if;
 if site_count=0 then return jsonb_build_object('siteExists',false,'fromDate',to_char(first_day,'YYYY-MM-DD'),'throughDate',to_char(last_day,'YYYY-MM-DD'),'days','[]'::jsonb);end if;
 select s.id into site from public.sb_site_pages s where s.owner_id=a and s.page_type='v11_account_draft' and s.status='draft' and s.slug='v11-account-draft-'||a::text;
 with events as (
 select timezone('Europe/London',f.created_at)::date as activity_date,'form' kind from public.sb_form_submissions f where f.v11_recipient_id=a and f.v11_site_id=site and f.v11_request_id is not null and f.v11_page_id is not null and f.created_at>=start_at and f.created_at<=cutoff
 union all select timezone('Europe/London',c.created_at)::date,'contact' from public.sb_v11_site_contact_receipts c where c.owner_id=a and c.site_id=site and c.created_at>=start_at and c.created_at<=cutoff
 union all select timezone('Europe/London',r.created_at)::date,'review' from public.sb_v11_own_site_review_receipts r where r.owner_id=a and r.site_id=site and r.created_at>=start_at and r.created_at<=cutoff
 union all select timezone('Europe/London',m.created_at)::date,'member' from public.sb_v11_creator_memberships m where m.owner_id=a and m.site_id=site and m.created_at>=start_at and m.created_at<=cutoff
 union all select timezone('Europe/London',r.created_at)::date,'release' from public.sb_v11_release_candidates r where r.owner_id=a and r.site_id=site and r.created_at>=start_at and r.created_at<=cutoff
 ), counts as (
 select activity_date,count(*) filter(where kind='form') forms,count(*) filter(where kind='contact') contacts,count(*) filter(where kind='review') reviews,count(*) filter(where kind='member') members,count(*) filter(where kind='release') releases from events group by activity_date
 ), days as (
 select first_day+i as activity_date from generate_series(0,29) i
 )
 select jsonb_agg(jsonb_build_object('date',to_char(d.activity_date,'YYYY-MM-DD'),'forms',coalesce(c.forms,0),'contacts',coalesce(c.contacts,0),'reviews',coalesce(c.reviews,0),'members',coalesce(c.members,0),'releases',coalesce(c.releases,0)) order by d.activity_date) into result from days d left join counts c on c.activity_date=d.activity_date;
 return jsonb_build_object('siteExists',true,'fromDate',to_char(first_day,'YYYY-MM-DD'),'throughDate',to_char(last_day,'YYYY-MM-DD'),'days',result);
end $$;
revoke all on function public.sb_v11_own_site_activity() from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_own_site_activity() to authenticated;
commit;
