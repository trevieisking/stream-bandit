begin;
-- Read-only, exact current V11 account website draft impact. No removal action.
-- Existing private draft and dependent tables are inaccessible directly to browser roles.
create function public.sb_v11_own_private_site_impact(p_site uuid,p_revision bigint)
returns jsonb language sql stable security definer set search_path='' as $$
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
$$;
revoke all on function public.sb_v11_own_private_site_impact(uuid,bigint) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_own_private_site_impact(uuid,bigint) to authenticated;

commit;
