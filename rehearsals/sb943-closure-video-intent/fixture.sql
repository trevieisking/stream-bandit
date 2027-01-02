\set ON_ERROR_STOP on
-- Disposable PostgreSQL 17 service only, never hosted.
create role anon nologin;
create role authenticated nologin;
create role service_role nologin;
create schema auth;
create schema private;
create schema sb_v11_video_privacy799;
create schema sb_v11_subscriber_audience913;
grant usage on schema auth,private to anon,authenticated,service_role;
grant usage on schema sb_v11_video_privacy799,sb_v11_subscriber_audience913 to authenticated;
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
create function auth.jwt() returns jsonb language sql stable as $$select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb$$;
create table public.sb_profiles(id uuid primary key,role text not null,admin_level text not null,account_status text not null);
create table public.sb_movies(id uuid primary key,owner_id uuid not null references public.sb_profiles(id) on delete cascade);
create table public.sb_v11_video_rights_declarations(movie_id uuid primary key references public.sb_movies(id) on delete cascade,owner_id uuid not null references public.sb_profiles(id) on delete cascade,state text not null check(state in ('declared','withdrawn')));
create table sb_v11_video_privacy799.intent(video_id uuid primary key references public.sb_movies(id) on delete cascade,owner_id uuid not null references public.sb_profiles(id) on delete cascade,video_revision timestamptz not null,revision bigint not null,comments_requested boolean,share_requested boolean,embed_requested boolean);
create table sb_v11_subscriber_audience913.intent(video_id uuid primary key references public.sb_movies(id) on delete cascade,owner_id uuid not null references public.sb_profiles(id) on delete cascade,video_revision timestamptz not null,revision bigint not null,subscriber_only_requested boolean);
alter table public.sb_v11_video_rights_declarations enable row level security;
alter table sb_v11_video_privacy799.intent enable row level security;
alter table sb_v11_subscriber_audience913.intent enable row level security;
revoke all on public.sb_v11_video_rights_declarations,sb_v11_video_privacy799.intent,sb_v11_subscriber_audience913.intent from public,anon,authenticated,service_role;
-- Exact ownership structure except fictional email, never the real owner's email.
CREATE OR REPLACE FUNCTION private.sb_is_owner_internal()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'private'
AS $function$
  select
    lower(coalesce(auth.jwt() ->> 'email', '')) = 'fixture.owner@example.invalid'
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
CREATE OR REPLACE FUNCTION public.sb_is_owner()
 RETURNS boolean
 LANGUAGE sql
 STABLE
 SET search_path TO 'public', 'private'
AS $function$
  select case when auth.uid() is null then false else private.sb_is_owner_internal() end;
$function$;
-- The historical closure function is not invoked or changed by the candidate.
-- Isolated sentinel stands in for its body; host digest verified separately.
create function public.sb_v11_own_closure_impact_v7() returns jsonb language sql as $$select '{"prior":"fictional"}'::jsonb$$;
revoke all on function public.sb_v11_own_closure_impact_v7() from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_own_closure_impact_v7() to authenticated;
-- A and B deliberately share the synthetic owner email/role in the fixture;
-- stored owner_id must still isolate their counts. C inactive, D ordinary.
insert into public.sb_profiles values
 ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','admin','owner','active'),
 ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','admin','owner','active'),
 ('cccccccc-cccc-4ccc-8ccc-cccccccccccc','admin','owner','inactive'),
 ('dddddddd-dddd-4ddd-8ddd-dddddddddddd','member','none','active');
insert into public.sb_movies values
 ('11111111-1111-4111-8111-111111111111','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'),
 ('22222222-2222-4222-8222-222222222222','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'),
 ('33333333-3333-4333-8333-333333333333','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'),
 ('44444444-4444-4444-8444-444444444444','cccccccc-cccc-4ccc-8ccc-cccccccccccc');
insert into public.sb_v11_video_rights_declarations values
 ('11111111-1111-4111-8111-111111111111','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','declared'),
 ('22222222-2222-4222-8222-222222222222','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','withdrawn'),
 ('33333333-3333-4333-8333-333333333333','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','declared');
insert into sb_v11_video_privacy799.intent values
 ('11111111-1111-4111-8111-111111111111','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','2026-12-01T00:00:00Z',1,true,false,false),
 ('33333333-3333-4333-8333-333333333333','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','2026-12-01T00:00:00Z',1,false,true,false);
insert into sb_v11_subscriber_audience913.intent values
 ('11111111-1111-4111-8111-111111111111','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','2026-12-01T00:00:00Z',1,false),
 ('22222222-2222-4222-8222-222222222222','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','2026-12-01T00:00:00Z',1,true),
 ('44444444-4444-4444-8444-444444444444','cccccccc-cccc-4ccc-8ccc-cccccccccccc','2026-12-01T00:00:00Z',1,true);
