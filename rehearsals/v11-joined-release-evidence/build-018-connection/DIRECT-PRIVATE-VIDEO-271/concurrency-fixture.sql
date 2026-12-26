\set ON_ERROR_STOP on
create role anon;create role authenticated;create role service_role;create schema auth;create schema sb_v11_group_guard;
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('test.actor',true),'')::uuid$$;
create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('is_anonymous',false)$$;
create table public.sb_profiles(id uuid primary key,account_status text,role text,admin_level text);
create function public.sb_is_owner() returns boolean language sql stable as $$select auth.uid()='11111111-1111-4111-8111-111111111111'::uuid$$;
create table public.sb_movies(id uuid primary key,owner_id uuid,status text,title text,source_type text,tags text[],v11_visibility_intent text,video_url text,mux_playback_url text,duration_seconds numeric);
create table public.sb_site_pages(id uuid primary key,owner_id uuid,page_type text,status text,slug text,settings_json jsonb,v11_revision bigint);
create table public.sb_v11_release_candidates(id uuid primary key,snapshot jsonb not null);
insert into sb_profiles values('11111111-1111-4111-8111-111111111111','active','admin','owner');
insert into sb_movies values('22222222-2222-4222-8222-222222222222','11111111-1111-4111-8111-111111111111','draft','Fictional direct video','mux',array['__sb_v11_owner_upload_v1'],'private','https://stream.mux.com/fictional-direct.m3u8','https://stream.mux.com/fictional-direct.m3u8',5);
insert into sb_site_pages values('33333333-3333-4333-8333-333333333333','11111111-1111-4111-8111-111111111111','v11_account_draft','draft','v11-account-draft-11111111-1111-4111-8111-111111111111','{"forms":[],"pages":[]}',1);
\ir placement.sql
