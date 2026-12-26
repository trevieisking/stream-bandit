-- Private copied playlist metadata; leave original playlist, titles, access and prior saved copies unchanged.
begin;
 do $guard$ begin
if (select pg_catalog.md5(pg_catalog.btrim(p.prosrc,E'\n\r\t ')) from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid=p.pronamespace where n.nspname='sb_v11_group_guard' and p.proname='mixed_playlist_snapshot') is distinct from '5347439fcaa1b71d743d0742dc92d94a' then raise exception 'Existing playlist contract changed: mixed_playlist_snapshot';end if;
if (select pg_catalog.md5(pg_catalog.btrim(p.prosrc,E'\n\r\t ')) from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname='sb_v11_private_playlist_draft_choices') is distinct from '6e86999e9023409bef525e87cb9ed4c4' then raise exception 'Existing playlist contract changed: sb_v11_private_playlist_draft_choices';end if;
if (select pg_catalog.md5(pg_catalog.btrim(p.prosrc,E'\n\r\t ')) from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname='sb_v11_private_upload_playlist_append') is distinct from '6a8ca2df8fffe207b0706038084b800a' then raise exception 'Existing playlist contract changed: sb_v11_private_upload_playlist_append';end if;
 end $guard$;
alter table public.sb_v11_private_playlist_drafts add column copy_name text, add column copy_description text not null default '';
alter table public.sb_v11_private_playlist_drafts add constraint sb_v11_copy_metadata_bounds check(
 (copy_name is null or (legacy_playlist_id is not null and char_length(copy_name) between 1 and 200 and copy_name=btrim(copy_name) and copy_name!~'[[:cntrl:]]'))
 and char_length(copy_description)<=800 and copy_description=btrim(copy_description) and copy_description!~'[[:cntrl:]]'
 and (legacy_playlist_id is not null or copy_description=''));
CREATE OR REPLACE FUNCTION sb_v11_group_guard.mixed_playlist_snapshot(p_owner uuid, p_draft uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE
 SET search_path TO ''
AS $function$
declare d record; parent record; label text; base uuid[]; entries jsonb; total integer; eligible integer;
 retired constant uuid[]:=array['b9ba8709-0e35-41a4-85b8-9ac9bf7517fe','78bb561d-f07a-4aef-acf7-7a786c483e52','7e69d80f-3638-428c-a3af-300d93c3d830','aa8095a4-f7e0-44db-acf2-8a574bda121f','5012fffd-215c-4b2e-8f0b-415322a130cb','18e3e997-2b5a-44b9-8dba-73d8af60c22d','9b6b9247-30db-448c-94a6-8ffea47ba21b','547e7b4c-cc1e-418a-a54a-ffe496e8c342','96f0a890-6072-4b1e-89fc-bf04f062a425','73ae8ec7-063d-4d2e-9b75-cc572085310b','2cf89c8e-764e-4f59-90a3-47e0253da3ac','752b521d-1f3b-4952-a8d0-c4040704e525','6643a40f-139c-44cd-9bee-0b3796856ce3','f60673c0-731c-458f-8d05-e2398242b3c1','2ff7578c-68e9-4cf3-8b9d-29f8560053c2','2a51a07b-c48a-4994-82ad-f35b23722722']::uuid[];
begin
 if p_owner is null or p_draft is null or not exists(select 1 from public.sb_profiles p where p.id=p_owner and p.account_status='active' and (p.role='admin' or p.admin_level='owner')) then return null; end if;
 select x.* into d from public.sb_v11_private_playlist_drafts x where x.id=p_draft and x.owner_id=p_owner;
 if not found then return null; end if;
 if d.legacy_playlist_id is null then
  if d.standalone_name is null or cardinality(d.base_ids)<>0 then return null;end if;
  label:=d.standalone_name;
 else
 select p.id,p.owner_id,p.name into parent from public.sb_playlists p where p.id=d.legacy_playlist_id and p.owner_id=p_owner and p.is_public=false;
 if not found or parent.name is null or char_length(parent.name) not between 1 and 200 or parent.name~'[[:cntrl:]]' or char_length(btrim(parent.name))=0 then return null; end if;
 select coalesce(array_agg(l.movie_id order by l.sort_order,l.movie_id),array[]::uuid[]) into base from (select l.movie_id,l.sort_order from public.sb_playlist_movies l where l.playlist_id=parent.id order by l.sort_order,l.movie_id limit 51) l;
 if base<>d.base_ids or cardinality(base)>50 then return null; end if;
 select count(*) into eligible from public.sb_movies m where m.id=any(base) and m.owner_id=p_owner and m.status='published' and not(m.id=any(retired));
 if eligible<>cardinality(base) then return null; end if;
 label:=coalesce(d.copy_name,parent.name);
 end if;
 if coalesce(array_ndims(d.ordered_ids),1)<>1 or cardinality(d.ordered_ids)>50 or array_position(d.ordered_ids,null) is not null or cardinality(d.ordered_ids)<>(select count(distinct x) from unnest(d.ordered_ids) x) then return null; end if;
 select count(*),count(m.id),coalesce(jsonb_agg(jsonb_build_object('titleId',m.id,'title',m.title,'privateUpload',m.status='draft','audienceIntent',case when m.status='draft' then coalesce(m.v11_visibility_intent,'private') else m.v11_visibility_intent end) order by x.ord) filter(where m.id is not null),'[]'::jsonb) into total,eligible,entries
 from unnest(d.ordered_ids) with ordinality x(movie_id,ord) left join public.sb_movies m on m.id=x.movie_id and m.owner_id=p_owner and not(m.id=any(retired))
 and char_length(m.title) between 1 and 240 and char_length(btrim(m.title))>0 and m.title!~'[[:cntrl:]]'
 and (m.status='published' or (m.status='draft' and m.source_type='mux' and '__sb_v11_owner_upload_v1'=any(m.tags) and not ('__sb_v11_private_removed_v1'=any(m.tags)) and m.video_url=m.mux_playback_url and m.video_url~'^https://stream[.]mux[.]com/[A-Za-z0-9_-]{5,128}[.]m3u8$'));
 if total<>eligible or total<>cardinality(d.ordered_ids) then return null; end if;
 return jsonb_build_object('name',label,'titles',entries);
end $function$;
CREATE OR REPLACE FUNCTION public.sb_v11_private_playlist_draft_choices()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a uuid:=auth.uid(); parents jsonb; existing jsonb; titles jsonb; more_parents boolean; more_titles boolean;
 retired constant uuid[]:=array['b9ba8709-0e35-41a4-85b8-9ac9bf7517fe','78bb561d-f07a-4aef-acf7-7a786c483e52','7e69d80f-3638-428c-a3af-300d93c3d830','aa8095a4-f7e0-44db-acf2-8a574bda121f','5012fffd-215c-4b2e-8f0b-415322a130cb','18e3e997-2b5a-44b9-8dba-73d8af60c22d','9b6b9247-30db-448c-94a6-8ffea47ba21b','547e7b4c-cc1e-418a-a54a-ffe496e8c342','96f0a890-6072-4b1e-89fc-bf04f062a425','73ae8ec7-063d-4d2e-9b75-cc572085310b','2cf89c8e-764e-4f59-90a3-47e0253da3ac','752b521d-1f3b-4952-a8d0-c4040704e525','6643a40f-139c-44cd-9bee-0b3796856ce3','f60673c0-731c-458f-8d05-e2398242b3c1','2ff7578c-68e9-4cf3-8b9d-29f8560053c2','2a51a07b-c48a-4994-82ad-f35b23722722']::uuid[];
begin
 if a is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.sb_is_owner() is not true or not exists(select 1 from public.sb_profiles p where p.id=a and p.account_status='active') then raise exception 'Denied' using errcode='42501'; end if;
 with x as (select p.id,p.name,row_number() over(order by p.name,p.id) n from public.sb_playlists p where p.owner_id=a and p.is_public=false and char_length(p.name) between 1 and 200 and p.name !~ '[[:cntrl:]]' order by p.name,p.id limit 51)
 select coalesce(jsonb_agg(jsonb_build_object('id',id,'name',name) order by n) filter(where n<=50),'[]'::jsonb),count(*)>50 into parents,more_parents from x;
 select coalesce(jsonb_agg(jsonb_build_object('id',d.id,'legacyId',d.legacy_playlist_id,'revision',d.revision,'parentAvailable',d.legacy_playlist_id is null or p.id is not null,'name',coalesce(d.standalone_name,d.copy_name,p.name,'Unavailable original playlist'),'placementCount',(select count(*) from public.sb_v11_private_playlist_placements r where r.draft_id=d.id and r.owner_id=a)) order by d.created_at,d.id),'[]'::jsonb)
 into existing from public.sb_v11_private_playlist_drafts d left join public.sb_playlists p on p.id=d.legacy_playlist_id and p.owner_id=a and p.is_public=false and char_length(p.name) between 1 and 200 and p.name !~ '[[:cntrl:]]'
 where d.owner_id=a;
 if jsonb_array_length(existing)>50 then raise exception 'Draft limit' using errcode='22023';end if;
 with x as (select m.id,m.title,m.status,row_number() over(order by m.title,m.id) n from public.sb_movies m where m.owner_id=a and not(m.id=any(retired)) and char_length(m.title) between 1 and 240 and m.title!~'[[:cntrl:]]'
 and (m.status='published' or (m.status='draft' and m.source_type='mux' and '__sb_v11_owner_upload_v1'=any(m.tags) and not ('__sb_v11_private_removed_v1'=any(m.tags)) and m.video_url=m.mux_playback_url and m.video_url~'^https://stream[.]mux[.]com/[A-Za-z0-9_-]{5,128}[.]m3u8$')) order by m.title,m.id limit 201)
 select coalesce(jsonb_agg(jsonb_build_object('id',id,'title',title,'privateUpload',status='draft') order by n) filter(where n<=200),'[]'::jsonb),count(*)>200 into titles,more_titles from x;
 return jsonb_build_object('ok',true,'parents',parents,'drafts',existing,'titles',titles,'moreParents',more_parents,'moreTitles',more_titles);
end $function$;
CREATE OR REPLACE FUNCTION public.sb_v11_private_upload_playlist_append(p_action text, p_movie uuid, p_draft uuid, p_expected_revision bigint, p_expected_name text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a uuid:=auth.uid(); d record; s jsonb; rows jsonb:='[]'::jsonb; label text; n integer;
 retired constant uuid[]:=array['b9ba8709-0e35-41a4-85b8-9ac9bf7517fe','78bb561d-f07a-4aef-acf7-7a786c483e52','7e69d80f-3638-428c-a3af-300d93c3d830','aa8095a4-f7e0-44db-acf2-8a574bda121f','5012fffd-215c-4b2e-8f0b-415322a130cb','18e3e997-2b5a-44b9-8dba-73d8af60c22d','9b6b9247-30db-448c-94a6-8ffea47ba21b','547e7b4c-cc1e-418a-a54a-ffe496e8c342','96f0a890-6072-4b1e-89fc-bf04f062a425','73ae8ec7-063d-4d2e-9b75-cc572085310b','2cf89c8e-764e-4f59-90a3-47e0253da3ac','752b521d-1f3b-4952-a8d0-c4040704e525','6643a40f-139c-44cd-9bee-0b3796856ce3','f60673c0-731c-458f-8d05-e2398242b3c1','2ff7578c-68e9-4cf3-8b9d-29f8560053c2','2a51a07b-c48a-4994-82ad-f35b23722722']::uuid[];
begin
 if a is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.sb_is_owner() is not true or not exists(select 1 from public.sb_profiles p where p.id=a and p.account_status='active') then raise exception 'Denied' using errcode='42501'; end if;
 if p_movie is null or p_action is null or p_action not in ('read','append') then raise exception 'Invalid request' using errcode='22023';end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(a::text,23));
 perform 1 from public.sb_movies m where m.id=p_movie and not(m.id=any(retired)) and m.owner_id=a and m.status='draft' and m.source_type='mux' and '__sb_v11_owner_upload_v1'=any(m.tags) and not ('__sb_v11_private_removed_v1'=any(m.tags)) and m.video_url=m.mux_playback_url and m.video_url~'^https://stream[.]mux[.]com/[A-Za-z0-9_-]{5,128}[.]m3u8$' for share;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 if p_action='read' then
  if p_draft is not null or p_expected_revision is not null or p_expected_name is not null then raise exception 'Invalid request' using errcode='22023';end if;
 else
  if p_draft is null or p_expected_revision is null or p_expected_revision<1 or p_expected_revision>=9007199254740990 or p_expected_name is null or char_length(p_expected_name) not between 1 and 200 then raise exception 'Invalid request' using errcode='22023';end if;
  select x.* into d from public.sb_v11_private_playlist_drafts x where x.owner_id=a and x.id=p_draft;
  if not found then raise exception 'Denied' using errcode='42501';end if;
  if d.legacy_playlist_id is null then
   label:=d.standalone_name;
  else
   -- Preserve parent row lock order shared by legacy/mixed editors.
   select p.name into label from public.sb_playlists p where p.id=d.legacy_playlist_id and p.owner_id=a and p.is_public=false for update;
   if not found then raise exception 'Denied' using errcode='42501';end if;
   label:=coalesce(d.copy_name,label);
  end if;
  if label is distinct from p_expected_name then raise exception 'Name changed' using errcode='23505';end if;
  select x.* into d from public.sb_v11_private_playlist_drafts x where x.owner_id=a and x.id=p_draft for update;
  if not found then raise exception 'Denied' using errcode='42501';end if;
  s:=sb_v11_group_guard.mixed_playlist_snapshot(a,d.id);
  if s is null then raise exception 'Unavailable' using errcode='42501';end if;
  if d.revision<>p_expected_revision and not (d.revision=p_expected_revision+1 and d.ordered_ids[cardinality(d.ordered_ids)]=p_movie) then raise exception 'Draft changed' using errcode='23505';end if;
  if not (p_movie=any(d.ordered_ids)) then
   if cardinality(d.ordered_ids)>=50 then raise exception 'Playlist full' using errcode='22023';end if;
   -- The original owner-scoped save rechecks exact base, revision and all eligible titles, and excludes retired IDs.
   if d.legacy_playlist_id is null then
    perform public.sb_v11_standalone_playlist_draft('save',d.id,null,p_expected_revision,array_append(d.ordered_ids,p_movie));
   else
    perform public.sb_v11_private_playlist_draft('save',d.legacy_playlist_id,d.id,p_expected_revision,d.base_ids,array_append(d.ordered_ids,p_movie));
   end if;
  end if;
 end if;
 for d in select id,revision,ordered_ids from public.sb_v11_private_playlist_drafts where owner_id=a order by created_at,id limit 51 loop
  s:=sb_v11_group_guard.mixed_playlist_snapshot(a,d.id);
  if s is not null then
   n:=jsonb_array_length(s->'titles');
   rows:=rows||jsonb_build_array(jsonb_build_object('id',d.id,'name',s->>'name','revision',d.revision,'count',n,'linked',p_movie=any(d.ordered_ids),'canAdd',n<50));
  end if;
 end loop;
 if jsonb_array_length(rows)>50 then raise exception 'Draft limit' using errcode='22023';end if;
 if p_action='append' and not exists(select 1 from jsonb_array_elements(rows) r where r->>'id'=p_draft::text and (r->>'linked')::boolean) then raise exception 'Could not verify appended title' using errcode='42501';end if;
 return jsonb_build_object('ok',true,'movieId',p_movie,'groups',rows);
end $function$;
create function public.sb_v11_copied_playlist_details(p_action text,p_draft uuid,p_legacy uuid,p_revision bigint,p_expected_name text,p_order uuid[],p_expected_description text,p_name text,p_description text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid();d record;parent record;s jsonb;label text;changed boolean:=false;
begin
 if a is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.sb_is_owner() is not true or not exists(select 1 from public.sb_profiles p where p.id=a and p.account_status='active') then raise exception 'Denied' using errcode='42501';end if;
 if p_action is null or p_action not in ('read','save') or p_draft is null or p_legacy is null or p_revision is null or p_revision not between 1 and 9007199254740989
 or p_expected_name is null or char_length(p_expected_name) not between 1 and 200 or p_expected_name~'[[:cntrl:]]' or char_length(btrim(p_expected_name))=0
 or p_order is null or coalesce(array_ndims(p_order),1)<>1 or cardinality(p_order)>50 or array_position(p_order,null) is not null or cardinality(p_order)<>(select count(distinct x) from unnest(p_order) x)
 or (p_action='read' and (p_expected_description is not null or p_name is not null or p_description is not null))
 or (p_action='save' and (p_expected_description is null or p_description is null or char_length(p_expected_description)>800 or char_length(p_description)>800 or p_expected_description<>btrim(p_expected_description) or p_description<>btrim(p_description) or p_expected_description~'[[:cntrl:]]' or p_description~'[[:cntrl:]]' or p_name is null or char_length(p_name) not between 1 and 200 or p_name<>btrim(p_name) or p_name~'[[:cntrl:]]'))
 then raise exception 'Invalid copied playlist details' using errcode='22023';end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(a::text,23));
 -- Match existing parent-first lock order. Exact copy association cannot be changed.
 select p.id,p.name into parent from public.sb_playlists p where p.id=p_legacy and p.owner_id=a and p.is_public=false for update;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 select x.* into d from public.sb_v11_private_playlist_drafts x where x.id=p_draft and x.owner_id=a and x.legacy_playlist_id=p_legacy for update;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 s:=sb_v11_group_guard.mixed_playlist_snapshot(a,p_draft);
 if s is null then raise exception 'Ineligible copied playlist' using errcode='42501';end if;
 label:=s->>'name';
 if d.revision<>p_revision or label is distinct from p_expected_name or d.ordered_ids<>p_order then raise exception 'Draft changed' using errcode='23505';end if;
 if p_action='save' then
  if d.copy_description is distinct from p_expected_description then raise exception 'Draft changed' using errcode='23505';end if;
  if p_name is distinct from label or p_description is distinct from d.copy_description then
   update public.sb_v11_private_playlist_drafts set copy_name=case when p_name is distinct from label then p_name else copy_name end,copy_description=p_description,revision=revision+1 where id=p_draft and owner_id=a and legacy_playlist_id=p_legacy and revision=p_revision returning * into d;
   if not found then raise exception 'Draft changed' using errcode='23505';end if;
   s:=sb_v11_group_guard.mixed_playlist_snapshot(a,p_draft);
   if s is null or s->>'name' is distinct from p_name then raise exception 'Draft changed' using errcode='23505';end if;
   label:=s->>'name';changed:=true;
  end if;
 end if;
 return jsonb_build_object('ok',true,'draftId',d.id,'legacyId',d.legacy_playlist_id,'parentName',parent.name,'revision',d.revision,'name',label,'description',d.copy_description,'ordered',to_jsonb(d.ordered_ids),'changed',changed);
end $$;
revoke all on function public.sb_v11_copied_playlist_details(text,uuid,uuid,bigint,text,uuid[],text,text,text) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_copied_playlist_details(text,uuid,uuid,bigint,text,uuid[],text,text,text) to authenticated;
commit;
