-- LOCAL CANDIDATE: restore only design from an exact saved candidate.
-- Do not deploy before explicit user approval for this scoped restore function.
-- No caller-supplied design data, no page/form/address/media/receipt edits.
create function public.sb_v11_restore_saved_design(p_owner uuid,p_site uuid,p_candidate uuid,p_expected bigint,p_rollback uuid,p_ack text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare current_doc jsonb; saved_design jsonb; next_doc jsonb; actual bigint; current_manifest jsonb; current_key text; rollback_id uuid; n integer;
begin
 if p_owner is null or p_site is null or p_candidate is null or p_rollback is null or p_candidate=p_rollback or p_expected is null or p_expected<1 or p_expected>=9007199254740990 or p_ack is distinct from 'RESTORE DESIGN ONLY' then return null; end if;
 -- Match existing capture lock order before touching current revision or slots.
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_owner::text,11));
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_owner::text,23));
 perform 1 from public.sb_profiles p where p.id=p_owner and p.account_status='active' and (p.role='admin' or p.admin_level='owner') for update; if not found then return null; end if;
 select s.settings_json,s.v11_revision into current_doc,actual from public.sb_site_pages s
 where s.id=p_site and s.owner_id=p_owner and s.status='draft' and s.page_type='v11_account_draft' and s.slug='v11-account-draft-'||p_owner::text for update;
 if not found or actual is distinct from p_expected or pg_catalog.jsonb_typeof(current_doc->'design') is distinct from 'object' then return null; end if;
 select c.snapshot->'design' into saved_design from public.sb_v11_release_candidates c
 where c.id=p_candidate and c.owner_id=p_owner and c.site_id=p_site for share;
 if not found or pg_catalog.jsonb_typeof(saved_design) is distinct from 'object' then return null; end if;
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
 if current_doc->'design'=saved_design then return jsonb_build_object('status','unchanged','revision',actual,'rollbackCandidateId',null); end if;
 next_doc:=pg_catalog.jsonb_set(current_doc,'{design}',saved_design,false);
 if pg_catalog.octet_length(next_doc::text)>180000 then return null; end if;
 -- Freeze the current COMPLETE revision with the existing authoritative capture, including typed groups.
 -- No free slot and no exact existing copy -> fail closed. Never delete a slot.
 n:=public.sb_v11_capture_release_candidate(p_owner,p_site,p_expected,p_rollback);
 if n<>1 then return null; end if;
 current_manifest:=sb_v11_group_guard.build_release_manifest(p_owner,current_doc);
 if current_manifest is null then raise exception 'Restore backup unconfirmed'; end if;
 current_key:=sb_v11_group_guard.release_manifest_key(current_manifest);
 select c.id into rollback_id from public.sb_v11_release_candidates c where c.owner_id=p_owner and c.site_id=p_site
 and c.revision=actual and c.snapshot=current_doc and c.group_manifest=current_manifest and c.group_manifest_key=current_key for share;
 if not found then raise exception 'Restore backup unconfirmed'; end if;
 update public.sb_site_pages set settings_json=next_doc,v11_revision=actual+1,updated_at=statement_timestamp()
 where id=p_site and owner_id=p_owner and v11_revision=actual and status='draft' and page_type='v11_account_draft' and slug='v11-account-draft-'||p_owner::text;
 get diagnostics n=row_count;
 if n<>1 then raise exception 'Restore revision changed'; end if;
 return jsonb_build_object('status','restored','revision',actual+1,'rollbackCandidateId',rollback_id);
end $$;
revoke all on function public.sb_v11_restore_saved_design(uuid,uuid,uuid,bigint,uuid,text) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_restore_saved_design(uuid,uuid,uuid,bigint,uuid,text) to service_role;
