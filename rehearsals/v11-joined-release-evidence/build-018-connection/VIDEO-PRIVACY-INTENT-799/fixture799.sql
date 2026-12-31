-- Simplified fictional auth records; same shape and owner predicate except the real login identity is deliberately not used.
create role anon nologin;create role authenticated nologin;create role service_role nologin;
create schema auth;create schema private;
create function auth.jwt() returns jsonb language sql stable as $$select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb$$;
create function auth.uid() returns uuid language sql stable as $$select nullif(auth.jwt()->>'sub','')::uuid$$;
grant usage on schema auth to anon,authenticated,service_role;
grant execute on function auth.jwt(),auth.uid() to anon,authenticated,service_role;
create table auth.users(id uuid primary key,email text,deleted_at timestamptz,is_anonymous boolean not null,email_confirmed_at timestamptz,banned_until timestamptz);
create table auth.sessions(id uuid primary key,user_id uuid not null references auth.users(id),not_after timestamptz);
create table public.sb_profiles(id uuid primary key references auth.users(id),account_status text,role text,admin_level text);
create table public.sb_movies(id uuid primary key,owner_id uuid,title text,year text,status text,source_type text,tags text[]);
grant select on public.sb_profiles,public.sb_movies to authenticated;
CREATE OR REPLACE FUNCTION private.sb_is_owner_internal()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'private'
AS $function$
  select
    lower(coalesce(auth.jwt() ->> 'email', '')) = 'fictional-owner@example.invalid'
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
grant usage on schema private to authenticated;
grant execute on function private.sb_is_owner_internal() to authenticated;
CREATE OR REPLACE FUNCTION public.sb_is_owner()
 RETURNS boolean
 LANGUAGE sql
 STABLE
 SET search_path TO 'public', 'private'
AS $function$
  select case when auth.uid() is null then false else private.sb_is_owner_internal() end;
$function$;
alter table public.sb_movies add column updated_at timestamptz not null default clock_timestamp(),add column video_url text,add column mux_playback_url text,add column v11_visibility_intent text check(v11_visibility_intent in ('private','public'));
alter table public.sb_movies enable row level security;
