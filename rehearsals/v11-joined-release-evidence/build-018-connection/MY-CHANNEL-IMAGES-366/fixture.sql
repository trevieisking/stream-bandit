create role anon nologin;create role authenticated nologin;create role service_role nologin;
create schema auth;create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('fixture.actor',true),'')::uuid $$;
create function auth.jwt() returns jsonb language sql stable as $$ select jsonb_build_object('is_anonymous',coalesce(nullif(current_setting('fixture.anonymous',true),''),'false')::boolean) $$;
grant usage on schema auth to authenticated,anon;
create table public.sb_profiles(id uuid primary key, account_status text not null, channel_name text, channel_about text, display_name text, username text, avatar_url text,banner_url text);
create table public.fixture_owner(id uuid primary key);
create function public.sb_is_owner() returns boolean language sql stable security definer set search_path='' as $$ select exists(select from public.fixture_owner where id=auth.uid()) $$;
insert into public.sb_profiles values
('00000000-0000-4000-8000-000000000001','active','Original channel','Original about','Display','one','a','b'),
('00000000-0000-4000-8000-000000000002','active','Second','Second about','Other','two','c','d'),
('00000000-0000-4000-8000-000000000003','active','Non-owner','Non-owner','Other','three','e','f');
insert into public.fixture_owner values('00000000-0000-4000-8000-000000000001'),('00000000-0000-4000-8000-000000000002');
