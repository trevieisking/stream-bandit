-- Independent private playlist metadata-only slice. No Studio or release table/trigger/function changes.

begin;

-- LOCAL HELD CANDIDATE. Do not install until typed V11-only placement, reader and queue gates are integrated.
-- A creator explicitly opens a new private draft copy of an owned nonpublic legacy playlist.
-- No private IDs are inserted into legacy sb_playlist_movies or returned through the legacy reader.
create table public.sb_v11_private_playlist_drafts (
 id uuid primary key,
 owner_id uuid not null references public.sb_profiles(id) on delete cascade,
 legacy_playlist_id uuid, -- null means standalone private playlist, not a dummy legacy record
 standalone_name text,
 base_ids uuid[] not null check(cardinality(base_ids)<=50),
 ordered_ids uuid[] not null check(cardinality(ordered_ids)<=50),
 revision bigint not null check(revision>0 and revision<9007199254740991),
 created_at timestamptz not null default now(),
 unique(owner_id,legacy_playlist_id),
 check((legacy_playlist_id is not null and standalone_name is null) or (legacy_playlist_id is null and standalone_name is not null and char_length(standalone_name) between 1 and 200 and standalone_name=btrim(standalone_name) and standalone_name !~ '[[:cntrl:]]' and cardinality(base_ids)=0))
);
create unique index sb_v11_standalone_playlist_name on public.sb_v11_private_playlist_drafts(owner_id,lower(standalone_name)) where legacy_playlist_id is null;
alter table public.sb_v11_private_playlist_drafts enable row level security;
revoke all on public.sb_v11_private_playlist_drafts from public,anon,authenticated,service_role;
create function public.sb_v11_private_playlist_draft(p_action text,p_legacy uuid,p_draft uuid,p_expected_revision bigint,p_expected_base uuid[],p_order uuid[])
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid(); parent record; saved record; current_base uuid[]; selected uuid[]; checked integer; n bigint; exists_draft boolean; available jsonb; unavailable boolean;
begin
 if a is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.sb_is_owner() is not true or not exists(select 1 from public.sb_profiles p where p.id=a and p.account_status='active') then raise exception 'Denied' using errcode='42501'; end if;
 if p_legacy is null or p_action is null or p_action not in ('read','start','save') then raise exception 'Invalid request' using errcode='22023'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(a::text,23));
 -- Share parent row lock with existing V11 append/reorder. Read/write reject public or foreign parent.
 select p.id,p.owner_id,p.name,p.is_public into parent from public.sb_playlists p where p.id=p_legacy and p.owner_id=a and p.is_public=false for update;
 if not found then raise exception 'Denied' using errcode='42501'; end if;
 select coalesce(array_agg(x.movie_id order by x.sort_order,x.movie_id),array[]::uuid[]) into current_base from
  (select l.movie_id,l.sort_order from public.sb_playlist_movies l where l.playlist_id=p_legacy order by l.sort_order,l.movie_id limit 51) x;
 if cardinality(current_base)>50 then raise exception 'Legacy list exceeds draft limit' using errcode='22023'; end if;
 select count(*) into checked from public.sb_movies m where m.id=any(current_base) and m.owner_id=a and m.status='published' and m.id not in ('b9ba8709-0e35-41a4-85b8-9ac9bf7517fe'::uuid,'78bb561d-f07a-4aef-acf7-7a786c483e52'::uuid,'7e69d80f-3638-428c-a3af-300d93c3d830'::uuid,'aa8095a4-f7e0-44db-acf2-8a574bda121f'::uuid,'5012fffd-215c-4b2e-8f0b-415322a130cb'::uuid,'18e3e997-2b5a-44b9-8dba-73d8af60c22d'::uuid,'9b6b9247-30db-448c-94a6-8ffea47ba21b'::uuid,'547e7b4c-cc1e-418a-a54a-ffe496e8c342'::uuid,'96f0a890-6072-4b1e-89fc-bf04f062a425'::uuid,'73ae8ec7-063d-4d2e-9b75-cc572085310b'::uuid,'2cf89c8e-764e-4f59-90a3-47e0253da3ac'::uuid,'752b521d-1f3b-4952-a8d0-c4040704e525'::uuid,'6643a40f-139c-44cd-9bee-0b3796856ce3'::uuid,'f60673c0-731c-458f-8d05-e2398242b3c1'::uuid,'2ff7578c-68e9-4cf3-8b9d-29f8560053c2'::uuid,'2a51a07b-c48a-4994-82ad-f35b23722722'::uuid);
 if checked<>cardinality(current_base) then raise exception 'Legacy list includes unavailable titles' using errcode='42501'; end if;
 select d.* into saved from public.sb_v11_private_playlist_drafts d where d.legacy_playlist_id=p_legacy and d.owner_id=a for update;
 exists_draft:=found;
 if p_action='read' then
  if p_draft is not null or p_expected_revision is not null or p_expected_base is not null or p_order is not null then raise exception 'Invalid request' using errcode='22023'; end if;
  if not exists_draft then return jsonb_build_object('ok',true,'legacyId',p_legacy,'draftId',null,'revision',0,'base',to_jsonb(current_base),'ordered',to_jsonb(current_base),'state','not-started'); end if;
  -- Even to its owner do not silently rebase the copy after a legacy edit.
  if current_base<>saved.base_ids then return jsonb_build_object('ok',true,'legacyId',p_legacy,'draftId',saved.id,'revision',saved.revision,'base','[]'::jsonb,'ordered','[]'::jsonb,'state','legacy-changed'); end if;
  selected:=saved.ordered_ids;
 elsif p_action='start' then
  if p_draft is null or p_expected_revision is distinct from 0 or p_expected_base is null or p_order is not null or p_expected_base<>current_base then raise exception 'Legacy list changed' using errcode='23505'; end if;
  if exists_draft then
   if saved.id<>p_draft or saved.base_ids<>current_base then raise exception 'Draft already exists' using errcode='23505'; end if;
   selected:=saved.ordered_ids;
  else selected:=current_base; end if;
 elsif p_action='save' then
  if not exists_draft or p_draft is distinct from saved.id or p_expected_base is distinct from current_base or saved.base_ids<>current_base then raise exception 'Legacy list or draft changed' using errcode='23505'; end if;
  if p_order is null or p_expected_revision is null or p_expected_revision<1 or p_expected_revision>=9007199254740990 then raise exception 'Invalid order' using errcode='22023'; end if;
  if saved.revision<>p_expected_revision and not (saved.revision=p_expected_revision+1 and saved.ordered_ids=p_order) then raise exception 'Draft changed' using errcode='23505'; end if;
  selected:=p_order;
 end if;
 if selected is null or coalesce(array_ndims(selected),1)<>1 or cardinality(selected)>50 or array_position(selected,null) is not null or cardinality(selected)<>(select count(distinct x) from unnest(selected) x) then raise exception 'Invalid order' using errcode='22023'; end if;
 -- Only owned eligible titles, never expose source URLs; legacy-retirement exclusion matches the existing V11 private editor.
 select count(*) into checked from public.sb_movies m where m.id=any(selected) and m.owner_id=a and m.id not in ('b9ba8709-0e35-41a4-85b8-9ac9bf7517fe'::uuid,'78bb561d-f07a-4aef-acf7-7a786c483e52'::uuid,'7e69d80f-3638-428c-a3af-300d93c3d830'::uuid,'aa8095a4-f7e0-44db-acf2-8a574bda121f'::uuid,'5012fffd-215c-4b2e-8f0b-415322a130cb'::uuid,'18e3e997-2b5a-44b9-8dba-73d8af60c22d'::uuid,'9b6b9247-30db-448c-94a6-8ffea47ba21b'::uuid,'547e7b4c-cc1e-418a-a54a-ffe496e8c342'::uuid,'96f0a890-6072-4b1e-89fc-bf04f062a425'::uuid,'73ae8ec7-063d-4d2e-9b75-cc572085310b'::uuid,'2cf89c8e-764e-4f59-90a3-47e0253da3ac'::uuid,'752b521d-1f3b-4952-a8d0-c4040704e525'::uuid,'6643a40f-139c-44cd-9bee-0b3796856ce3'::uuid,'f60673c0-731c-458f-8d05-e2398242b3c1'::uuid,'2ff7578c-68e9-4cf3-8b9d-29f8560053c2'::uuid,'2a51a07b-c48a-4994-82ad-f35b23722722'::uuid)
 and (m.status='published' or (m.status='draft' and m.source_type='mux' and '__sb_v11_owner_upload_v1'=any(m.tags) and not ('__sb_v11_private_removed_v1'=any(m.tags)) and m.video_url=m.mux_playback_url and m.video_url~'^https://stream[.]mux[.]com/[A-Za-z0-9_-]{5,128}[.]m3u8$'));
 if checked<>cardinality(selected) then
  if p_action='read' then return jsonb_build_object('ok',true,'legacyId',p_legacy,'draftId',saved.id,'revision',saved.revision,'base',to_jsonb(current_base),'ordered','[]'::jsonb,'state','title-unavailable'); end if;
  raise exception 'Ineligible title' using errcode='42501';
 end if;
 if p_action='start' and not exists_draft then
  if (select count(*) from public.sb_v11_private_playlist_drafts where owner_id=a)>=50 then raise exception 'Private draft limit' using errcode='22023';end if;
  insert into public.sb_v11_private_playlist_drafts(id,owner_id,legacy_playlist_id,base_ids,ordered_ids,revision) values(p_draft,a,p_legacy,current_base,selected,1);
  n:=1;
 elsif p_action='save' and selected<>saved.ordered_ids then
  update public.sb_v11_private_playlist_drafts set ordered_ids=selected,revision=revision+1 where id=saved.id and owner_id=a returning revision into n;
 else n:=saved.revision;
 end if;
 return jsonb_build_object('ok',true,'legacyId',p_legacy,'draftId',case when p_action='read' then saved.id else p_draft end,'revision',n,'base',to_jsonb(current_base),'ordered',to_jsonb(selected),'state','private-draft');
end $$;
revoke all on function public.sb_v11_private_playlist_draft(text,uuid,uuid,bigint,uuid[],uuid[]) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_private_playlist_draft(text,uuid,uuid,bigint,uuid[],uuid[]) to authenticated;


-- LOCAL ONLY. Add exact isolated draft -> mixed playlist resolution and separate dependency registry.
alter table public.sb_v11_private_playlist_drafts add constraint sb_v11_private_playlist_drafts_id_owner_unique unique(id,owner_id);
create table public.sb_v11_private_playlist_placements(
 scope text not null check(scope in ('draft','release')),
 reference_id uuid not null, owner_id uuid not null, draft_id uuid not null,
 primary key(scope,reference_id,draft_id),
 foreign key(draft_id,owner_id) references public.sb_v11_private_playlist_drafts(id,owner_id) on delete restrict
);
alter table public.sb_v11_private_playlist_placements enable row level security;
revoke all on public.sb_v11_private_playlist_placements from public,anon,authenticated,service_role;
create function sb_v11_group_guard.mixed_playlist_snapshot(p_owner uuid,p_draft uuid)
returns jsonb language plpgsql stable security invoker set search_path='' as $$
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
 label:=parent.name;
 end if;
 if coalesce(array_ndims(d.ordered_ids),1)<>1 or cardinality(d.ordered_ids)>50 or array_position(d.ordered_ids,null) is not null or cardinality(d.ordered_ids)<>(select count(distinct x) from unnest(d.ordered_ids) x) then return null; end if;
 select count(*),count(m.id),coalesce(jsonb_agg(jsonb_build_object('titleId',m.id,'title',m.title,'privateUpload',m.status='draft','audienceIntent',case when m.status='draft' then coalesce(m.v11_visibility_intent,'private') else m.v11_visibility_intent end) order by x.ord) filter(where m.id is not null),'[]'::jsonb) into total,eligible,entries
 from unnest(d.ordered_ids) with ordinality x(movie_id,ord) left join public.sb_movies m on m.id=x.movie_id and m.owner_id=p_owner and not(m.id=any(retired))
 and char_length(m.title) between 1 and 240 and char_length(btrim(m.title))>0 and m.title!~'[[:cntrl:]]'
 and (m.status='published' or (m.status='draft' and m.source_type='mux' and '__sb_v11_owner_upload_v1'=any(m.tags) and not ('__sb_v11_private_removed_v1'=any(m.tags)) and m.video_url=m.mux_playback_url and m.video_url~'^https://stream[.]mux[.]com/[A-Za-z0-9_-]{5,128}[.]m3u8$'));
 if total<>eligible or total<>cardinality(d.ordered_ids) then return null; end if;
 return jsonb_build_object('name',label,'titles',entries);
end $$;
revoke all on function sb_v11_group_guard.mixed_playlist_snapshot(uuid,uuid) from public,anon,authenticated,service_role;


-- LOCAL candidate. New named private playlist from uploads without any legacy playlist.
create function public.sb_v11_standalone_playlist_draft(p_action text,p_draft uuid,p_name text,p_revision bigint,p_order uuid[])
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid(); d record; n bigint; eligible integer;
begin
 if a is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.sb_is_owner() is not true or not exists(select 1 from public.sb_profiles p where p.id=a and p.account_status='active') then raise exception 'Denied' using errcode='42501';end if;
 if p_draft is null or p_action is null or p_action not in ('create','read','save') then raise exception 'Invalid request' using errcode='22023';end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(a::text,23));
 select x.* into d from public.sb_v11_private_playlist_drafts x where x.id=p_draft and x.owner_id=a and x.legacy_playlist_id is null for update;
 if p_action='create' then
  if p_name is null or char_length(p_name) not between 1 and 200 or p_name<>btrim(p_name) or p_name~'[[:cntrl:]]' or p_revision is not null or p_order is not null then raise exception 'Invalid name' using errcode='22023';end if;
  if found then
   if d.standalone_name<>p_name then raise exception 'Request changed' using errcode='23505';end if;
  else
   if (select count(*) from public.sb_v11_private_playlist_drafts where owner_id=a)>=50 then raise exception 'Private draft limit' using errcode='22023';end if;
   insert into public.sb_v11_private_playlist_drafts(id,owner_id,legacy_playlist_id,standalone_name,base_ids,ordered_ids,revision)
    values(p_draft,a,null,p_name,array[]::uuid[],array[]::uuid[],1) returning * into d;
  end if;
 elsif p_action='read' then
  if p_name is not null or p_revision is not null or p_order is not null then raise exception 'Invalid request' using errcode='22023'; end if;
  if not found then raise exception 'Denied' using errcode='42501';end if;
 else
  if not found then raise exception 'Denied' using errcode='42501';end if;
  if p_name is not null or p_revision is null or p_revision<1 or p_revision>=9007199254740990 or p_order is null or coalesce(array_ndims(p_order),1)<>1 or cardinality(p_order)>50 or array_position(p_order,null) is not null or cardinality(p_order)<>(select count(distinct x) from unnest(p_order) x) then raise exception 'Invalid order' using errcode='22023';end if;
  if d.revision<>p_revision and not(d.revision=p_revision+1 and d.ordered_ids=p_order) then raise exception 'Draft changed' using errcode='23505';end if;
  -- Same metadata eligibility check as exact placement. Validate requested titles before committing the new order.
  if p_order<>d.ordered_ids then
   update public.sb_v11_private_playlist_drafts set ordered_ids=p_order,revision=revision+1 where id=p_draft and owner_id=a returning * into d;
  end if;
  if sb_v11_group_guard.mixed_playlist_snapshot(a,p_draft) is null then raise exception 'Ineligible title' using errcode='42501';end if;
 end if;
 if sb_v11_group_guard.mixed_playlist_snapshot(a,p_draft) is null then
  return jsonb_build_object('ok',true,'legacyId',null,'draftId',d.id,'revision',d.revision,'base','[]'::jsonb,'ordered','[]'::jsonb,'state','title-unavailable');
 end if;
 return jsonb_build_object('ok',true,'legacyId',null,'draftId',d.id,'revision',d.revision,'base','[]'::jsonb,'ordered',to_jsonb(d.ordered_ids),'state','private-draft');
end $$;
revoke all on function public.sb_v11_standalone_playlist_draft(text,uuid,text,bigint,uuid[]) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_standalone_playlist_draft(text,uuid,text,bigint,uuid[]) to authenticated;


-- Local candidate only. No legacy playlist edits, no playback authority.
create function public.sb_v11_private_playlist_draft_choices()
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare a uuid:=auth.uid(); parents jsonb; existing jsonb; titles jsonb; more_parents boolean; more_titles boolean;
 retired constant uuid[]:=array['b9ba8709-0e35-41a4-85b8-9ac9bf7517fe','78bb561d-f07a-4aef-acf7-7a786c483e52','7e69d80f-3638-428c-a3af-300d93c3d830','aa8095a4-f7e0-44db-acf2-8a574bda121f','5012fffd-215c-4b2e-8f0b-415322a130cb','18e3e997-2b5a-44b9-8dba-73d8af60c22d','9b6b9247-30db-448c-94a6-8ffea47ba21b','547e7b4c-cc1e-418a-a54a-ffe496e8c342','96f0a890-6072-4b1e-89fc-bf04f062a425','73ae8ec7-063d-4d2e-9b75-cc572085310b','2cf89c8e-764e-4f59-90a3-47e0253da3ac','752b521d-1f3b-4952-a8d0-c4040704e525','6643a40f-139c-44cd-9bee-0b3796856ce3','f60673c0-731c-458f-8d05-e2398242b3c1','2ff7578c-68e9-4cf3-8b9d-29f8560053c2','2a51a07b-c48a-4994-82ad-f35b23722722']::uuid[];
begin
 if a is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.sb_is_owner() is not true or not exists(select 1 from public.sb_profiles p where p.id=a and p.account_status='active') then raise exception 'Denied' using errcode='42501'; end if;
 with x as (select p.id,p.name,row_number() over(order by p.name,p.id) n from public.sb_playlists p where p.owner_id=a and p.is_public=false and char_length(p.name) between 1 and 200 and p.name !~ '[[:cntrl:]]' order by p.name,p.id limit 51)
 select coalesce(jsonb_agg(jsonb_build_object('id',id,'name',name) order by n) filter(where n<=50),'[]'::jsonb),count(*)>50 into parents,more_parents from x;
 select coalesce(jsonb_agg(jsonb_build_object('id',d.id,'legacyId',d.legacy_playlist_id,'revision',d.revision,'parentAvailable',d.legacy_playlist_id is null or p.id is not null,'name',coalesce(d.standalone_name,p.name,'Unavailable original playlist'),'placementCount',(select count(*) from public.sb_v11_private_playlist_placements r where r.draft_id=d.id and r.owner_id=a)) order by d.created_at,d.id),'[]'::jsonb)
 into existing from public.sb_v11_private_playlist_drafts d left join public.sb_playlists p on p.id=d.legacy_playlist_id and p.owner_id=a and p.is_public=false and char_length(p.name) between 1 and 200 and p.name !~ '[[:cntrl:]]'
 where d.owner_id=a;
 if jsonb_array_length(existing)>50 then raise exception 'Draft limit' using errcode='22023';end if;
 with x as (select m.id,m.title,m.status,row_number() over(order by m.title,m.id) n from public.sb_movies m where m.owner_id=a and not(m.id=any(retired)) and char_length(m.title) between 1 and 240 and m.title!~'[[:cntrl:]]'
 and (m.status='published' or (m.status='draft' and m.source_type='mux' and '__sb_v11_owner_upload_v1'=any(m.tags) and not ('__sb_v11_private_removed_v1'=any(m.tags)) and m.video_url=m.mux_playback_url and m.video_url~'^https://stream[.]mux[.]com/[A-Za-z0-9_-]{5,128}[.]m3u8$')) order by m.title,m.id limit 201)
 select coalesce(jsonb_agg(jsonb_build_object('id',id,'title',title,'privateUpload',status='draft') order by n) filter(where n<=200),'[]'::jsonb),count(*)>200 into titles,more_titles from x;
 return jsonb_build_object('ok',true,'parents',parents,'drafts',existing,'titles',titles,'moreParents',more_parents,'moreTitles',more_titles);
end $$;
revoke all on function public.sb_v11_private_playlist_draft_choices() from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_private_playlist_draft_choices() to authenticated;

-- A separate deliberate discard of only the newly proposed V11 private copy; never touch a legacy list/link.
create function public.sb_v11_private_playlist_draft_discard(p_id uuid,p_revision bigint,p_confirm boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid(); r record;
begin
 if a is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.sb_is_owner() is not true or not exists(select 1 from public.sb_profiles p where p.id=a and p.account_status='active') then raise exception 'Denied' using errcode='42501'; end if;
 if p_id is null or p_revision is null or p_revision<1 or p_confirm is not true then raise exception 'Invalid request' using errcode='22023';end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(a::text,23));
 select d.id,d.revision into r from public.sb_v11_private_playlist_drafts d where d.id=p_id and d.owner_id=a for update;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 if r.revision<>p_revision then raise exception 'Draft changed' using errcode='23505';end if;
 if exists(select 1 from public.sb_v11_private_playlist_placements x where x.draft_id=p_id and x.owner_id=a) then raise exception 'Detach saved draft and candidates first' using errcode='23503';end if;
 delete from public.sb_v11_private_playlist_drafts where id=p_id and owner_id=a;
 return jsonb_build_object('ok',true,'id',p_id,'discarded',true);
end $$;
revoke all on function public.sb_v11_private_playlist_draft_discard(uuid,bigint,boolean) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_private_playlist_draft_discard(uuid,bigint,boolean) to authenticated;


-- Local mixed playlist candidate only. No legacy link writes and no automatic creation.
create function public.sb_v11_private_upload_playlist_append(p_action text,p_movie uuid,p_draft uuid,p_expected_revision bigint,p_expected_name text)
returns jsonb language plpgsql security definer set search_path='' as $$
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
end $$;
revoke all on function public.sb_v11_private_upload_playlist_append(text,uuid,uuid,bigint,text) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_private_upload_playlist_append(text,uuid,uuid,bigint,text) to authenticated;


commit;
