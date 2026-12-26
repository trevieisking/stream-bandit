-- One bounded V11-only cover per owned exact group, separate from V7 image_url.
-- No public bucket, arbitrary URL, third-party provider, role change or publication.
begin;
create table public.sb_v11_group_covers (
 owner_id uuid not null references public.sb_profiles(id) on delete cascade,
 kind text not null check(kind in ('playlist','channel','collection','private-playlist','private-channel','private-collection')),
 group_id uuid not null,
 legacy_playlist_id uuid references public.sb_playlists(id) on delete cascade,
 legacy_channel_id uuid references public.sb_channels(id) on delete cascade,
 legacy_collection_id uuid references public.sb_collections(id) on delete cascade,
 private_playlist_id uuid references public.sb_v11_private_playlist_drafts(id) on delete cascade,
 private_group_id uuid references public.sb_v11_creator_groups(id) on delete cascade,
 revision bigint not null check(revision>0 and revision<9007199254740991),
 webp bytea check(webp is null or octet_length(webp) between 20 and 131072),
 primary key(owner_id,kind,group_id),
 check(num_nonnulls(legacy_playlist_id,legacy_channel_id,legacy_collection_id,private_playlist_id,private_group_id)=1),
 check(((kind='playlist' and legacy_playlist_id=group_id) or (kind='channel' and legacy_channel_id=group_id) or (kind='collection' and legacy_collection_id=group_id) or (kind='private-playlist' and private_playlist_id=group_id) or (kind in ('private-channel','private-collection') and private_group_id=group_id)) is true)
);
alter table public.sb_v11_group_covers enable row level security;
revoke all on public.sb_v11_group_covers from public,anon,authenticated,service_role;
create index sb_v11_group_covers_legacy_playlist on public.sb_v11_group_covers(legacy_playlist_id) where legacy_playlist_id is not null;
create index sb_v11_group_covers_legacy_channel on public.sb_v11_group_covers(legacy_channel_id) where legacy_channel_id is not null;
create index sb_v11_group_covers_legacy_collection on public.sb_v11_group_covers(legacy_collection_id) where legacy_collection_id is not null;
create index sb_v11_group_covers_private_playlist on public.sb_v11_group_covers(private_playlist_id) where private_playlist_id is not null;
create index sb_v11_group_covers_private_group on public.sb_v11_group_covers(private_group_id) where private_group_id is not null;

create function public.sb_v11_own_group_cover(p_action text,p_kind text,p_group uuid,p_revision bigint,p_webp text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid(); current_row public.sb_v11_group_covers%rowtype; existing_revision bigint:=0; image_bytes bytea; owned uuid; changed boolean:=false; total bigint;
begin
 if a is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.sb_is_owner() is not true or not exists(select 1 from public.sb_profiles p where p.id=a and p.account_status='active') then raise exception 'Denied' using errcode='42501'; end if;
 if p_action is null or p_action not in ('read','save','remove') or p_kind is null or p_kind not in ('playlist','channel','collection','private-playlist','private-channel','private-collection') or p_group is null then raise exception 'Invalid request' using errcode='22023';end if;
 if (p_action='read' and (p_revision is not null or p_webp is not null)) or (p_action<>'read' and (p_revision is null or p_revision<0 or p_revision>=9007199254740990)) or (p_action='remove' and p_webp is not null) or (p_action='save' and (p_webp is null or length(p_webp)>174764 or p_webp!~'^[A-Za-z0-9+/]+={0,2}$')) then raise exception 'Invalid request' using errcode='22023';end if;
 -- Serialize writes with owner group operations. Shared parent locks prevent
 -- a change of ownership or deletion between eligibility and cover save.
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(a::text,23));
 case p_kind
  when 'playlist' then select id into owned from public.sb_playlists where id=p_group and owner_id=a and is_public=false for share;
  when 'channel' then select id into owned from public.sb_channels where id=p_group and owner_id=a for share;
  when 'collection' then select id into owned from public.sb_collections where id=p_group and created_by=a for share;
  when 'private-playlist' then select id into owned from public.sb_v11_private_playlist_drafts where id=p_group and owner_id=a for share;
  else select id into owned from public.sb_v11_creator_groups where id=p_group and owner_id=a and kind=substring(p_kind from 9) for share;
 end case;
 if owned is null then raise exception 'Denied' using errcode='42501';end if;
 select * into current_row from public.sb_v11_group_covers where owner_id=a and kind=p_kind and group_id=p_group for update;
 if found then existing_revision:=current_row.revision;end if;
 if p_action='save' then
  begin image_bytes:=decode(p_webp,'base64');exception when others then raise exception 'Invalid image' using errcode='22023';end;
  if length(image_bytes)<20 or length(image_bytes)>131072 or replace(encode(image_bytes,'base64'),E'\n','')<>p_webp or substring(image_bytes from 1 for 4)<>decode('52494646','hex') or substring(image_bytes from 9 for 4)<>decode('57454250','hex') or substring(image_bytes from 13 for 4) not in (decode('56503820','hex'),decode('5650384c','hex'),decode('56503858','hex')) or (get_byte(image_bytes,4)::bigint+get_byte(image_bytes,5)::bigint*256+get_byte(image_bytes,6)::bigint*65536+get_byte(image_bytes,7)::bigint*16777216+8)<>length(image_bytes) then raise exception 'Invalid image' using errcode='22023';end if;
 end if;
 if p_action<>'read' then
  if p_revision<>existing_revision then raise exception 'Cover changed; reopen' using errcode='23505';end if;
  if image_bytes is distinct from current_row.webp then
   select coalesce(sum(octet_length(c.webp)),0) into total from public.sb_v11_group_covers c where c.owner_id=a and (c.kind,c.group_id)<>(p_kind,p_group);
   if total+coalesce(octet_length(image_bytes),0)>33554432 then raise exception 'Private cover storage limit' using errcode='22023';end if;
   if existing_revision=0 then
    insert into public.sb_v11_group_covers(owner_id,kind,group_id,legacy_playlist_id,legacy_channel_id,legacy_collection_id,private_playlist_id,private_group_id,revision,webp)
    values(a,p_kind,p_group,case when p_kind='playlist' then p_group end,case when p_kind='channel' then p_group end,case when p_kind='collection' then p_group end,case when p_kind='private-playlist' then p_group end,case when p_kind in ('private-channel','private-collection') then p_group end,1,image_bytes) returning * into current_row;
   else
    update public.sb_v11_group_covers set webp=image_bytes,revision=existing_revision+1 where owner_id=a and kind=p_kind and group_id=p_group and revision=existing_revision returning * into current_row;
    if not found then raise exception 'Cover changed; reopen' using errcode='23505';end if;
   end if;
   changed:=true;existing_revision:=current_row.revision;
  end if;
 end if;
 return jsonb_build_object('ok',true,'kind',p_kind,'id',p_group,'revision',existing_revision,'webp',case when current_row.webp is not null then replace(encode(current_row.webp,'base64'),E'\n','') end,'changed',changed);
end $$;
revoke all on function public.sb_v11_own_group_cover(text,text,uuid,bigint,text) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_own_group_cover(text,text,uuid,bigint,text) to authenticated;
commit;
