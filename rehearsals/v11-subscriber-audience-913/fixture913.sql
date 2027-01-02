create role anon;create role authenticated;create role service_role;
create schema auth;create schema private;
create function auth.jwt() returns jsonb language sql stable as $$select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb$$;
create function auth.uid() returns uuid language sql stable as $$select nullif(auth.jwt()->>'sub','')::uuid$$;
grant usage on schema auth to authenticated;
create table auth.users(id uuid primary key,email text not null,deleted_at timestamptz,is_anonymous boolean not null default false,email_confirmed_at timestamptz,banned_until timestamptz);
create table auth.sessions(id uuid primary key,user_id uuid not null,not_after timestamptz);
create table public.sb_profiles(id uuid primary key,account_status text not null,role text not null,admin_level text not null);
create table public.sb_movies(id uuid primary key,owner_id uuid not null references public.sb_profiles(id),status text,source_type text,tags text[],video_url text,mux_playback_url text,updated_at timestamptz,v11_visibility_intent text check(v11_visibility_intent in ('private','public')));
-- Equivalent fictional owner policy, deliberately no real email or user info.
create function private.sb_is_owner_internal() returns boolean language sql stable security definer set search_path='public','private' as $$ select lower(coalesce(auth.jwt()->>'email',''))='owner@example.invalid' and exists(select 1 from public.sb_profiles p where p.id=auth.uid() and (p.role='admin' or p.admin_level='owner')) $$;
create function public.sb_is_owner() returns boolean language sql stable set search_path='public','private' as $$select case when auth.uid() is null then false else private.sb_is_owner_internal() end$$;
grant usage on schema private to authenticated;
