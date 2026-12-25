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
