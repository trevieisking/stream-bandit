-- Local candidate: create channel or collection with initial order atomically.
do $guard$ begin
 if md5(pg_get_functiondef('public.sb_v11_creator_group_editor(text,text,uuid,text,text)'::regprocedure))<>'f8f07b58b36a5d0c8aee5b84c37930b6' or md5(pg_get_functiondef('public.sb_v11_creator_group_title_editor(text,text,uuid,uuid[],uuid[])'::regprocedure))<>'239f91754a838227bcb8b123990e8ffb' then raise exception 'group editor changed';end if;
end $guard$;
create function public.sb_v11_creator_group_creation_choices()
returns jsonb language plpgsql security invoker set search_path='' as $fn$
declare a uuid:=auth.uid();
begin
 if a is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.sb_is_owner() is not true or not exists(select 1 from public.sb_profiles p where p.id=a and p.account_status='active') then raise exception 'Denied' using errcode='42501';end if;
 return jsonb_build_object('ok',true,'titles',coalesce((select jsonb_agg(jsonb_build_object('id',m.id,'title',m.title,'year',coalesce(m.year,''),'privateUpload',m.status='draft') order by m.title,m.id) from (select m.id,m.title,m.year,m.status from public.sb_movies m where m.owner_id=auth.uid() and m.id not in ('b9ba8709-0e35-41a4-85b8-9ac9bf7517fe'::uuid,'78bb561d-f07a-4aef-acf7-7a786c483e52'::uuid,'7e69d80f-3638-428c-a3af-300d93c3d830'::uuid,'aa8095a4-f7e0-44db-acf2-8a574bda121f'::uuid,'5012fffd-215c-4b2e-8f0b-415322a130cb'::uuid,'18e3e997-2b5a-44b9-8dba-73d8af60c22d'::uuid,'9b6b9247-30db-448c-94a6-8ffea47ba21b'::uuid,'547e7b4c-cc1e-418a-a54a-ffe496e8c342'::uuid,'96f0a890-6072-4b1e-89fc-bf04f062a425'::uuid,'73ae8ec7-063d-4d2e-9b75-cc572085310b'::uuid,'2cf89c8e-764e-4f59-90a3-47e0253da3ac'::uuid,'752b521d-1f3b-4952-a8d0-c4040704e525'::uuid,'6643a40f-139c-44cd-9bee-0b3796856ce3'::uuid,'f60673c0-731c-458f-8d05-e2398242b3c1'::uuid,'2ff7578c-68e9-4cf3-8b9d-29f8560053c2'::uuid,'2a51a07b-c48a-4994-82ad-f35b23722722'::uuid) and (m.status='published' or (m.status='draft' and m.source_type='mux' and '__sb_v11_owner_upload_v1'=any(m.tags) and not ('__sb_v11_private_removed_v1'=any(m.tags)))) order by m.title,m.id limit 201) m),'[]'::jsonb));
end $fn$;
create function public.sb_v11_creator_group_create_with_titles(p_kind text,p_id uuid,p_name text,p_description text,p_order uuid[])
returns jsonb language plpgsql security invoker set search_path='' as $fn$
declare a uuid:=auth.uid();created jsonb;current_result jsonb;result jsonb;choice_rows jsonb;j uuid;
begin
 if a is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.sb_is_owner() is not true or not exists(select 1 from public.sb_profiles p where p.id=a and p.account_status='active') then raise exception 'Denied' using errcode='42501';end if;
 if p_order is null or coalesce(array_ndims(p_order),1)<>1 or cardinality(p_order)>100 or array_position(p_order,null) is not null or cardinality(p_order)<>(select count(distinct x) from unnest(p_order) x) then raise exception 'Invalid title order' using errcode='22023';end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(a::text,23));
 choice_rows:=public.sb_v11_creator_group_creation_choices()->'titles';
 foreach j in array p_order loop
  if not exists(select 1 from jsonb_array_elements(choice_rows) t where t->>'id'=j::text) then raise exception 'Ineligible title' using errcode='42501';end if;
 end loop;
 created:=public.sb_v11_creator_group_editor('create',p_kind,p_id,p_name,p_description);
 if created->>'changed'='false' then
  current_result:=public.sb_v11_creator_group_title_editor('read',p_kind,p_id,null,null);
  if current_result->'ordered' is distinct from to_jsonb(p_order) then raise exception 'Group changed; reload' using errcode='23505';end if;
  return jsonb_build_object('ok',true,'id',p_id,'kind',p_kind,'ordered',to_jsonb(p_order),'changed',false);
 end if;
 if created->>'changed' is distinct from 'true' then raise exception 'Creation failed' using errcode='22023';end if;
 result:=public.sb_v11_creator_group_title_editor('replace',p_kind,p_id,array[]::uuid[],p_order);
 if result->'ordered' is distinct from to_jsonb(p_order) then raise exception 'Creation order failed';end if;
 return jsonb_build_object('ok',true,'id',p_id,'kind',p_kind,'ordered',to_jsonb(p_order),'changed',true);
end $fn$;
revoke execute on function public.sb_v11_creator_group_creation_choices(),public.sb_v11_creator_group_create_with_titles(text,uuid,text,text,uuid[]) from public,anon,service_role;
grant execute on function public.sb_v11_creator_group_creation_choices(),public.sb_v11_creator_group_create_with_titles(text,uuid,text,text,uuid[]) to authenticated;

