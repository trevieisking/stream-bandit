-- Minimal isolated schemas only; actual old function definitions separately captured.
create table public.sb_v11_group_placements(owner_id uuid,group_id uuid,kind text,scope text,reference_id uuid);
create table public.sb_v11_private_playlist_placements(owner_id uuid,draft_id uuid,scope text,reference_id uuid);
create table public.sb_v11_creator_memberships(owner_id uuid,site_id uuid);
create table public.sb_v11_creator_prices(owner_id uuid,site_id uuid);
create table public.sb_v11_creator_subscription_drafts(owner_id uuid,site_id uuid);
create table public.sb_v11_creator_member_plan_drafts(owner_id uuid,site_id uuid);
create table public.sb_v11_creator_reviewer_proposals(owner_id uuid,site_id uuid);
create table public.sb_v11_review_site_bindings(owner_id uuid,site_id uuid);
create table public.sb_v11_site_contact_receipts(owner_id uuid,site_id uuid);
create table public.sb_form_submissions(v11_recipient_id uuid,v11_site_id uuid,v11_request_id uuid);
create table public.sb_v11_own_site_review_receipts(owner_id uuid,site_id uuid);
