-- Current owner-authored declarations for exact frozen title identities; NOT proof of license or public access.
create function public.sb_v11_release_declaration_status(p_owner uuid,p_site uuid,p_id uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare manifest jsonb; rev bigint; groups jsonb;
begin
 select c.group_manifest,c.revision into manifest,rev
 from public.sb_v11_release_candidates c
 join public.sb_site_pages s on s.id=c.site_id and s.owner_id=c.owner_id
 join public.sb_profiles p on p.id=c.owner_id
 where c.id=p_id and c.site_id=p_site and c.owner_id=p_owner and s.status='draft'
 and s.page_type='v11_account_draft' and s.slug='v11-account-draft-'||p_owner::text
 and p.account_status='active' and (p.role='admin' or p.admin_level='owner');
 if not found then return null; end if;
 if manifest is null then return jsonb_build_object('revision',rev,'captured',false,'groups','[]'::jsonb); end if;
 if jsonb_typeof(manifest) is distinct from 'object' or manifest->'version' is distinct from '1'::jsonb or jsonb_typeof(manifest->'groups') is distinct from 'array' or octet_length(manifest::text)>180000 then return null; end if;
 select coalesce(jsonb_agg(jsonb_build_object('kind',g.item->>'kind','titles',coalesce((
  select jsonb_agg(case
   when t.item->>'audienceIntent'='private' then 'private-plan'
   when t.item->>'audienceIntent' is distinct from 'public' then 'audience-unrecorded'
   when m.id is null or m.status not in ('draft','published') or '__sb_v11_private_removed_v1'=any(m.tags) then 'unavailable'
   when m.v11_visibility_intent is distinct from 'public' then 'intent-changed'
   when m.status is distinct from 'draft' or m.source_type is distinct from 'mux' or not ('__sb_v11_owner_upload_v1'=any(m.tags))
     or m.video_url is null or m.video_url is distinct from m.mux_playback_url or m.video_url !~ '^https://stream[.]mux[.]com/[A-Za-z0-9_-]{5,128}[.]m3u8$' then 'separate-evidence'
   when d.movie_id is null then 'not-recorded'
   when d.state='withdrawn' then 'withdrawn'
   when d.state='declared' and d.declaration_version=1 and d.source_version=pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(jsonb_build_array(m.source_type,m.video_url,m.mux_playback_url,m.duration_seconds)::text,'UTF8')),'hex') then 'recorded-current-source'
   else 'needs-review' end order by t.ord)
  from jsonb_array_elements(g.item->'titles') with ordinality t(item,ord)
  left join public.sb_movies m on m.id=case when t.item->>'titleId'~'^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then (t.item->>'titleId')::uuid else null end and m.owner_id=p_owner
  left join public.sb_v11_video_rights_declarations d on d.movie_id=m.id and d.owner_id=p_owner
 ),'[]'::jsonb)) order by g.ord),'[]'::jsonb)
 into groups from jsonb_array_elements(manifest->'groups') with ordinality g(item,ord);
 return jsonb_build_object('revision',rev,'captured',true,'groups',groups);
end $$;
revoke all on function public.sb_v11_release_declaration_status(uuid,uuid,uuid) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_release_declaration_status(uuid,uuid,uuid) to service_role;
