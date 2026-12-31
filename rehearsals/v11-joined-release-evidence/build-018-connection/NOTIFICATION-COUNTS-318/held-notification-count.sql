-- Read-only owner-scoped private notification counts, not unread counts.
-- Do not materialize form/contact messages or screenshot payloads.
begin;
do $guard$
declare tbl regclass;
begin
 foreach tbl in array array['public.sb_site_pages'::regclass,'public.sb_form_submissions'::regclass,
 'public.sb_v11_site_contact_receipts'::regclass,'public.sb_v11_own_site_review_receipts'::regclass] loop
  if not exists(select 1 from pg_catalog.pg_class where oid=tbl and relrowsecurity) then raise exception 'Expected private record protection changed';end if;
 end loop;
 if not exists(select 1 from pg_catalog.pg_index where indexrelid='public.sb_site_pages_v11_owner_unique'::regclass and indisunique) then raise exception 'Expected exact site root scope changed';end if;
 if exists(select 1 from pg_catalog.pg_class c where c.oid in ('public.sb_v11_site_contact_receipts'::regclass,'public.sb_v11_own_site_review_receipts'::regclass) and (has_table_privilege('anon',c.oid,'SELECT') or has_table_privilege('authenticated',c.oid,'SELECT'))) then raise exception 'Unexpected direct private receipt read';end if;
end $guard$;
create function public.sb_v11_own_notification_counts() returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare a uuid:=auth.uid(); site uuid; n integer; forms bigint:=0; contacts bigint:=0; reviews bigint:=0;
begin
 if a is null or (auth.jwt()->>'is_anonymous') is distinct from 'false'
 or public.sb_is_owner() is not true or not exists(select 1 from public.sb_profiles p where p.id=a and p.account_status='active') then return null;end if;
 select count(*) into n from public.sb_site_pages s where s.owner_id=a and s.page_type='v11_account_draft' and s.status='draft' and s.slug='v11-account-draft-'||a::text;
 if n>1 then return null;end if;
 if n=1 then
  select s.id into site from public.sb_site_pages s where s.owner_id=a and s.page_type='v11_account_draft' and s.status='draft' and s.slug='v11-account-draft-'||a::text;
  -- Same retained form inbox scope and status as supabase-studio-store018.
  select count(*) into forms from public.sb_form_submissions f where f.status='v11_private_test' and f.v11_recipient_id=a and f.v11_site_id=site and f.v11_request_id is not null and f.v11_page_id is not null;
  select count(*) into contacts from public.sb_v11_site_contact_receipts c where c.owner_id=a and c.site_id=site;
 end if;
 -- Existing own website review notification scope includes all own retained
 -- site receipt sets; only pending and not archived (not legacy review queue).
 select count(*) into reviews from public.sb_v11_own_site_review_receipts r where r.owner_id=a and r.status='Pending' and r.archived is false;
 return jsonb_build_object('formResponses',forms,'contactNotes',contacts,'pendingWebsiteReview',reviews);
end $$;
revoke all on function public.sb_v11_own_notification_counts() from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_own_notification_counts() to authenticated;
commit;
