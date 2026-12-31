-- Local-only summary for active direct-inclusive private Studio bindings, including removed blocks.
begin;
do $$begin if md5(pg_get_functiondef('sb_v11_external_private.studio_mixed_summary(uuid,bigint)'::regprocedure)) is distinct from '3cac520af10ef46d92be11a2af4a6383' then raise exception 'Original summary changed';end if;end$$;
create function sb_v11_direct_private.studio_direct_summary751(p_site uuid,p_site_revision bigint)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid();j jsonb:=auth.jwt();sid uuid;t timestamptz:=clock_timestamp();s record;rec sb_v11_direct_private.studio_direct_bindings750%rowtype;pg jsonb;b jsonb;stamp text;present boolean;out jsonb:='[]'::jsonb;
begin
 if a is null or j->>'role' is distinct from 'authenticated' or j->>'is_anonymous' is distinct from 'false' or coalesce(j->>'session_id','')!~'^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$' or public.sb_is_owner() is distinct from true or current_setting('transaction_isolation')<>'read committed' then raise exception 'Denied' using errcode='42501';end if;
 if p_site is null or p_site_revision is null or p_site_revision not between 1 and 9007199254740990 then raise exception 'Invalid request' using errcode='22023';end if;
 -- Serialize with existing capture (11 then 23) and group order (23 then 713).
 perform pg_advisory_xact_lock(hashtextextended(a::text,11));perform pg_advisory_xact_lock(hashtextextended(a::text,23));
 sid:=(j->>'session_id')::uuid;
 perform 1 from auth.users u where u.id=a and u.deleted_at is null and not u.is_anonymous and u.email_confirmed_at is not null and lower(u.email)=lower(j->>'email') and (u.banned_until is null or u.banned_until<=t) for share;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 perform 1 from auth.sessions x where x.id=sid and x.user_id=a and (x.not_after is null or x.not_after>t) for share;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 perform 1 from public.sb_profiles x where x.id=a and x.account_status='active' and public.sb_is_owner() for share;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 select x.id,x.created_at,x.settings_json,x.xmin,x.ctid into s from public.sb_site_pages x
 where x.id=p_site and x.owner_id=a and x.page_type='v11_account_draft' and x.status='draft' and x.slug='v11-account-draft-'||a::text and x.v11_revision=p_site_revision for share;
 if not found or jsonb_typeof(s.settings_json) is distinct from 'object' or jsonb_typeof(s.settings_json->'pages') is distinct from 'array' or jsonb_array_length(s.settings_json->'pages')>12 then raise exception 'Site changed' using errcode='42501';end if;
 -- Return only current owner/site active binding identities and current design state.
 if (select count(*) from sb_v11_direct_private.studio_direct_bindings750 x where x.owner_id=a and x.site_id=p_site and x.active)>300 then raise exception 'Binding limit' using errcode='22023';end if;
 for rec in select x.* from sb_v11_direct_private.studio_direct_bindings750 x where x.owner_id=a and x.site_id=p_site and x.active order by x.page_id,x.block_id for share loop
  pg:=null;b:=null;present:=false;
  if (select count(*) from jsonb_array_elements(s.settings_json->'pages') x where x->>'id'=rec.page_id::text)=1 then
   select x into pg from jsonb_array_elements(s.settings_json->'pages') x where x->>'id'=rec.page_id::text;
   if pg->>'mode'='video' and jsonb_typeof(pg->'blocks')='array' and jsonb_array_length(pg->'blocks')<=30 and (select count(*) from jsonb_array_elements(pg->'blocks') x where x->>'id'=rec.block_id::text)=1 then
    select x into b from jsonb_array_elements(pg->'blocks') x where x->>'id'=rec.block_id::text;
    if jsonb_typeof(b)='object' and (select count(*) from jsonb_object_keys(b))=3 and b->>'type'='draft-'||rec.group_kind and b->>'sourceId'=rec.group_id::text then present:=true;end if;
   end if;
  end if;
  stamp:=sb_v11_external_private.destination_fingerprint('studio-site',p_site,a,s.created_at,rec.page_id::text,rec.block_id::text,p_site_revision,s.xmin,s.ctid,pg_current_xact_id());
  if stamp is null then raise exception 'Site changed' using errcode='42501';end if;
  out:=out||jsonb_build_array(jsonb_build_object('pageId',rec.page_id,'blockId',rec.block_id,'bindingRevision',rec.revision,'placementPresent',present,'designCurrent',present and rec.site_revision=p_site_revision and rec.site_stamp=stamp));
 end loop;
 return jsonb_build_object('ok',true,'siteId',p_site,'siteRevision',p_site_revision,'bindings',out);
end$$;
revoke all on function sb_v11_direct_private.studio_direct_summary751(uuid,bigint) from public,anon,authenticated,service_role;
grant execute on function sb_v11_direct_private.studio_direct_summary751(uuid,bigint) to authenticated;
create function public.sb_v11_private_studio_direct_summary(p_site uuid,p_site_revision bigint)
returns jsonb language sql security invoker set search_path='' as $$select sb_v11_direct_private.studio_direct_summary751(p_site,p_site_revision)$$;
revoke all on function public.sb_v11_private_studio_direct_summary(uuid,bigint) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_private_studio_direct_summary(uuid,bigint) to authenticated;
commit;
