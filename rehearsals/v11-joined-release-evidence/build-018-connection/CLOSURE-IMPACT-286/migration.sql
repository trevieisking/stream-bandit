-- Owner-only account closure impact inventory; counts only, no account change,
-- request, deletion, subscription change, or shared Chatternet action.
begin;
create function public.sb_v11_own_closure_impact()
returns jsonb language plpgsql stable security definer set search_path='' as $$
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
end $$;
revoke all on function public.sb_v11_own_closure_impact() from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_own_closure_impact() to authenticated;
commit;
