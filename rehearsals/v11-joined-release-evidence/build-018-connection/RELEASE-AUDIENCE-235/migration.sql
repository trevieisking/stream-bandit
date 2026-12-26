-- Read only the intended audience recorded in the immutable private candidate.
-- Never assert that a source is licensed, authorized or public.
create function public.sb_v11_frozen_release_audience(p_owner uuid,p_site uuid,p_id uuid)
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
 select coalesce(jsonb_agg(jsonb_build_object('kind',g.item->>'kind','groupIntent',
   case when g.item->>'groupAudience' in ('private','public') then g.item->>'groupAudience' else 'unspecified' end,
   'titles',coalesce((select jsonb_agg(case when t.item->>'audienceIntent' in ('private','public') then t.item->>'audienceIntent' else 'unspecified' end order by t.ord) from jsonb_array_elements(g.item->'titles') with ordinality t(item,ord)),'[]'::jsonb)) order by g.ord),'[]'::jsonb)
 into groups from jsonb_array_elements(manifest->'groups') with ordinality g(item,ord);
 return jsonb_build_object('revision',rev,'captured',true,'groups',groups);
end $$;
revoke all on function public.sb_v11_frozen_release_audience(uuid,uuid,uuid) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_frozen_release_audience(uuid,uuid,uuid) to service_role;
