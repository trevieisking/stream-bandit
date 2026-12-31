CREATE OR REPLACE FUNCTION public.sb_v11_own_closure_impact()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a uuid:=auth.uid();
begin
 if a is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.sb_is_owner() is distinct from true or not exists(select 1 from public.sb_profiles p where p.id=a and p.account_status='active') then return null;end if;
 return jsonb_build_object(
  'videoListings',(select count(*) from public.sb_movies where owner_id=a),
  'legacyPlaylists',(select count(*) from public.sb_playlists where owner_id=a),
  'legacyChannels',(select count(*) from public.sb_channels where owner_id=a),
  'legacyCollections',(select count(*) from public.sb_collections where created_by=a),
  'privatePlaylists',(select count(*) from public.sb_v11_private_playlist_drafts where owner_id=a),
  'privateGroups',(select count(*) from public.sb_v11_creator_groups where owner_id=a),
  'customGenres',(select count(*) from public.sb_v11_creator_genres where owner_id=a),
  'siteRecords',(select count(*) from public.sb_site_pages where owner_id=a),
  'savedReleaseCopies',(select count(*) from public.sb_v11_release_candidates where owner_id=a),
  'likes',(select count(*) from public.sb_likes where user_id=a),
  'favourites',(select count(*) from public.sb_favourites where user_id=a),
  'watchlist',(select count(*) from public.sb_watchlist where user_id=a),
  'watchProgress',(select count(*) from public.sb_watch_progress where user_id=a),
  'ownedMemberRecords',(select count(*) from public.sb_v11_creator_memberships where owner_id=a),
  'ownMembershipRecords',(select count(*) from public.sb_v11_creator_memberships where member_id=a),
  'privateContactReceipts',(select count(*) from public.sb_v11_site_contact_receipts where owner_id=a),
  'privateFormReceipts',(select count(*) from public.sb_form_submissions where v11_recipient_id=a and v11_request_id is not null),
  'privateReviewReceipts',(select count(*) from public.sb_v11_own_site_review_receipts where owner_id=a),
  'recordedArtworkObjects',(select count(*) from storage.objects where bucket_id='stream-bandit-images' and owner_id=a::text),
  'existingClosureRequests',(select count(*) from public.sb_account_deletion_requests where profile_id=a)
 );
end $function$
;

CREATE OR REPLACE FUNCTION public.sb_v11_own_closure_impact_v2()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare actor uuid:=auth.uid();base jsonb;
begin
 base:=public.sb_v11_own_closure_impact();
 if actor is null or base is null then return null;end if;
 return base||jsonb_build_object('websitePolicyDrafts',(select count(*) from public.sb_v11_creator_site_policy_drafts d where d.owner_id=actor),'ownedInvitationDrafts',(select count(*) from public.sb_v11_invitation_drafts d where d.owner_id=actor),'invitationAccountReferences',(select count(*) from public.sb_v11_invitation_drafts d where d.recipient_id=actor));
end$function$
;

CREATE OR REPLACE FUNCTION public.sb_v11_own_closure_impact_v3()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a uuid:=auth.uid(); existing jsonb;
begin
 if a is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.sb_is_owner() is distinct from true or not exists(select 1 from public.sb_profiles p where p.id=a and p.account_status='active') then return null;end if;
 existing:=public.sb_v11_own_closure_impact_v2();if existing is null then return null;end if;
 return existing||jsonb_build_object(
  'policyRevisionMarkers',(select count(*) from public.sb_v11_site_policy_revision_floors where owner_id=a),
  'reviewReplayMarkers',(select count(*) from public.sb_v11_own_site_review_removed where owner_id=a),
  'moderationDrafts',(select count(*) from sb_v11_moderation_guard.drafts where owner_id=a),
  'moderationReplayMarkers',(select count(*) from sb_v11_moderation_guard.removed_drafts where owner_id=a)
 );
end$function$
;

CREATE OR REPLACE FUNCTION public.sb_v11_own_closure_impact_v4()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a uuid:=auth.uid(); existing jsonb;
begin
 if a is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.sb_is_owner() is distinct from true or not exists(select 1 from public.sb_profiles p where p.id=a and p.account_status='active') then return null;end if;
 existing:=public.sb_v11_own_closure_impact_v3();if existing is null then return null;end if;
 return existing||jsonb_build_object(
  'receiptPauseMarkers',(select count(*) from public.sb_v11_private_receipt_pause where owner_id=a),
  'websiteCancellationMarkers',(select count(*) from public.sb_v11_pristine_site_retirements where owner_id=a),
  'contactReplyRecords',(select count(*) from public.sb_v11_contact_reply_drafts d join public.sb_v11_site_contact_receipts r on r.id=d.receipt_id where r.owner_id=a),
  'formReplyRecords',(select count(*) from public.sb_v11_form_reply_drafts d join public.sb_form_submissions r on r.id=d.receipt_id where r.v11_recipient_id=a and r.submitter_id=a and r.v11_request_id is not null),
  'contactArchiveMarkers',(select count(*) from public.sb_v11_contact_receipt_archive d join public.sb_v11_site_contact_receipts r on r.id=d.receipt_id where r.owner_id=a),
  'formArchiveMarkers',(select count(*) from public.sb_v11_form_receipt_archive d join public.sb_form_submissions r on r.id=d.receipt_id where r.v11_recipient_id=a and r.submitter_id=a and r.v11_request_id is not null)
 );
end$function$
;

CREATE OR REPLACE FUNCTION public.sb_v11_own_channel_image_usage()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a uuid:=auth.uid(); image_count bigint; slot_count bigint; used_bytes bigint;
begin
 if a is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.sb_is_owner() is distinct from true or not exists(select 1 from public.sb_profiles p where p.id=a and p.account_status='active') then return null;end if;
 select count(webp),count(*),coalesce(sum(octet_length(webp)),0) into image_count,slot_count,used_bytes from sb_v11_channel_images_private.images where owner_id=a;
 return jsonb_build_object('imageCount',image_count,'slotCount',slot_count,'usedBytes',used_bytes);
end $function$
;

CREATE OR REPLACE FUNCTION public.sb_v11_own_closure_impact_v5()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a uuid:=auth.uid(); prior jsonb; images jsonb;
begin
 if a is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.sb_is_owner() is distinct from true or not exists(select 1 from public.sb_profiles p where p.id=a and p.account_status='active') then return null;end if;
 prior:=public.sb_v11_own_closure_impact_v4();images:=public.sb_v11_own_channel_image_usage();
 if prior is null or images is null or prior ?| array['privateChannelImages','privateChannelImageSlots','privateChannelImageBytes'] then return null;end if;
 return prior||jsonb_build_object('privateChannelImages',images->'imageCount','privateChannelImageSlots',images->'slotCount','privateChannelImageBytes',images->'usedBytes');
end $function$
;

CREATE OR REPLACE FUNCTION public.sb_v11_own_form_image_inventory()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a uuid:=auth.uid();n bigint;b bigint;
begin
 if a is null or auth.jwt()->>'is_anonymous' is distinct from 'false' or public.sb_is_owner() is distinct from true then return null;end if;
 perform 1 from public.sb_profiles p where p.id=a and p.account_status='active' and (p.role='admin' or p.admin_level='owner') for share;if not found then return null;end if;
 select count(*),coalesce(sum(octet_length(i.webp)),0) into n,b from sb_v11_form_attachments_private.images i join public.sb_form_submissions r on r.id=i.receipt_id where r.v11_recipient_id=a and r.submitter_id=a and r.v11_request_id is not null and r.status='v11_private_test';
 return jsonb_build_object('imageCount',n,'usedBytes',b);
end$function$
;

CREATE OR REPLACE FUNCTION public.sb_v11_own_closure_impact_v7()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a uuid:=auth.uid();prior jsonb;images jsonb;forms bigint;contacts bigint;
begin
 if a is null or auth.jwt()->>'is_anonymous' is distinct from 'false' or public.sb_is_owner() is distinct from true then return null;end if;
 perform 1 from public.sb_profiles p where p.id=a and p.account_status='active' and (p.role='admin' or p.admin_level='owner') for share;if not found then return null;end if;
 prior:=public.sb_v11_own_closure_impact_v5();images:=public.sb_v11_own_form_image_inventory();
 if prior is null or images is null or prior ?| array['privateFormImages','privateFormImageBytes','formReadMarkers','contactReadMarkers'] then return null;end if;
 select count(*) into forms from public.sb_v11_form_receipt_read_marker m join public.sb_form_submissions r on r.id=m.receipt_id where r.v11_recipient_id=a and r.submitter_id=a and r.v11_request_id is not null;
 select count(*) into contacts from public.sb_v11_contact_receipt_read_marker m join public.sb_v11_site_contact_receipts r on r.id=m.receipt_id where r.owner_id=a;
 if forms>coalesce((prior->>'privateFormReceipts')::bigint,-1) or contacts>coalesce((prior->>'privateContactReceipts')::bigint,-1) then return null;end if;
 if public.sb_is_owner() is distinct from true then return null;end if;
 return prior||jsonb_build_object('privateFormImages',images->'imageCount','privateFormImageBytes',images->'usedBytes','formReadMarkers',forms,'contactReadMarkers',contacts);
end $function$
;

CREATE OR REPLACE FUNCTION public.sb_v11_own_private_upload_impact(p_movie uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a uuid:=auth.uid();channel uuid;direct_count bigint;group_count bigint;copies bigint;
begin
 if a is null or p_movie is null or (auth.jwt()->>'is_anonymous') is distinct from 'false'
 or public.sb_is_owner() is distinct from true
 or not exists(select 1 from public.sb_profiles p where p.id=a and p.account_status='active') then return null;end if;
 select m.channel_id into channel from public.sb_movies m where m.id=p_movie and m.owner_id=a and m.status='draft'
 and m.source_type='mux' and '__sb_v11_owner_upload_v1'=any(m.tags)
 and not ('__sb_v11_private_removed_v1'=any(m.tags));
 if not found then return null;end if;
 -- An unexpected current document shape cannot be reported as zero.
 if exists(select 1 from public.sb_site_pages s where s.owner_id=a and s.page_type='v11_account_draft' and s.status='draft'
 and s.slug='v11-account-draft-'||a::text and
 (jsonb_typeof(s.settings_json) is distinct from 'object' or jsonb_typeof(s.settings_json->'pages') is distinct from 'array'
 or case when jsonb_typeof(s.settings_json->'pages')='array' then jsonb_array_length(s.settings_json->'pages')>12 or exists(
 select from jsonb_array_elements(s.settings_json->'pages') p where jsonb_typeof(p) is distinct from 'object'
 or case when p?'blocks' then jsonb_typeof(p->'blocks') is distinct from 'array' or case when jsonb_typeof(p->'blocks')='array' then jsonb_array_length(p->'blocks')>30 or exists(select from jsonb_array_elements(p->'blocks') b where jsonb_typeof(b) is distinct from 'object' or (b->>'type' in ('draft-video','draft-playlist','draft-channel','draft-collection') and coalesce(b->>'sourceId','') !~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$')) else false end else false end) else false end)) then return null;end if;
 with blocks as (
  select b from public.sb_site_pages s cross join lateral jsonb_path_query(s.settings_json,'$.pages[*].blocks[*]') b
  where s.owner_id=a and s.page_type='v11_account_draft' and s.status='draft' and s.slug='v11-account-draft-'||a::text
 )
 select count(*) filter(where b->>'type'='draft-video' and b->>'sourceId'=p_movie::text),
 count(*) filter(where (b->>'type'='draft-playlist' and exists(select from public.sb_v11_private_playlist_drafts p
 where p.owner_id=a and p.id::text=b->>'sourceId' and p_movie=any(p.ordered_ids))) or
 (b->>'type' in ('draft-channel','draft-collection') and exists(select from public.sb_v11_creator_groups g
 join public.sb_v11_creator_group_titles l on l.group_id=g.id and l.owner_id=g.owner_id
 where g.owner_id=a and g.id::text=b->>'sourceId' and g.kind=substring(b->>'type' from 7) and l.movie_id=p_movie)))
 into direct_count,group_count from blocks;
 -- Count distinct owned immutable candidates, including the exact frozen
 -- title identities inside groups, not a substring of a label or a title.
 if exists(select from public.sb_v11_release_candidates c where c.owner_id=a and c.group_manifest is not null
 and (jsonb_typeof(c.group_manifest) is distinct from 'object' or jsonb_typeof(c.group_manifest->'groups') is distinct from 'array'
 or case when jsonb_typeof(c.group_manifest->'groups')='array' then exists(select from jsonb_array_elements(c.group_manifest->'groups') g
 where jsonb_typeof(g) is distinct from 'object' or jsonb_typeof(g->'titles') is distinct from 'array' or case when jsonb_typeof(g->'titles')='array' then exists(select from jsonb_array_elements(g->'titles') t where jsonb_typeof(t) is distinct from 'object' or coalesce(t->>'titleId','') !~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$') else false end) else false end)) then return null;end if;
 select count(*) into copies from public.sb_v11_release_candidates c where c.owner_id=a and
 (coalesce(jsonb_path_exists(c.snapshot,'$.pages[*].blocks[*] ? (@.type == "draft-video" && @.sourceId == $movie)',jsonb_build_object('movie',p_movie::text)),false)
 or coalesce(jsonb_path_exists(c.group_manifest,'$.groups[*].titles[*] ? (@.titleId == $movie)',jsonb_build_object('movie',p_movie::text)),false));
 return jsonb_build_object('movieId',p_movie,
 'privatePlaylists',(select count(*) from public.sb_v11_private_playlist_drafts p where p.owner_id=a and p_movie=any(p.ordered_ids)),
 'privateChannels',(select count(distinct g.id) from public.sb_v11_creator_groups g join public.sb_v11_creator_group_titles l on l.group_id=g.id and l.owner_id=g.owner_id where g.owner_id=a and g.kind='channel' and l.movie_id=p_movie),
 'privateCollections',(select count(distinct g.id) from public.sb_v11_creator_groups g join public.sb_v11_creator_group_titles l on l.group_id=g.id and l.owner_id=g.owner_id where g.owner_id=a and g.kind='collection' and l.movie_id=p_movie),
 'customGenres',(select count(distinct g.id) from public.sb_v11_creator_genres g join public.sb_v11_genre_title_links l on l.genre_id=g.id and l.owner_id=g.owner_id where g.owner_id=a and l.movie_id=p_movie),
 'legacyPlaylists',(select count(distinct p.id) from public.sb_playlists p join public.sb_playlist_movies l on l.playlist_id=p.id where p.owner_id=a and l.movie_id=p_movie),
 'legacyCollections',(select count(distinct c.id) from public.sb_collections c join public.sb_collection_movies l on l.collection_id=c.id where c.created_by=a and l.movie_id=p_movie),
 'legacyChannels',(select count(*) from public.sb_channels c where c.owner_id=a and c.id=channel),
 'directWebsitePlacements',direct_count,'groupWebsitePlacements',group_count,'savedReleaseCopies',copies,
 'ownLikes',(select count(*) from public.sb_likes where user_id=a and movie_id=p_movie),
 'ownFavourites',(select count(*) from public.sb_favourites where user_id=a and movie_id=p_movie),
 'ownWatchlist',(select count(*) from public.sb_watchlist where user_id=a and movie_id=p_movie),
 'ownWatchProgress',(select count(*) from public.sb_watch_progress where user_id=a and movie_id=p_movie));
end $function$
;
