
create role anon; create role authenticated; create schema auth; create schema tcg_private;
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
grant usage on schema auth to anon,authenticated;
grant usage on schema tcg_private to authenticated;
create table public.sb_profile_social_settings(user_id uuid primary key,profile_visibility text not null default 'public',wall_visibility text not null default 'public',friends_visibility text not null default 'public',activity_visibility text not null default 'friends',profile_questions jsonb not null default '{}',profile_social_links jsonb not null default '{}',profile_interests text[] not null default '{}',profile_website text,profile_location text,created_at timestamptz not null default now(),updated_at timestamptz not null default now());
alter table public.sb_profile_social_settings enable row level security;
grant select,insert,update,delete on public.sb_profile_social_settings to anon,authenticated;
create policy sb_profile_social_settings_select on public.sb_profile_social_settings for select to anon,authenticated using (true);
create policy sb_profile_social_settings_insert_own on public.sb_profile_social_settings for insert to authenticated with check(user_id=auth.uid());
create policy sb_profile_social_settings_update_own on public.sb_profile_social_settings for update to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy sb_profile_social_settings_delete_own on public.sb_profile_social_settings for delete to authenticated using(user_id=auth.uid());
create table public.sb_profiles(id uuid primary key,username text,display_name text,avatar_url text,account_status text);
create table public.sb_user_friends(id uuid primary key,requester_id uuid,addressee_id uuid,status text);
create table public.tcg_player_profiles(user_id uuid primary key,player_xp bigint,arcade_matches bigint,arcade_wins bigint,arcade_losses bigint,arcade_win_streak int,arcade_best_win_streak int);
create table public.tcg_player_directory_preferences(user_id uuid primary key,discoverable boolean,show_arcade_stats boolean);
create table tcg_private.player_directory_projection(user_id uuid primary key,username text,display_name text,avatar_url text,player_xp bigint,arcade_matches bigint,arcade_wins bigint,arcade_losses bigint,arcade_win_streak int,arcade_best_win_streak int,updated_at timestamptz);
alter table tcg_private.player_directory_projection enable row level security;
alter table public.tcg_player_directory_preferences enable row level security;
grant select on tcg_private.player_directory_projection to authenticated;
grant select,insert,update on public.tcg_player_directory_preferences to authenticated;
create policy "tcg directory preferences insert own" on public.tcg_player_directory_preferences for INSERT to authenticated with check ((( SELECT auth.uid() AS uid) = user_id));
create policy "tcg directory preferences select own" on public.tcg_player_directory_preferences for SELECT to authenticated using ((( SELECT auth.uid() AS uid) = user_id));
create policy "tcg directory preferences update own" on public.tcg_player_directory_preferences for UPDATE to authenticated using ((( SELECT auth.uid() AS uid) = user_id)) with check ((( SELECT auth.uid() AS uid) = user_id));
create policy "tcg directory projection authenticated read" on tcg_private.player_directory_projection for SELECT to authenticated using (true);
CREATE OR REPLACE FUNCTION public.sb_profile_gallery_can_view(p_owner_id uuid, p_item_visibility text, p_viewer_id uuid DEFAULT auth.uid())
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  with profile_rule as (
    select coalesce(
      (
        select s.profile_visibility
        from public.sb_profile_social_settings s
        where s.user_id = p_owner_id
        limit 1
      ),
      'public'
    ) as visibility
  ), friendship as (
    select exists (
      select 1
      from public.sb_user_friends f
      where f.status = 'accepted'
        and (
          (f.requester_id = p_owner_id and f.addressee_id = p_viewer_id)
          or
          (f.addressee_id = p_owner_id and f.requester_id = p_viewer_id)
        )
    ) as accepted
  )
  select
    p_viewer_id is not null
    and (
      p_viewer_id = p_owner_id
      or (
        (select visibility from profile_rule) <> 'private'
        and (
          (select visibility from profile_rule) = 'public'
          or (select accepted from friendship)
        )
        and (
          p_item_visibility = 'public'
          or (p_item_visibility = 'friends' and (select accepted from friendship))
        )
      )
    );
$function$
;
CREATE OR REPLACE FUNCTION tcg_private.refresh_player_directory_projection(p_user_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if p_user_id is null then
    return;
  end if;

  delete from tcg_private.player_directory_projection
  where user_id = p_user_id;

  insert into tcg_private.player_directory_projection (
    user_id,
    username,
    display_name,
    avatar_url,
    player_xp,
    arcade_matches,
    arcade_wins,
    arcade_losses,
    arcade_win_streak,
    arcade_best_win_streak,
    updated_at
  )
  select
    tp.user_id,
    sp.username,
    sp.display_name,
    sp.avatar_url,
    case when dp.show_arcade_stats then tp.player_xp else null::bigint end,
    case when dp.show_arcade_stats then tp.arcade_matches else null::bigint end,
    case when dp.show_arcade_stats then tp.arcade_wins else null::bigint end,
    case when dp.show_arcade_stats then tp.arcade_losses else null::bigint end,
    case when dp.show_arcade_stats then tp.arcade_win_streak else null::integer end,
    case when dp.show_arcade_stats then tp.arcade_best_win_streak else null::integer end,
    now()
  from public.tcg_player_profiles tp
  join public.tcg_player_directory_preferences dp
    on dp.user_id = tp.user_id and dp.discoverable is true
  join public.sb_profiles sp
    on sp.id = tp.user_id and sp.account_status = 'active'
  join public.sb_profile_social_settings ss
    on ss.user_id = tp.user_id and ss.profile_visibility = 'public'
  where tp.user_id = p_user_id;
end;
$function$
;
CREATE OR REPLACE FUNCTION tcg_private.refresh_player_directory_user_id_trigger()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if tg_op = 'DELETE' then
    perform tcg_private.refresh_player_directory_projection(old.user_id);
    return old;
  end if;

  perform tcg_private.refresh_player_directory_projection(new.user_id);
  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION public.sb_touch_updated_at()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
begin
  new.updated_at = now();
  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION public.tcg_get_public_player(p_player_id uuid)
 RETURNS TABLE(player_id uuid, username text, display_name text, avatar_url text, player_xp bigint, arcade_matches bigint, arcade_wins bigint, arcade_losses bigint, arcade_win_streak integer, arcade_best_win_streak integer)
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
  select
    d.user_id,
    d.username,
    d.display_name,
    d.avatar_url,
    d.player_xp,
    d.arcade_matches,
    d.arcade_wins,
    d.arcade_losses,
    d.arcade_win_streak,
    d.arcade_best_win_streak
  from tcg_private.player_directory_projection d
  where (select auth.uid()) is not null
    and d.user_id = p_player_id
  limit 1;
$function$
;
CREATE OR REPLACE FUNCTION public.tcg_search_public_players(p_query text DEFAULT NULL::text, p_limit integer DEFAULT 25, p_offset integer DEFAULT 0)
 RETURNS TABLE(player_id uuid, username text, display_name text, avatar_url text, player_xp bigint, arcade_matches bigint, arcade_wins bigint, arcade_losses bigint, arcade_win_streak integer, arcade_best_win_streak integer)
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
  with args as (
    select
      nullif(left(btrim(coalesce(p_query, '')), 80), '') as q,
      least(greatest(coalesce(p_limit, 25), 1), 50) as lim,
      greatest(coalesce(p_offset, 0), 0) as off
  )
  select
    d.user_id,
    d.username,
    d.display_name,
    d.avatar_url,
    d.player_xp,
    d.arcade_matches,
    d.arcade_wins,
    d.arcade_losses,
    d.arcade_win_streak,
    d.arcade_best_win_streak
  from tcg_private.player_directory_projection d
  cross join args a
  where (select auth.uid()) is not null
    and (
      a.q is null
      or d.username ilike ('%' || a.q || '%')
      or d.display_name ilike ('%' || a.q || '%')
    )
  order by lower(coalesce(nullif(d.display_name, ''), nullif(d.username, ''), d.user_id::text)), d.user_id
  limit (select lim from args)
  offset (select off from args);
$function$
;
revoke all on function tcg_private.refresh_player_directory_projection(uuid),tcg_private.refresh_player_directory_user_id_trigger() from public,anon,authenticated;
revoke all on function public.tcg_search_public_players(text,integer,integer),public.tcg_get_public_player(uuid) from public,anon;
grant execute on function public.tcg_search_public_players(text,integer,integer),public.tcg_get_public_player(uuid) to authenticated;
create trigger sb_profile_social_settings_touch_trg before update on public.sb_profile_social_settings for each row execute function sb_touch_updated_at();
create trigger tcg_directory_refresh_from_social_settings after insert or delete or update on public.sb_profile_social_settings for each row execute function tcg_private.refresh_player_directory_user_id_trigger();

