-- Read a single private candidate's stored source metadata comparison and declaration work counts.
-- Exact identity and fingerprint used only inside database. No raw source or title IDs returned.
create function public.sb_v11_release_source_checks(p_owner uuid,p_site uuid,p_id uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare manifest jsonb; rev bigint; declarations jsonb; groups jsonb; summary jsonb;
begin
 select c.group_manifest,c.revision into manifest,rev
 from public.sb_v11_release_candidates c
 join public.sb_site_pages s on s.id=c.site_id and s.owner_id=c.owner_id
 join public.sb_profiles p on p.id=c.owner_id
 where c.id=p_id and c.site_id=p_site and c.owner_id=p_owner and s.status='draft'
 and s.page_type='v11_account_draft' and s.slug='v11-account-draft-'||p_owner::text
 and p.account_status='active' and (p.role='admin' or p.admin_level='owner');
 if not found then return null; end if;
 declarations:=public.sb_v11_release_declaration_status(p_owner,p_site,p_id);
 if declarations is null then return null; end if;
 if manifest is null then
  return jsonb_build_object('releaseDeclarations',declarations,'sourceChecks',jsonb_build_object('revision',rev,'captured',false,'groups','[]'::jsonb,'review',jsonb_build_object('knownSources',0,'knownPlacements',0,'unrecordedPlacements',0)));
 end if;
 if jsonb_typeof(manifest) is distinct from 'object' or manifest->'version' is distinct from '1'::jsonb or jsonb_typeof(manifest->'groups') is distinct from 'array' or octet_length(manifest::text)>180000 then return null; end if;
 with media_groups as (
  select g.item,g.ord from jsonb_array_elements(manifest->'groups') with ordinality g(item,ord)
 ), items as (
  select g.ord group_ord,t.ord title_ord,t.item->>'titleId' title_id,
   case when t.item->>'sourceVersion'~'^[0-9a-f]{64}$' then t.item->>'sourceVersion' else null end frozen_version,
   t.item->>'audienceIntent' intent,
   declarations->'groups'->(g.ord-1)::int->'titles'->>(t.ord-1)::int declaration,
   case when m.id is null or m.status not in ('draft','published') or '__sb_v11_private_removed_v1'=any(m.tags) then 'unavailable'
   when t.item->>'sourceVersion' is null or t.item->>'sourceVersion' !~ '^[0-9a-f]{64}$' then 'unrecorded'
   when sb_v11_group_guard.release_source_version(m.source_type,m.video_url,m.mux_playback_url,m.duration_seconds) is null then 'unavailable'
   when t.item->>'sourceVersion' is distinct from sb_v11_group_guard.release_source_version(m.source_type,m.video_url,m.mux_playback_url,m.duration_seconds) then 'changed'
   else 'metadata-match' end source_status
  from media_groups g cross join lateral jsonb_array_elements(g.item->'titles') with ordinality t(item,ord)
  left join public.sb_movies m on m.id=case when t.item->>'titleId'~'^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then (t.item->>'titleId')::uuid else null end and m.owner_id=p_owner
 ), pending as (
  select * from items where intent='public' and declaration is distinct from 'recorded-current-source'
 )
 select coalesce((select jsonb_agg(jsonb_build_object('kind',g.item->>'kind','titles',coalesce((select jsonb_agg(i.source_status order by i.title_ord) from items i where i.group_ord=g.ord),'[]'::jsonb)) order by g.ord) from media_groups g),'[]'::jsonb),
 jsonb_build_object('knownSources',(select count(distinct (title_id,frozen_version)) from pending where frozen_version is not null),
  'knownPlacements',(select count(*) from pending where frozen_version is not null),
  'unrecordedPlacements',(select count(*) from pending where frozen_version is null))
 into groups,summary;
 return jsonb_build_object('releaseDeclarations',declarations,'sourceChecks',jsonb_build_object('revision',rev,'captured',true,'groups',groups,'review',summary));
end $$;
revoke all on function public.sb_v11_release_source_checks(uuid,uuid,uuid) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_release_source_checks(uuid,uuid,uuid) to service_role;
