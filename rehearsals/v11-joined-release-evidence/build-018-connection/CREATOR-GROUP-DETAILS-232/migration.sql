-- Scope metadata writes through one explicit actor-checked function, retaining the
-- intentional absence of direct UPDATE grants on the private group table.
begin;
create function public.sb_v11_creator_group_details(p_kind text,p_id uuid,p_expected_name text,p_expected_description text,p_name text,p_description text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid(); existing record; result record;
begin
 if a is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.sb_is_owner() is not true or not exists(select 1 from public.sb_profiles p where p.id=a and p.account_status='active') then raise exception 'Denied' using errcode='42501'; end if;
 if p_kind is null or p_kind not in ('channel','collection') or p_id is null or p_expected_name is null or p_expected_description is null or char_length(p_expected_name)>80 or char_length(p_expected_description)>800
 or p_name is null or p_name<>btrim(p_name) or char_length(p_name) not between 1 and 80 or p_name~'[[:cntrl:]]'
 or p_description is null or char_length(p_description)>800 or p_description~'[[:cntrl:]]' then raise exception 'Invalid group details' using errcode='22023'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(a::text,23));
 select name,description into existing from public.sb_v11_creator_groups where id=p_id and owner_id=a and kind=p_kind for update;
 if not found then raise exception 'Denied' using errcode='42501'; end if;
 if existing.name=p_name and existing.description=p_description then return jsonb_build_object('ok',true,'id',p_id,'kind',p_kind,'name',existing.name,'description',existing.description,'changed',false); end if;
 if existing.name is distinct from p_expected_name or existing.description is distinct from p_expected_description then raise exception 'Group changed; reopen' using errcode='23505'; end if;
 update public.sb_v11_creator_groups set name=p_name,description=p_description where id=p_id and owner_id=a and kind=p_kind returning name,description into result;
 if not found or result.name is distinct from p_name or result.description is distinct from p_description then raise exception 'Details not saved' using errcode='40001'; end if;
 return jsonb_build_object('ok',true,'id',p_id,'kind',p_kind,'name',result.name,'description',result.description,'changed',true);
end $$;
revoke all on function public.sb_v11_creator_group_details(text,uuid,text,text,text,text) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_creator_group_details(text,uuid,text,text,text,text) to authenticated;
commit;
