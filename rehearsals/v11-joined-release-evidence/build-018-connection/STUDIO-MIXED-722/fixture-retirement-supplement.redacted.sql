-- REDACTED: rehydrate exact current public/private owner function from verified project catalogue; use no real account IDs, only local synthetic actor claims. The native runner checks real MD5 preconditions.
-- Local disposable schema supplement for exact prior cancellation guard, no real account records.
alter table public.sb_profiles add column role text,add column admin_level text;
alter table public.sb_site_pages add column title text not null default 'Fictional draft',add column layout_json jsonb default '[]'::jsonb,add column updated_at timestamptz;
alter table public.sb_v11_release_candidates add constraint fixture_release_root foreign key(site_id) references public.sb_site_pages(id);
alter table public.sb_site_pages enable row level security;
create policy fixture_legacy_read on public.sb_site_pages for all to authenticated using(true) with check(true);
create policy sb_site_pages_hide_v11_private_drafts on public.sb_site_pages as restrictive for all to anon,authenticated using(page_type is distinct from 'v11_account_draft'::text and slug not like 'v11-account-draft-%'::text) with check(page_type is distinct from 'v11_account_draft'::text and slug not like 'v11-account-draft-%'::text);
grant select,insert,update,delete on public.sb_site_pages to authenticated;
grant select on public.sb_site_pages to anon;
create schema private;
grant usage on schema private to authenticated;
create schema sb_v11_group_guard;
create table public.sb_v11_private_receipt_pause(site_id uuid primary key references public.sb_site_pages(id),owner_id uuid not null,revision bigint not null,paused boolean not null);
do $$declare t text;begin
 foreach t in array array['sb_v11_creator_member_plan_drafts','sb_v11_creator_memberships','sb_v11_creator_prices','sb_v11_creator_reviewer_proposals','sb_v11_creator_site_policy_drafts','sb_v11_creator_subscription_drafts','sb_v11_invitation_drafts','sb_v11_review_site_bindings','sb_v11_site_contact_receipts','sb_v11_site_policy_revision_floors'] loop
 execute format('create table public.%I(id uuid primary key,owner_id uuid not null,site_id uuid not null references public.sb_site_pages(id))',t);
 end loop;
end$$;
create table public.sb_v11_own_site_review_receipts(id uuid primary key,owner_id uuid,site_id uuid);
create table public.sb_form_submissions(id uuid primary key,v11_recipient_id uuid,v11_site_id uuid,v11_request_id uuid);
create table public.sb_v11_group_placements(id uuid primary key,owner_id uuid,scope text,reference_id uuid);
create table public.sb_v11_private_playlist_placements(id uuid primary key,owner_id uuid,scope text,reference_id uuid);
CREATE OR REPLACE FUNCTION private.sb_is_owner_internal()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'private'
AS $function$
  select
    lower(coalesce(auth.jwt() ->> 'email', '')) = '__OWNER_CLAIM_FROM_VERIFIED_FUNCTION__'
    and exists (
      select 1
      from public.sb_profiles p
      where p.id = auth.uid()
        and (
          p.role = 'admin'
          or p.admin_level = 'owner'
        )
    );
$function$;
CREATE OR REPLACE FUNCTION public.sb_is_owner()
 RETURNS boolean
 LANGUAGE sql
 STABLE
 SET search_path TO 'public', 'private'
AS $function$
  select case when auth.uid() is null then false else private.sb_is_owner_internal() end;
$function$;
CREATE OR REPLACE FUNCTION public.sb_v11_own_private_site_impact(p_site uuid, p_revision bigint)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
 select pg_catalog.jsonb_build_object(
  'siteId',s.id,'revision',s.v11_revision,
  'pages',pg_catalog.jsonb_array_length(s.settings_json->'pages'),
  'forms',pg_catalog.jsonb_array_length(s.settings_json->'forms'),
  'addressPrepared',coalesce(s.settings_json#>>'{address,kind}' in ('subdomain','custom'),false),
  'mediaBlocks',(select count(*) from pg_catalog.jsonb_path_query(s.settings_json,'$.pages[*].blocks[*] ? (@.type == "video" || @.type == "playlist" || @.type == "channel" || @.type == "collection" || @.type == "draft-video" || @.type == "draft-playlist" || @.type == "draft-channel" || @.type == "draft-collection")')),
  'groupLinks',(select count(*) from public.sb_v11_group_placements x where x.owner_id=s.owner_id and x.scope='draft' and x.reference_id=s.id),
  'playlistLinks',(select count(*) from public.sb_v11_private_playlist_placements x where x.owner_id=s.owner_id and x.scope='draft' and x.reference_id=s.id),
  'savedReleaseCopies',(select count(*) from public.sb_v11_release_candidates x where x.owner_id=s.owner_id and x.site_id=s.id),
  'memberRecords',(select count(*) from public.sb_v11_creator_memberships x where x.owner_id=s.owner_id and x.site_id=s.id),
  'priceDrafts',(select count(*) from public.sb_v11_creator_prices x where x.owner_id=s.owner_id and x.site_id=s.id),
  'subscriptionDrafts',(select count(*) from public.sb_v11_creator_subscription_drafts x where x.owner_id=s.owner_id and x.site_id=s.id),
  'memberPlanDrafts',(select count(*) from public.sb_v11_creator_member_plan_drafts x where x.owner_id=s.owner_id and x.site_id=s.id),
  'reviewerProposals',(select count(*) from public.sb_v11_creator_reviewer_proposals x where x.owner_id=s.owner_id and x.site_id=s.id),
  'reviewBindings',(select count(*) from public.sb_v11_review_site_bindings x where x.owner_id=s.owner_id and x.site_id=s.id),
  'contactReceipts',(select count(*) from public.sb_v11_site_contact_receipts x where x.owner_id=s.owner_id and x.site_id=s.id),
  'formReceipts',(select count(*) from public.sb_form_submissions x where x.v11_recipient_id=s.owner_id and x.v11_site_id=s.id and x.v11_request_id is not null),
  'reviewReceipts',(select count(*) from public.sb_v11_own_site_review_receipts x where x.owner_id=s.owner_id and x.site_id=s.id),
  'removalEnabled',false
 )
 from public.sb_site_pages s
 where p_site is not null and p_revision between 1 and 9007199254740990
 and s.id=p_site and s.v11_revision=p_revision and s.owner_id=(select auth.uid())
 and s.page_type='v11_account_draft' and s.status='draft' and s.slug='v11-account-draft-'||s.owner_id::text
 and (select auth.jwt()->>'is_anonymous')='false' and (select public.sb_is_owner()) is true
 and exists(select 1 from public.sb_profiles a where a.id=s.owner_id and a.account_status='active')
 and pg_catalog.jsonb_typeof(s.settings_json)='object'
 and case when pg_catalog.jsonb_typeof(s.settings_json->'pages')='array' then pg_catalog.jsonb_array_length(s.settings_json->'pages') between 0 and 12 else false end
 and case when pg_catalog.jsonb_typeof(s.settings_json->'forms')='array' then pg_catalog.jsonb_array_length(s.settings_json->'forms') between 0 and 10 else false end
$function$;
CREATE OR REPLACE FUNCTION public.sb_v11_own_private_site_impact_v2(p_site uuid, p_revision bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare actor uuid:=auth.uid(); base jsonb;
begin
 base:=public.sb_v11_own_private_site_impact(p_site,p_revision);
 if actor is null or base is null or base->>'siteId' is distinct from p_site::text or base->>'revision' is distinct from p_revision::text then return null;end if;
 return base||jsonb_build_object('websitePolicyDrafts',(select count(*) from public.sb_v11_creator_site_policy_drafts d where d.owner_id=actor and d.site_id=p_site),'invitationDrafts',(select count(*) from public.sb_v11_invitation_drafts d where d.owner_id=actor and d.site_id=p_site));
end$function$;
CREATE OR REPLACE FUNCTION public.sb_v11_own_private_receipt_pause(p_action text, p_site uuid, p_revision bigint, p_confirm boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a uuid:=auth.uid();s public.sb_site_pages%rowtype;x public.sb_v11_private_receipt_pause%rowtype;rev bigint:=0;paused boolean:=false;
begin
 if a is null or auth.jwt()->>'is_anonymous' is distinct from 'false' or public.sb_is_owner() is distinct from true or p_action is null or p_action not in ('read','pause','resume') then return null;end if;
 perform 1 from public.sb_profiles where id=a and account_status='active' and (role='admin' or admin_level='owner') for share;if not found then return null;end if;
 select * into s from public.sb_site_pages p where p.owner_id=a and p.page_type='v11_account_draft' and p.slug='v11-account-draft-'||a::text and p.status='draft' and (p_site is null or p.id=p_site) for update;
 if not found then return null;end if;
 select * into x from public.sb_v11_private_receipt_pause where site_id=s.id;
 if found then if x.owner_id<>a then return null;end if;rev:=x.revision;paused:=x.paused;end if;
 if p_action='read' then if p_revision is not null or p_confirm is not null then return null;end if;
 else
  if p_site is null or p_revision is distinct from rev or rev>=9007199254740990 or p_confirm is distinct from true or paused=(p_action='pause') then return null;end if;
  rev:=rev+1;paused:=p_action='pause';
  insert into public.sb_v11_private_receipt_pause(site_id,owner_id,revision,paused) values(s.id,a,rev,paused) on conflict(site_id) do update set revision=excluded.revision,paused=excluded.paused;
 end if;
 return jsonb_build_object('siteId',s.id,'siteTitle',left(s.title,240),'revision',rev,'paused',paused,'publicationAllowed',false);
end$function$;
