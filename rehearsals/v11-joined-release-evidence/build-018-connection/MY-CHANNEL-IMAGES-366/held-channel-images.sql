-- LOCAL CANDIDATE ONLY. Two isolated V11 private images. Never modifies V7 profile URL or group covers.
begin;
create schema sb_v11_channel_images_private;
revoke all on schema sb_v11_channel_images_private from public,anon,authenticated,service_role;
create table sb_v11_channel_images_private.images(
 owner_id uuid not null references public.sb_profiles(id) on delete cascade,
 kind text not null check(kind in ('avatar','banner')),
 revision bigint not null check(revision>0 and revision<9007199254740991),
 webp bytea check(webp is null or octet_length(webp) between 20 and 131072),
 primary key(owner_id,kind));
alter table sb_v11_channel_images_private.images enable row level security;
revoke all on sb_v11_channel_images_private.images from public,anon,authenticated,service_role;
-- Mirrors existing V11 strict normalized WebP validator at the database boundary:
-- one still raster only, exact RIFF length, no metadata/animation/unknown chunks.
create function sb_v11_channel_images_private.valid_webp(b bytea) returns boolean language plpgsql immutable set search_path='' as $$
declare pos integer:=12;sz bigint;off integer;ending bigint;typ bytea;img boolean:=false;ext boolean:=false;alpha boolean:=false;ext_alpha boolean:=false;w integer;h integer;ew integer;eh integer;bits bigint;
begin
 if b is null or octet_length(b)<20 or octet_length(b)>131072 or substring(b from 1 for 4)<>decode('52494646','hex') or substring(b from 9 for 4)<>decode('57454250','hex')
 or get_byte(b,4)::bigint+get_byte(b,5)::bigint*256+get_byte(b,6)::bigint*65536+get_byte(b,7)::bigint*16777216+8<>octet_length(b) then return false;end if;
 while pos+8<=octet_length(b) loop
  typ:=substring(b from pos+1 for 4);sz:=get_byte(b,pos+4)::bigint+get_byte(b,pos+5)::bigint*256+get_byte(b,pos+6)::bigint*65536+get_byte(b,pos+7)::bigint*16777216;
  off:=pos+8;ending:=off+sz;if ending+(sz%2)>octet_length(b) then return false;end if;
  if sz%2=1 and get_byte(b,ending::int)<>0 then return false;end if;
  if typ=decode('56503858','hex') then
   if pos<>12 or ext or sz<>10 or (get_byte(b,off)&239)<>0 or get_byte(b,off+1)<>0 or get_byte(b,off+2)<>0 or get_byte(b,off+3)<>0 then return false;end if;
   ext:=true;ext_alpha:=(get_byte(b,off)&16)<>0;ew:=1+get_byte(b,off+4)+get_byte(b,off+5)*256+get_byte(b,off+6)*65536;eh:=1+get_byte(b,off+7)+get_byte(b,off+8)*256+get_byte(b,off+9)*65536;
  elsif typ=decode('414c5048','hex') then
   if not ext or not ext_alpha or alpha or img or sz<2 then return false;end if;alpha:=true;
  elsif typ=decode('56503820','hex') then
   if img or sz<10 or (get_byte(b,off)&1)<>0 or get_byte(b,off+3)<>157 or get_byte(b,off+4)<>1 or get_byte(b,off+5)<>42 then return false;end if;
   img:=true;w:=(get_byte(b,off+6)+256*get_byte(b,off+7))&16383;h:=(get_byte(b,off+8)+256*get_byte(b,off+9))&16383;
  elsif typ=decode('5650384c','hex') then
   if img or alpha or sz<5 or get_byte(b,off)<>47 then return false;end if;
   bits:=get_byte(b,off+1)::bigint+get_byte(b,off+2)::bigint*256+get_byte(b,off+3)::bigint*65536+get_byte(b,off+4)::bigint*16777216;
   if (bits>>29)<>0 then return false;end if;img:=true;w:=1+(bits&16383);h:=1+((bits>>14)&16383);
  else return false;end if;
  pos:=(ending+sz%2)::int;
 end loop;
 return pos=octet_length(b) and img and w between 1 and 1280 and h between 1 and 1280 and w*h<=921600 and (not ext or (ew=w and eh=h));
exception when others then return false;
end $$;
revoke all on function sb_v11_channel_images_private.valid_webp(bytea) from public,anon,authenticated,service_role;
create function public.sb_v11_own_channel_image(p_action text,p_kind text,p_revision bigint,p_webp text,p_confirm boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid();p public.sb_profiles%rowtype;d sb_v11_channel_images_private.images%rowtype;bytes bytea;rev bigint:=0;changed boolean:=false;
begin
 if actor is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.sb_is_owner() is distinct from true then return null;end if;
 if p_kind is null or p_kind not in ('avatar','banner') or p_action is null or p_action not in ('read','save','remove') or
 (p_action='read' and (p_revision is not null or p_webp is not null or p_confirm is not null)) or
 (p_action<>'read' and (p_revision is null or p_revision<0 or p_revision>=9007199254740990)) or
 (p_action='save' and (p_webp is null or length(p_webp)>174764 or p_webp !~ '^[A-Za-z0-9+/]+={0,2}$' or p_confirm is not null)) or
 (p_action='remove' and (p_webp is not null or p_confirm is distinct from true)) then return null;end if;
 select * into p from public.sb_profiles where id=actor and account_status='active' for update;
 if not found or public.sb_is_owner() is distinct from true then return null;end if;
 select * into d from sb_v11_channel_images_private.images where owner_id=actor and kind=p_kind for update;
 rev:=coalesce(d.revision,0);
 if p_action='save' then
  begin bytes:=decode(p_webp,'base64');exception when others then return null;end;
  if replace(encode(bytes,'base64'),E'\n','')<>p_webp or not sb_v11_channel_images_private.valid_webp(bytes) then return null;end if;
 end if;
 if p_action<>'read' then
  if rev<>p_revision then return null;end if;
  if bytes is distinct from d.webp then
   insert into sb_v11_channel_images_private.images(owner_id,kind,revision,webp) values(actor,p_kind,rev+1,bytes)
   on conflict(owner_id,kind) do update set revision=excluded.revision,webp=excluded.webp returning * into d;
   rev:=d.revision;changed:=true;
  end if;
 end if;
 return jsonb_build_object('ok',true,'kind',p_kind,'revision',rev,'webp',case when d.webp is not null then replace(encode(d.webp,'base64'),E'\n','') end,'changed',changed);
end $$;
revoke all on function public.sb_v11_own_channel_image(text,text,bigint,text,boolean) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_own_channel_image(text,text,bigint,text,boolean) to authenticated;
commit;
