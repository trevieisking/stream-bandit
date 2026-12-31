-- Only an existing private creator label; shared genres and title links are untouched.
create function public.sb_v11_creator_genre_rename(p_id uuid,p_expected_name text,p_name text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid(); old_name text;
begin
 if a is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.sb_is_owner() is not true or not exists(select 1 from public.sb_profiles p where p.id=a and p.account_status='active') then raise exception 'Denied' using errcode='42501'; end if;
 if p_id is null or p_expected_name is null or p_name is null or p_expected_name<>btrim(p_expected_name) or p_name<>btrim(p_name) or char_length(p_expected_name) not between 1 and 80 or char_length(p_name) not between 1 and 80 or p_expected_name~'[[:cntrl:]]' or p_name~'[[:cntrl:]]' then raise exception 'Invalid request' using errcode='22023'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(a::text,17));
 select g.name into old_name from public.sb_v11_creator_genres g where g.id=p_id and g.owner_id=a for update;
 if not found then raise exception 'Denied' using errcode='42501'; end if;
 if old_name=p_name then return jsonb_build_object('ok',true,'id',p_id,'name',p_name,'changed',false); end if;
 if old_name<>p_expected_name then raise exception 'Conflict' using errcode='23505'; end if;
 update public.sb_v11_creator_genres set name=p_name where id=p_id and owner_id=a;
 return jsonb_build_object('ok',true,'id',p_id,'name',p_name,'changed',true);
end;
$$;
revoke all on function public.sb_v11_creator_genre_rename(uuid,text,text) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_creator_genre_rename(uuid,text,text) to authenticated;
