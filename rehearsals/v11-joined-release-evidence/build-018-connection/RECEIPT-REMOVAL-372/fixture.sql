create role anon nologin;create role authenticated nologin;create role service_role nologin;
create schema sb_v11_group_guard;
create table public.sb_profiles(id uuid primary key,account_status text,role text,admin_level text);
create table public.sb_movies(id uuid primary key,owner_id uuid,title text,status text,source_type text,tags text[],video_url text,mux_playback_url text,duration_seconds integer);
create table public.sb_channels(id uuid primary key,owner_id uuid,name text);
create table public.sb_site_pages(id uuid primary key,owner_id uuid,page_type text,status text,title text,settings_json jsonb);
create table public.sb_v11_review_destination_drafts(owner_id uuid,channel_id uuid,revision bigint,accept_private_intent boolean);
create table public.sb_v11_review_site_bindings(owner_id uuid,channel_id uuid,site_id uuid,revision bigint,bind_intent boolean);
create function sb_v11_group_guard.release_source_version(text,text,text,integer) returns text language sql as $$select repeat('a',64)$$;
-- Owner's own private site-review receipt only. No member/reviewer grants or publication.
-- Names and source metadata are frozen; source reference IDs are not FKs to live objects
-- so later content/site removal cannot retarget or erase a historical receipt.
create table public.sb_v11_own_site_review_receipts(
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references public.sb_profiles(id) on delete cascade,
 site_id uuid not null, channel_id uuid not null, video_id uuid not null,
 site_title text not null check(char_length(site_title) between 1 and 200),
 channel_title text not null check(char_length(channel_title) between 1 and 200),
 video_title text not null check(char_length(video_title) between 1 and 240),
 source_version text not null check(source_version~'^[0-9a-f]{64}$'),
 channel_revision bigint not null check(channel_revision>=1),
 site_revision bigint not null check(site_revision>=1),
 request_id uuid not null,
 status text not null default 'Pending' check(status in ('Pending','Withdrawn')),
 revision bigint not null default 1 check(revision between 1 and 9007199254740990),
 last_request uuid,
 created_at timestamptz not null default now(),
 unique(owner_id,request_id)
);
create unique index sb_v11_own_site_review_pending_key on public.sb_v11_own_site_review_receipts(owner_id,site_id,channel_id,video_id) where status='Pending';
alter table public.sb_v11_own_site_review_receipts enable row level security;
revoke all on public.sb_v11_own_site_review_receipts from public,anon,authenticated,service_role;
alter table public.sb_v11_own_site_review_receipts drop constraint sb_v11_own_site_review_receipts_status_check;
alter table public.sb_v11_own_site_review_receipts add constraint fixture_status check(status in ('Pending','Withdrawn','Approved','Declined'));
alter table public.sb_v11_own_site_review_receipts add column review_note text not null default '',add column decided_at timestamptz,add column archived boolean not null default false,add column archive_request uuid,add column archived_at timestamptz;
alter table public.sb_v11_own_site_review_receipts add constraint fixture_archive check((archived=false and archived_at is null) or (archived=true and status in ('Approved','Declined','Withdrawn') and archived_at is not null and archive_request is not null));
