-- Private membership quote only. No subscription, payment, account or access write.
begin;
create table public.sb_v11_creator_member_plan_drafts (
 membership_id uuid primary key references public.sb_v11_creator_memberships(id) on delete cascade,
 owner_id uuid not null references public.sb_profiles(id) on delete cascade,
 site_id uuid not null references public.sb_site_pages(id) on delete cascade,
 revision bigint not null check(revision>=1 and revision<=9007199254740990),
 quote jsonb check(quote is null or (jsonb_typeof(quote)='object' and octet_length(quote::text)<=4000)),
 updated_at timestamptz not null default now()
);
alter table public.sb_v11_creator_member_plan_drafts enable row level security;
revoke all on table public.sb_v11_creator_member_plan_drafts from public,anon,authenticated,service_role;
create index sb_v11_creator_member_plan_drafts_scope on public.sb_v11_creator_member_plan_drafts(owner_id,site_id);
create function public.sb_v11_read_member_plan_draft(p_owner uuid,p_site uuid,p_membership uuid)
returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('siteId',s.id,'membershipId',m.id,'membershipRevision',m.revision,'catalogueRevision',coalesce(c.revision,0),'planRevision',coalesce(d.revision,0),'catalogue',coalesce(c.catalogue,'{"tiers":[],"deals":[]}'::jsonb),'quote',d.quote,
 'stale',coalesce(d.quote is not null and (d.quote->>'membershipRevision' is distinct from m.revision::text or d.quote->>'catalogueRevision' is distinct from coalesce(c.revision,0)::text or (d.quote->'offer'->>'end' is not null and d.quote->'offer'->>'end'<to_char(timezone('Europe/London',now())::date,'YYYY-MM-DD'))),false),
 'billingEnabled',false,'accessEnabled',false)
 from public.sb_v11_creator_memberships m join public.sb_site_pages s on s.id=m.site_id and s.owner_id=m.owner_id
 join public.sb_profiles p on p.id=m.owner_id
 left join public.sb_v11_creator_subscription_drafts c on c.owner_id=m.owner_id and c.site_id=s.id
 left join public.sb_v11_creator_member_plan_drafts d on d.membership_id=m.id and d.site_id=s.id and d.owner_id=m.owner_id
 where m.id=p_membership and s.id=p_site and m.owner_id=p_owner and s.page_type='v11_account_draft' and s.status='draft' and s.slug='v11-account-draft-'||p_owner::text
 and p.account_status='active' and (p.role='admin' or p.admin_level='owner');
$$;
revoke all on function public.sb_v11_read_member_plan_draft(uuid,uuid,uuid) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_read_member_plan_draft(uuid,uuid,uuid) to service_role;
create function public.sb_v11_save_member_plan_draft(p_owner uuid,p_site uuid,p_membership uuid,p_member_revision bigint,p_catalogue_revision bigint,p_plan_revision bigint,p_tier uuid,p_cycle text,p_deal uuid)
returns integer language plpgsql security definer set search_path='' as $$
declare cr bigint:=0;cat jsonb;dr bigint:=0;d_owner uuid;d_site uuid;prior jsonb;t jsonb;offer_row jsonb;offer jsonb;planned jsonb;regular integer;changed integer;
begin
 if p_owner is null or p_site is null or p_membership is null or p_member_revision is null or p_member_revision<1 or p_member_revision>=9007199254740991 or p_catalogue_revision is null or p_catalogue_revision<0 or p_catalogue_revision>=9007199254740991 or p_plan_revision is null or p_plan_revision<0 or p_plan_revision>=9007199254740990 then return 0;end if;
 if p_tier is null then if p_cycle is not null or p_deal is not null then return 0;end if;
 elsif p_cycle is null or p_cycle not in ('month','year') then return 0;end if;
 -- Same scope lock order as existing catalogue saves and membership transitions.
 perform 1 from public.sb_profiles where id=p_owner and account_status='active' and (role='admin' or admin_level='owner') for update;if not found then return 0;end if;
 perform 1 from public.sb_site_pages where id=p_site and owner_id=p_owner and page_type='v11_account_draft' and status='draft' and slug='v11-account-draft-'||p_owner::text for update;if not found then return 0;end if;
 perform 1 from public.sb_v11_creator_memberships where id=p_membership and owner_id=p_owner and site_id=p_site and revision=p_member_revision for update;if not found then return 0;end if;
 select c.revision,c.catalogue into cr,cat from public.sb_v11_creator_subscription_drafts c where c.owner_id=p_owner and c.site_id=p_site for share;
 if coalesce(cr,0)<>p_catalogue_revision then return 0;end if;
 select d.revision,d.owner_id,d.site_id,d.quote into dr,d_owner,d_site,prior from public.sb_v11_creator_member_plan_drafts d where d.membership_id=p_membership for update;
 if found and (d_owner<>p_owner or d_site<>p_site) then return 0;end if;
 if coalesce(dr,0)<>p_plan_revision then return 0;end if;
 if p_tier is null then
  if prior is null then return 0;end if;
  planned:=null;
 else
  if cr is null or cat is null or jsonb_typeof(cat->'tiers') is distinct from 'array' or jsonb_typeof(cat->'deals') is distinct from 'array' then return 0;end if;
  if (select count(*) from jsonb_array_elements(cat->'tiers') x where x->>'id'=p_tier::text)<>1 then return 0;end if;
  select x into t from jsonb_array_elements(cat->'tiers') x where x->>'id'=p_tier::text;
  if jsonb_typeof(t->'name') is distinct from 'string' or char_length(t->>'name') not between 1 and 60 or t->>'name'~'[[:cntrl:]]' or btrim(t->>'name')<>t->>'name' or jsonb_typeof(t->p_cycle) is distinct from 'number' or t->>p_cycle !~ '^[0-9]{1,6}$' then return 0;end if;
  regular:=(t->>p_cycle)::integer;
  if p_deal is not null then
   if (select count(*) from jsonb_array_elements(cat->'deals') x where x->>'id'=p_deal::text and x->>'tierId'=p_tier::text and x->>'cycle'=p_cycle)<>1 then return 0;end if;
   select x into offer_row from jsonb_array_elements(cat->'deals') x where x->>'id'=p_deal::text and x->>'tierId'=p_tier::text and x->>'cycle'=p_cycle;
   if jsonb_typeof(offer_row->'name') is distinct from 'string' or char_length(offer_row->>'name') not between 1 and 60 or offer_row->>'name'~'[[:cntrl:]]' or btrim(offer_row->>'name')<>offer_row->>'name' or jsonb_typeof(offer_row->'price') is distinct from 'number' or offer_row->>'price'!~'^[0-9]{1,6}$' or (offer_row->>'price')::int>=regular or jsonb_typeof(offer_row->'cycles') is distinct from 'number' or offer_row->>'cycles'!~'^[0-9]{1,2}$' or (offer_row->>'cycles')::int not between 1 and (case when p_cycle='month' then 12 else 3 end) or jsonb_typeof(offer_row->'start') is distinct from 'string' or jsonb_typeof(offer_row->'end') is distinct from 'string' or offer_row->>'start'!~'^\d{4}-\d{2}-\d{2}$' or offer_row->>'end'!~'^\d{4}-\d{2}-\d{2}$' or (offer_row->>'start')::date>(offer_row->>'end')::date or (offer_row->>'end')::date<timezone('Europe/London',now())::date then return 0;end if;
   offer:=jsonb_build_object('id',p_deal,'name',offer_row->>'name','price',(offer_row->>'price')::int,'cycles',(offer_row->>'cycles')::int,'start',offer_row->>'start','end',offer_row->>'end');
  end if;
  planned:=jsonb_build_object('tierId',p_tier,'name',t->>'name','cycle',p_cycle,'regularPrice',regular,'offer',offer,'catalogueRevision',cr,'membershipRevision',p_member_revision);
 end if;
 if dr is null then insert into public.sb_v11_creator_member_plan_drafts(membership_id,owner_id,site_id,revision,quote) values(p_membership,p_owner,p_site,1,planned) on conflict(membership_id) do nothing;
 else update public.sb_v11_creator_member_plan_drafts set revision=revision+1,quote=planned,updated_at=now() where membership_id=p_membership and owner_id=p_owner and site_id=p_site and revision=p_plan_revision;end if;
 get diagnostics changed=row_count;return changed;
 exception when invalid_datetime_format or datetime_field_overflow or invalid_text_representation or numeric_value_out_of_range then return 0;
end $$;
revoke all on function public.sb_v11_save_member_plan_draft(uuid,uuid,uuid,bigint,bigint,bigint,uuid,text,uuid) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_save_member_plan_draft(uuid,uuid,uuid,bigint,bigint,bigint,uuid,text,uuid) to service_role;
commit;
