-- Update only the selected private playlist's creator-facing name and description.
begin;
create function public.sb_v11_private_playlist_details(p_id uuid,p_expected_name text,p_expected_description text,p_name text,p_description text)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare a uuid:=auth.uid(); existing record; result record;
begin
 if a is null or public.sb_is_owner() is not true or not exists(select 1 from public.sb_profiles where id=a and account_status='active') then raise exception 'Denied' using errcode='42501'; end if;
 if p_id is null or p_expected_name is null or p_expected_description is null or length(p_expected_name)>240 or length(p_expected_description)>3000
 or p_name is null or p_name<>btrim(p_name) or length(p_name)<1 or length(p_name)>120 or p_name~'[[:cntrl:]]' 
 or p_description is null or length(p_description)>1000 or p_description~'[[:cntrl:]]' then raise exception 'Invalid playlist details' using errcode='22023'; end if;
 select name,coalesce(description,'') description into existing from public.sb_playlists where id=p_id and owner_id=a and is_public=false for update;
 if not found then raise exception 'Denied' using errcode='42501'; end if;
 if existing.name=p_name and existing.description=p_description then return jsonb_build_object('ok',true,'id',p_id,'name',existing.name,'description',existing.description,'updated',false); end if;
 if existing.name is distinct from p_expected_name or existing.description is distinct from p_expected_description then raise exception 'Playlist changed; reopen' using errcode='23505'; end if;
 update public.sb_playlists set name=p_name,description=p_description where id=p_id and owner_id=a and is_public=false returning name,coalesce(description,'') description into result;
 if not found or result.name is distinct from p_name or result.description is distinct from p_description then raise exception 'Details not saved' using errcode='40001'; end if;
 return jsonb_build_object('ok',true,'id',p_id,'name',result.name,'description',result.description,'updated',true);
end $$;
revoke all on function public.sb_v11_private_playlist_details(uuid,text,text,text,text) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_private_playlist_details(uuid,text,text,text,text) to authenticated;
commit;
