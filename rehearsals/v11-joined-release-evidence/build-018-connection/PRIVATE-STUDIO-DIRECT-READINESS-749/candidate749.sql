-- SB749 owner-only read-only readiness check of every current saved native group placement.
-- Does not change group membership, playback, site data, release capture or existing review.
begin;
do $$begin
 if md5(pg_get_functiondef('sb_v11_external_private.studio_mixed_summary(uuid,bigint)'::regprocedure)) is distinct from '3cac520af10ef46d92be11a2af4a6383' or md5(pg_get_functiondef('sb_v11_direct_private.group_links(text,text,uuid,text,uuid,bigint,bigint,boolean)'::regprocedure)) is distinct from '45cd236bcf42d5f6d9da94c7c04995ec' then raise exception 'Exact previous review changed';end if;
end$$;
create function sb_v11_direct_private.studio_direct_readiness749(p_site uuid,p_revision bigint)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid();s jsonb;site record;pg jsonb;b jsonb;r jsonb;proof jsonb:='[]'::jsonb;placements jsonb:='[]'::jsonb;kind text;gid uuid;cnt int;stale int;unavailable boolean;seen text[]:='{}';k text;stamp text;total int:=0;issues int:=0;
begin
 if p_site is null or p_revision is null or p_revision not between 1 and 9007199254740990 or current_setting('transaction_isolation')<>'read committed' then raise exception 'Invalid request' using errcode='22023';end if;
 -- Exact 722 current signed owner and site-generation checks, locks 11 -> 23. 746 takes 23 -> 739.
 s:=sb_v11_external_private.studio_mixed_summary(p_site,p_revision);
 if s->>'ok' is distinct from 'true' or s->>'siteId' is distinct from p_site::text or (s->>'siteRevision')::bigint is distinct from p_revision then raise exception 'Unavailable' using errcode='42501';end if;
 select x.id,x.created_at,x.settings_json,x.xmin,x.ctid into site from public.sb_site_pages x where x.id=p_site and x.owner_id=a and x.page_type='v11_account_draft' and x.status='draft' and x.slug='v11-account-draft-'||a::text and x.v11_revision=p_revision for share;
 if not found or jsonb_typeof(site.settings_json->'pages') is distinct from 'array' or jsonb_array_length(site.settings_json->'pages')>12 then raise exception 'Unavailable' using errcode='42501';end if;
 for pg in select value from jsonb_array_elements(site.settings_json->'pages') loop
  if pg->>'mode' is distinct from 'video' then continue;end if;
  if coalesce(pg->>'id','')!~'^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$' or jsonb_typeof(pg->'blocks') is distinct from 'array' or jsonb_array_length(pg->'blocks')>30 then raise exception 'Unavailable' using errcode='42501';end if;
  for b in select value from jsonb_array_elements(pg->'blocks') loop
   if coalesce(b->>'type','') not in('draft-playlist','draft-channel','draft-collection') then continue;end if;
   if jsonb_typeof(b) is distinct from 'object' or (select count(*) from jsonb_object_keys(b))<>3 or coalesce(b->>'id','')!~'^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$' or coalesce(b->>'sourceId','')!~'^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$' then raise exception 'Unavailable' using errcode='42501';end if;
   k:=(pg->>'id')||':'||(b->>'id');if k=any(seen) then raise exception 'Unavailable' using errcode='42501';end if;seen:=array_append(seen,k);total:=total+1;
   if total>120 then raise exception 'Review limit' using errcode='22023';end if;
   kind:=substring(b->>'type' from 7);gid:=(b->>'sourceId')::uuid;unavailable:=false;cnt:=0;stale:=0;r:=null;
   begin r:=sb_v11_direct_private.group_links('list',kind,gid,null,null,null,null,false);exception when sqlstate '42501' then unavailable:=true;end;
   if not unavailable then
    if r->>'ok' is distinct from 'true' or r->>'sourceKind' is distinct from 'direct' or jsonb_typeof(r->'items') is distinct from 'array' then raise exception 'Unavailable' using errcode='42501';end if;
    cnt:=jsonb_array_length(r->'items');stale:=(r->>'staleCount')::int;
   end if;
   if unavailable or cnt>0 or stale>0 then issues:=issues+1;end if;
   placements:=placements||jsonb_build_array(jsonb_build_object('pageId',pg->'id','blockId',b->'id','kind',kind,'directCount',cnt,'staleCount',stale,'unavailable',unavailable));
   proof:=proof||jsonb_build_array(jsonb_build_array(pg->'id',b,r,unavailable));
  end loop;
 end loop;
 stamp:=encode(sha256(convert_to(jsonb_build_array('studio-direct-readiness749',p_site,p_revision,proof)::text,'UTF8')),'hex');
 return jsonb_build_object('ok',true,'siteId',p_site,'siteRevision',p_revision,'reviewStamp',stamp,'placements',placements,'issueCount',issues,'state',case when issues>0 then 'needs-review' else 'clear' end,'publishEnabled',false);
end$$;
revoke all on function sb_v11_direct_private.studio_direct_readiness749(uuid,bigint) from public,anon,authenticated,service_role;
grant execute on function sb_v11_direct_private.studio_direct_readiness749(uuid,bigint) to authenticated;
create function public.sb_v11_private_studio_direct_readiness(p_site uuid,p_revision bigint) returns jsonb language sql security invoker set search_path='' as $$select sb_v11_direct_private.studio_direct_readiness749(p_site,p_revision)$$;
revoke all on function public.sb_v11_private_studio_direct_readiness(uuid,bigint) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_private_studio_direct_readiness(uuid,bigint) to authenticated;
commit;
