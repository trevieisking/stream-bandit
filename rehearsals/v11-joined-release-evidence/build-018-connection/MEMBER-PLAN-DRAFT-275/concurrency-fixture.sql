\set ON_ERROR_STOP on
create role anon;create role authenticated;create role service_role bypassrls;
create table public.sb_profiles(id uuid primary key,account_status text,role text,admin_level text);
create table public.sb_site_pages(id uuid primary key,owner_id uuid,status text,page_type text,slug text);
insert into sb_profiles values('11111111-1111-4111-8111-111111111111','active','admin','owner'),('22222222-2222-4222-8222-222222222222','active','member','none');
insert into sb_site_pages values('33333333-3333-4333-8333-333333333333','11111111-1111-4111-8111-111111111111','draft','v11_account_draft','v11-account-draft-11111111-1111-4111-8111-111111111111');
-- Private creator-site membership directory. No join/invite or access enforcement.
CREATE TABLE public.sb_v11_creator_memberships (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 owner_id uuid NOT NULL REFERENCES public.sb_profiles(id) ON DELETE CASCADE,
 site_id uuid NOT NULL REFERENCES public.sb_site_pages(id) ON DELETE CASCADE,
 member_id uuid NOT NULL REFERENCES public.sb_profiles(id) ON DELETE CASCADE,
 draft_status text NOT NULL DEFAULT 'Pending' CHECK(draft_status IN ('Pending','Active','Suspended')),
 revision bigint NOT NULL DEFAULT 1 CHECK(revision BETWEEN 1 AND 9007199254740990),
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(site_id,member_id),
 CHECK(owner_id<>member_id)
);
CREATE INDEX sb_v11_creator_memberships_owner_site_order ON public.sb_v11_creator_memberships(owner_id,site_id,created_at DESC,id ASC);
ALTER TABLE public.sb_v11_creator_memberships ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.sb_v11_creator_memberships FROM PUBLIC,anon,authenticated,service_role;
GRANT SELECT ON public.sb_v11_creator_memberships TO service_role;
CREATE FUNCTION public.sb_v11_transition_creator_membership(p_owner uuid,p_site uuid,p_membership uuid,p_expected bigint,p_action text)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$
DECLARE prior text; next_status text; changed integer;
BEGIN
 IF p_owner IS NULL OR p_site IS NULL OR p_membership IS NULL OR p_expected IS NULL OR p_expected<1 OR p_expected>=9007199254740990 OR p_action IS NULL OR p_action NOT IN ('activate','suspend','restore') THEN RETURN 0; END IF;
 PERFORM 1 FROM public.sb_profiles WHERE id=p_owner AND account_status='active' AND (role='admin' OR admin_level='owner') FOR UPDATE;
 IF NOT FOUND THEN RETURN 0; END IF;
 PERFORM 1 FROM public.sb_site_pages WHERE id=p_site AND owner_id=p_owner AND status='draft' AND page_type='v11_account_draft' AND slug='v11-account-draft-'||p_owner::text FOR UPDATE;
 IF NOT FOUND THEN RETURN 0; END IF;
 SELECT draft_status INTO prior FROM public.sb_v11_creator_memberships WHERE id=p_membership AND owner_id=p_owner AND site_id=p_site AND revision=p_expected FOR UPDATE;
 IF NOT FOUND THEN RETURN 0; END IF;
 next_status:=CASE WHEN prior='Pending' AND p_action='activate' THEN 'Active' WHEN prior='Active' AND p_action='suspend' THEN 'Suspended' WHEN prior='Suspended' AND p_action='restore' THEN 'Active' ELSE NULL END;
 IF next_status IS NULL THEN RETURN 0; END IF;
 UPDATE public.sb_v11_creator_memberships SET draft_status=next_status,revision=revision+1,updated_at=pg_catalog.now()
 WHERE id=p_membership AND owner_id=p_owner AND site_id=p_site AND revision=p_expected;
 GET DIAGNOSTICS changed=ROW_COUNT;RETURN changed;
END;
$$;
REVOKE ALL ON FUNCTION public.sb_v11_transition_creator_membership(uuid,uuid,uuid,bigint,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.sb_v11_transition_creator_membership(uuid,uuid,uuid,bigint,text) TO service_role;
create table public.sb_v11_creator_subscription_drafts(owner_id uuid not null references public.sb_profiles(id) on delete cascade,site_id uuid primary key references public.sb_site_pages(id) on delete cascade,revision bigint not null check(revision>=1 and revision<=9007199254740990),catalogue jsonb not null check(jsonb_typeof(catalogue)='object' and octet_length(catalogue::text)<=28000),updated_at timestamptz not null default now());
alter table public.sb_v11_creator_subscription_drafts enable row level security;
revoke all on table public.sb_v11_creator_subscription_drafts from public,anon,authenticated,service_role;
grant select on public.sb_v11_creator_subscription_drafts to service_role;
CREATE OR REPLACE FUNCTION public.sb_v11_save_creator_subscription_drafts(p_owner uuid, p_site uuid, p_expected_revision bigint, p_catalogue jsonb)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE t jsonb; d jsonb; e jsonb; k text; v text; price integer; regular integer; i integer:=0; seen_ids text[]:='{}'; seen_names text[]:='{}'; deal_ids text[]:='{}'; changed integer;
BEGIN
 IF p_owner IS NULL OR p_site IS NULL OR p_expected_revision IS NULL OR p_expected_revision<0 OR p_expected_revision>=9007199254740990 OR p_catalogue IS NULL OR pg_catalog.jsonb_typeof(p_catalogue)<>'object' OR pg_catalog.octet_length(p_catalogue::text)>28000 THEN RETURN 0; END IF;
 IF (SELECT pg_catalog.count(*) FROM pg_catalog.jsonb_object_keys(p_catalogue))<>2 OR NOT(p_catalogue ?& ARRAY['tiers','deals']) OR pg_catalog.jsonb_typeof(p_catalogue->'tiers')<>'array' OR pg_catalog.jsonb_typeof(p_catalogue->'deals')<>'array' THEN RETURN 0; END IF;
 IF pg_catalog.jsonb_array_length(p_catalogue->'tiers')>12 OR pg_catalog.jsonb_array_length(p_catalogue->'deals')>24 THEN RETURN 0; END IF;
 FOR t IN SELECT * FROM pg_catalog.jsonb_array_elements(p_catalogue->'tiers') LOOP
  IF pg_catalog.jsonb_typeof(t)<>'object' THEN RETURN 0; END IF;
  IF (SELECT pg_catalog.count(*) FROM pg_catalog.jsonb_object_keys(t))<>5 OR NOT(t ?& ARRAY['id','name','description','month','year']) OR pg_catalog.jsonb_typeof(t->'id')<>'string' OR (t->>'id')!~'^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$'
    OR pg_catalog.jsonb_typeof(t->'name')<>'string' OR pg_catalog.char_length(t->>'name') NOT BETWEEN 1 AND 60 OR pg_catalog.btrim(t->>'name')<>t->>'name' OR (t->>'name')~'[[:cntrl:]]'
    OR pg_catalog.jsonb_typeof(t->'description')<>'string' OR pg_catalog.char_length(t->>'description')>240 OR pg_catalog.btrim(t->>'description')<>t->>'description' OR (t->>'description')~'[[:cntrl:]]' THEN RETURN 0; END IF;
  IF t->>'id'=ANY(seen_ids) OR pg_catalog.lower(t->>'name')=ANY(seen_names) THEN RETURN 0; END IF;
  seen_ids:=pg_catalog.array_append(seen_ids,t->>'id');seen_names:=pg_catalog.array_append(seen_names,pg_catalog.lower(t->>'name'));
  IF pg_catalog.jsonb_typeof(t->'month')='null' AND pg_catalog.jsonb_typeof(t->'year')='null' THEN RETURN 0;END IF;
  FOREACH k IN ARRAY ARRAY['month','year'] LOOP
   IF pg_catalog.jsonb_typeof(t->k)<>'null' AND (pg_catalog.jsonb_typeof(t->k)<>'number' OR (t->>k)!~'^[0-9]{1,6}$') THEN RETURN 0; END IF;
  END LOOP;
 END LOOP;
 FOR d IN SELECT * FROM pg_catalog.jsonb_array_elements(p_catalogue->'deals') LOOP
  IF pg_catalog.jsonb_typeof(d)<>'object' THEN RETURN 0; END IF;
  IF (SELECT pg_catalog.count(*) FROM pg_catalog.jsonb_object_keys(d))<>8 OR NOT(d ?& ARRAY['id','tierId','name','cycle','cycles','price','start','end'])
   OR pg_catalog.jsonb_typeof(d->'id')<>'string' OR (d->>'id')!~'^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' OR d->>'id'=ANY(deal_ids)
   OR pg_catalog.jsonb_typeof(d->'tierId')<>'string' OR NOT(d->>'tierId'=ANY(seen_ids))
   OR pg_catalog.jsonb_typeof(d->'name')<>'string' OR pg_catalog.char_length(d->>'name') NOT BETWEEN 1 AND 60 OR pg_catalog.btrim(d->>'name')<>d->>'name' OR (d->>'name')~'[[:cntrl:]]'
   OR pg_catalog.jsonb_typeof(d->'cycle')<>'string' OR d->>'cycle' NOT IN ('month','year')
   OR pg_catalog.jsonb_typeof(d->'cycles')<>'number' OR (d->>'cycles')!~'^[0-9]{1,2}$' OR pg_catalog.jsonb_typeof(d->'price')<>'number' OR (d->>'price')!~'^[0-9]{1,6}$'
   OR pg_catalog.jsonb_typeof(d->'start')<>'string' OR pg_catalog.jsonb_typeof(d->'end')<>'string' OR (d->>'start')!~'^\d{4}-\d{2}-\d{2}$' OR (d->>'end')!~'^\d{4}-\d{2}-\d{2}$' THEN RETURN 0; END IF;
  IF (d->>'cycles')::integer NOT BETWEEN 1 AND (CASE WHEN d->>'cycle'='month' THEN 12 ELSE 3 END) THEN RETURN 0; END IF;
  IF (d->>'start')::date>(d->>'end')::date OR pg_catalog.to_char((d->>'start')::date,'YYYY-MM-DD')<>d->>'start' OR pg_catalog.to_char((d->>'end')::date,'YYYY-MM-DD')<>d->>'end' THEN RETURN 0; END IF;
  SELECT x INTO t FROM pg_catalog.jsonb_array_elements(p_catalogue->'tiers') x WHERE x->>'id'=d->>'tierId';
  regular:=(t->>(d->>'cycle'))::integer;price:=(d->>'price')::integer;
  IF regular IS NULL OR price>=regular THEN RETURN 0; END IF;
  FOR e IN SELECT * FROM pg_catalog.jsonb_array_elements(p_catalogue->'deals') LOOP
   IF e->>'id'=ANY(deal_ids) AND e->>'tierId'=d->>'tierId' AND e->>'cycle'=d->>'cycle' AND e->>'start'<=d->>'end' AND d->>'start'<=e->>'end' THEN RETURN 0; END IF;
  END LOOP;
  deal_ids:=pg_catalog.array_append(deal_ids,d->>'id');
 END LOOP;
 PERFORM 1 FROM public.sb_profiles WHERE id=p_owner AND account_status='active' AND (role='admin' OR admin_level='owner') FOR UPDATE;
 IF NOT FOUND THEN RETURN 0; END IF;
 PERFORM 1 FROM public.sb_site_pages WHERE id=p_site AND owner_id=p_owner AND status='draft' AND page_type='v11_account_draft' AND slug='v11-account-draft-'||p_owner::text FOR UPDATE;
 IF NOT FOUND THEN RETURN 0; END IF;
 IF p_expected_revision=0 THEN
  INSERT INTO public.sb_v11_creator_subscription_drafts(owner_id,site_id,revision,catalogue) VALUES(p_owner,p_site,1,p_catalogue) ON CONFLICT(site_id) DO NOTHING;
 ELSE
  UPDATE public.sb_v11_creator_subscription_drafts SET revision=p_expected_revision+1,catalogue=p_catalogue,updated_at=pg_catalog.now() WHERE owner_id=p_owner AND site_id=p_site AND revision=p_expected_revision;
 END IF;
 GET DIAGNOSTICS changed=ROW_COUNT; RETURN changed;
 EXCEPTION WHEN invalid_datetime_format OR datetime_field_overflow OR invalid_text_representation OR numeric_value_out_of_range THEN RETURN 0;
END;
$function$;
revoke all on function public.sb_v11_save_creator_subscription_drafts(uuid,uuid,bigint,jsonb) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_save_creator_subscription_drafts(uuid,uuid,bigint,jsonb) to service_role;
\ir migration.sql
insert into sb_v11_creator_memberships(id,owner_id,site_id,member_id) values('44444444-4444-4444-8444-444444444444','11111111-1111-4111-8111-111111111111','33333333-3333-4333-8333-333333333333','22222222-2222-4222-8222-222222222222');
select public.sb_v11_save_creator_subscription_drafts('11111111-1111-4111-8111-111111111111','33333333-3333-4333-8333-333333333333',0,'{"tiers":[{"id":"55555555-5555-4555-8555-555555555555","name":"Fictional tier","description":"","month":499,"year":null}],"deals":[]}');
