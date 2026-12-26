-- Read-only exact candidate preflight; never authorizes or performs restoration.
create function public.sb_v11_restore_design_preflight(p_owner uuid,p_site uuid,p_candidate uuid,p_expected bigint)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare current_doc jsonb; saved_design jsonb; next_doc jsonb; actual bigint; target_rev bigint; current_manifest jsonb; current_key text; slots integer; existing record; result text;
begin
 if p_owner is null or p_site is null or p_candidate is null or p_expected is null or p_expected<1 or p_expected>=9007199254740990 then return null; end if;
 select s.settings_json,s.v11_revision,c.snapshot->'design',c.revision into current_doc,actual,saved_design,target_rev
 from public.sb_site_pages s join public.sb_v11_release_candidates c on c.site_id=s.id and c.owner_id=s.owner_id
 join public.sb_profiles p on p.id=s.owner_id
 where c.id=p_candidate and s.id=p_site and s.owner_id=p_owner and s.status='draft' and s.page_type='v11_account_draft' and s.slug='v11-account-draft-'||p_owner::text
 and p.account_status='active' and (p.role='admin' or p.admin_level='owner');
 if not found or actual is distinct from p_expected then return null; end if;
 if pg_catalog.jsonb_typeof(current_doc->'design') is distinct from 'object' or pg_catalog.jsonb_typeof(saved_design) is distinct from 'object' then return null; end if;
 if (select array_agg(k order by k) from pg_catalog.jsonb_object_keys(saved_design) k) is distinct from array['brand','description','nav','theme','title']::text[]
 or pg_catalog.jsonb_typeof(saved_design->'theme') is distinct from 'object'
 or pg_catalog.jsonb_typeof(saved_design->'brand') is distinct from 'object' then return null; end if;
 if (select array_agg(k order by k) from pg_catalog.jsonb_object_keys(saved_design->'theme') k) is distinct from array['background','menu','menuText','text']::text[]
 or (select array_agg(k order by k) from pg_catalog.jsonb_object_keys(saved_design->'brand') k) is distinct from array['footer','header','logo']::text[]
 or pg_catalog.jsonb_typeof(saved_design->'title') is distinct from 'string'
 or pg_catalog.jsonb_typeof(saved_design->'description') is distinct from 'string'
 or pg_catalog.jsonb_typeof(saved_design->'nav') is distinct from 'string'
 or saved_design->>'nav' not in ('top','top-center','top-right','left','right')
 or pg_catalog.char_length(saved_design->>'title') not between 1 and 80
 or pg_catalog.char_length(saved_design->>'description') not between 1 and 300
 or pg_catalog.btrim(saved_design->>'title') is distinct from saved_design->>'title'
 or pg_catalog.btrim(saved_design->>'description') is distinct from saved_design->>'description'
 or saved_design->>'title' ~ '[[:cntrl:]]' or saved_design->>'description' ~ '[[:cntrl:]]'
 or exists(select from pg_catalog.jsonb_each(saved_design->'theme') e where pg_catalog.jsonb_typeof(e.value) is distinct from 'string' or e.value#>>'{}' !~ '^#[0-9A-Fa-f]{6}$')
 or exists(select from pg_catalog.jsonb_each(saved_design->'brand') e where pg_catalog.jsonb_typeof(e.value) is distinct from 'string')
 or pg_catalog.char_length(saved_design->'brand'->>'header')>72 or pg_catalog.char_length(saved_design->'brand'->>'footer')>150
 or pg_catalog.btrim(saved_design->'brand'->>'header') is distinct from saved_design->'brand'->>'header'
 or pg_catalog.btrim(saved_design->'brand'->>'footer') is distinct from saved_design->'brand'->>'footer'
 or saved_design->'brand'->>'header' ~ '[[:cntrl:]]' or saved_design->'brand'->>'footer' ~ '[[:cntrl:]]'
 or pg_catalog.char_length(saved_design->'brand'->>'logo')>120000
 or (saved_design->'brand'->>'logo'<>'' and saved_design->'brand'->>'logo' !~ '^data:image/png;base64,iVBORw0KGgo[A-Za-z0-9+/=]+$')
 then return null; end if;
 select pg_catalog.count(*) into slots from public.sb_v11_release_candidates where owner_id=p_owner and site_id=p_site;
 if slots<1 or slots>5 then return null; end if;
 if current_doc->'design'=saved_design then result:='unchanged';
 else
  next_doc:=pg_catalog.jsonb_set(current_doc,'{design}',saved_design,false);
  if pg_catalog.octet_length(next_doc::text)>180000 then result:='draft-too-large';
  elsif pg_catalog.jsonb_typeof(current_doc->'pages') is distinct from 'array' then result:='no-backup';
  elsif pg_catalog.jsonb_array_length(current_doc->'pages')=0 or pg_catalog.octet_length(current_doc::text)>180000 then result:='no-backup';
  else
   current_manifest:=sb_v11_group_guard.build_release_manifest(p_owner,current_doc);
   if current_manifest is null then result:='media-unavailable';
   else
    current_key:=sb_v11_group_guard.release_manifest_key(current_manifest);
    select c.snapshot,c.group_manifest into existing from public.sb_v11_release_candidates c
    where c.owner_id=p_owner and c.site_id=p_site and c.revision=actual and c.group_manifest_key=current_key;
    if found then result:=case when existing.snapshot=current_doc and existing.group_manifest=current_manifest then 'matching-backup' else 'backup-conflict' end;
    elsif slots=5 then result:='slots-full';
    else result:='new-backup-slot'; end if;
   end if;
  end if;
 end if;
 return pg_catalog.jsonb_build_object('revision',actual,'savedRevision',target_rev,'slots',slots,'status',result,'restoreEnabled',false);
end $$;
revoke all on function public.sb_v11_restore_design_preflight(uuid,uuid,uuid,bigint) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_restore_design_preflight(uuid,uuid,uuid,bigint) to service_role;
