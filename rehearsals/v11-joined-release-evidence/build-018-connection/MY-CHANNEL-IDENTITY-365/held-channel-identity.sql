-- LOCAL CANDIDATE ONLY. Exact V11-private override for existing profile identity.
-- Does not update sb_profiles, V7, Chatternet, avatar/banner or actual accounts.
begin;
create schema sb_v11_channel_private;
revoke all on schema sb_v11_channel_private from public,anon,authenticated,service_role;
create table sb_v11_channel_private.identity(
 actor_id uuid primary key references public.sb_profiles(id) on delete cascade,
 name text check(length(name) between 1 and 200 and name=btrim(name)),
 about text check(length(about)<=3000 and about=btrim(about)),
 revision bigint not null check(revision>0),
 check((name is null)=(about is null))
);
alter table sb_v11_channel_private.identity enable row level security;
revoke all on sb_v11_channel_private.identity from public,anon,authenticated,service_role;
create function public.sb_v11_my_channel_identity_read() returns jsonb
language plpgsql volatile security definer set search_path='' as $$
declare actor uuid:=auth.uid();p public.sb_profiles%rowtype;d sb_v11_channel_private.identity%rowtype;
begin
 if actor is null or public.sb_is_owner() is distinct from true then return null;end if;
 select * into p from public.sb_profiles where id=actor and account_status='active' for share;
 if not found or public.sb_is_owner() is distinct from true then return null;end if;
 select * into d from sb_v11_channel_private.identity where actor_id=actor for share;
 return jsonb_build_object('name',coalesce(d.name,left(coalesce(nullif(btrim(p.channel_name),''),nullif(btrim(p.display_name),''),nullif(btrim(p.username),'')),200),'My Channel'),
 'about',coalesce(d.about,left(btrim(coalesce(p.channel_about,'')),3000)),'revision',coalesce(d.revision,0),'custom',d.name is not null);
end $$;
create function public.sb_v11_my_channel_identity_save(p_revision bigint,p_name text,p_about text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid();p public.sb_profiles%rowtype;d sb_v11_channel_private.identity%rowtype;
begin
 if actor is null or public.sb_is_owner() is distinct from true or p_revision is null or p_revision<0 or p_revision>=9007199254740991
 or p_name is null or length(p_name) not between 1 and 200 or p_name<>btrim(p_name)
 or p_about is null or length(p_about)>3000 or p_about<>btrim(p_about) then return null;end if;
 select * into p from public.sb_profiles where id=actor and account_status='active' for update;
 if not found or public.sb_is_owner() is distinct from true then return null;end if;
 select * into d from sb_v11_channel_private.identity where actor_id=actor for update;
 if coalesce(d.revision,0)<>p_revision then return null;end if;
 insert into sb_v11_channel_private.identity(actor_id,name,about,revision) values(actor,p_name,p_about,p_revision+1)
 on conflict(actor_id) do update set name=excluded.name,about=excluded.about,revision=excluded.revision;
 return jsonb_build_object('name',p_name,'about',p_about,'revision',p_revision+1,'custom',true);
end $$;
-- Reset retains the revision so stale saves never become valid again.
create function public.sb_v11_my_channel_identity_reset(p_revision bigint,p_confirm boolean) returns jsonb
language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid();p public.sb_profiles%rowtype;d sb_v11_channel_private.identity%rowtype;
begin
 if actor is null or public.sb_is_owner() is distinct from true or p_confirm is distinct from true or p_revision is null or p_revision<1 or p_revision>=9007199254740991 then return null;end if;
 select * into p from public.sb_profiles where id=actor and account_status='active' for update;
 if not found or public.sb_is_owner() is distinct from true then return null;end if;
 select * into d from sb_v11_channel_private.identity where actor_id=actor for update;
 if not found or d.revision<>p_revision or d.name is null then return null;end if;
 update sb_v11_channel_private.identity set name=null,about=null,revision=p_revision+1 where actor_id=actor;
 return public.sb_v11_my_channel_identity_read();
end $$;
revoke all on function public.sb_v11_my_channel_identity_read(),public.sb_v11_my_channel_identity_save(bigint,text,text),public.sb_v11_my_channel_identity_reset(bigint,boolean) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_my_channel_identity_read(),public.sb_v11_my_channel_identity_save(bigint,text,text),public.sb_v11_my_channel_identity_reset(bigint,boolean) to authenticated;
commit;
