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
