-- Owner-only aggregate review of private member plan quotes before catalogue edits.
-- No member identifiers, amounts, personal data, writes, entitlement or payment changes.
begin;
do $guard$
declare tbl regclass;
begin
 foreach tbl in array array['public.sb_site_pages'::regclass,'public.sb_v11_creator_subscription_drafts'::regclass,
 'public.sb_v11_creator_memberships'::regclass,'public.sb_v11_creator_member_plan_drafts'::regclass] loop
  if not exists(select 1 from pg_catalog.pg_class where oid=tbl and relrowsecurity) then raise exception 'Expected private record protection changed';end if;
 end loop;
 if not exists(select 1 from pg_catalog.pg_index where indexrelid='public.sb_site_pages_v11_owner_unique'::regclass and indisunique) then raise exception 'Expected exact site root scope changed';end if;
 if exists(select 1 from pg_catalog.pg_class c where c.oid in ('public.sb_v11_creator_subscription_drafts'::regclass,'public.sb_v11_creator_memberships'::regclass,'public.sb_v11_creator_member_plan_drafts'::regclass)
 and (has_table_privilege('anon',c.oid,'SELECT') or has_table_privilege('authenticated',c.oid,'SELECT'))) then raise exception 'Unexpected direct private quote reads';end if;
end $guard$;
create function public.sb_v11_own_catalogue_quote_impact(p_site uuid,p_revision bigint,p_kind text,p_entry uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare a uuid:=auth.uid(); current_revision bigint; cat jsonb; total bigint; current_count bigint; matching bigint; matching_current bigint;
begin
 if a is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.sb_is_owner() is not true
 or not exists(select 1 from public.sb_profiles p where p.id=a and p.account_status='active')
 or p_site is null or p_revision is null or p_revision<0 or p_revision>9007199254740989
 or p_kind is null or p_kind not in ('catalogue','tier','deal') or (p_kind='catalogue') is distinct from (p_entry is null) then return null;end if;
 select coalesce(c.revision,0),coalesce(c.catalogue,'{"tiers":[],"deals":[]}'::jsonb) into current_revision,cat
 from public.sb_site_pages s left join public.sb_v11_creator_subscription_drafts c on c.site_id=s.id and c.owner_id=a
 where s.id=p_site and s.owner_id=a and s.page_type='v11_account_draft' and s.status='draft' and s.slug='v11-account-draft-'||a::text;
 if not found or current_revision<>p_revision or jsonb_typeof(cat->'tiers') is distinct from 'array'
 or jsonb_typeof(cat->'deals') is distinct from 'array' then return null;end if;
 if p_kind='tier' and (select count(*) from jsonb_array_elements(cat->'tiers') t where t->>'id'=p_entry::text)<>1 then return null;end if;
 if p_kind='deal' and (select count(*) from jsonb_array_elements(cat->'deals') d where d->>'id'=p_entry::text)<>1 then return null;end if;
 with quotes as (
  select d.quote,
   (d.quote->>'membershipRevision' is distinct from m.revision::text or d.quote->>'catalogueRevision' is distinct from current_revision::text
    or (d.quote->'offer'->>'end' is not null and d.quote->'offer'->>'end'<to_char(timezone('Europe/London',now())::date,'YYYY-MM-DD'))) stale
  from public.sb_v11_creator_member_plan_drafts d join public.sb_v11_creator_memberships m
   on m.id=d.membership_id and m.owner_id=d.owner_id and m.site_id=d.site_id
  where d.owner_id=a and d.site_id=p_site and d.quote is not null
 ), labelled as (
  select stale,case p_kind when 'tier' then quote->>'tierId'=p_entry::text when 'deal' then quote->'offer'->>'id'=p_entry::text else true end matched from quotes
 )
 select count(*),count(*) filter(where not stale),count(*) filter(where matched),count(*) filter(where matched and not stale)
 into total,current_count,matching,matching_current from labelled;
 return jsonb_build_object('siteId',p_site,'catalogueRevision',current_revision,'kind',p_kind,'entryId',p_entry,
 'totalQuotes',total,'currentQuotes',current_count,'staleQuotes',total-current_count,'matchingQuotes',matching,'matchingCurrentQuotes',matching_current,
 'billingEnabled',false,'accessEnabled',false);
end $$;
revoke all on function public.sb_v11_own_catalogue_quote_impact(uuid,bigint,text,uuid) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_own_catalogue_quote_impact(uuid,bigint,text,uuid) to authenticated;
commit;
