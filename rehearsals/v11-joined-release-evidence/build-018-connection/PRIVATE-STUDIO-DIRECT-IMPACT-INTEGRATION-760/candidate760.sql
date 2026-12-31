-- LOCAL ONLY: exact old site/group/playlist impact with V3 delta once.
-- New internal read-only functions; no old contract/grant, lifecycle, or trigger changes.
begin;
do $$begin
 if md5(pg_get_functiondef('public.sb_v11_own_private_site_impact(uuid,bigint)'::regprocedure)) is distinct from '1378d1a8f69b0663441b270abd4ad4f5'
 or md5(pg_get_functiondef('public.sb_v11_own_private_group_impact(text,uuid)'::regprocedure)) is distinct from '6eb0d4f6064e5202d6c1f1555b31a1f7'
 or md5(pg_get_functiondef('public.sb_v11_own_private_playlist_impact(uuid,bigint)'::regprocedure)) is distinct from 'd4fe7e763c2c9626a3c2fa737336dccf'
 then raise exception 'Exact old private impact contract changed';end if;
end$$;
create function sb_v11_direct_private.merge_impact760(old jsonb,new_count jsonb)
returns jsonb language plpgsql immutable security invoker set search_path='' as $$
declare o numeric;n numeric;
begin
 if jsonb_typeof(old) is distinct from 'object' or old?'directInclusiveSavedCopies' or old?'legacySavedCopies' or old?'combinedSavedCopies' or new_count->'ok' is distinct from 'true'::jsonb or new_count->'removalEnabled' is distinct from 'false'::jsonb or new_count->'publishEnabled' is distinct from 'false'::jsonb or jsonb_typeof(old->'savedReleaseCopies') is distinct from 'number' or jsonb_typeof(new_count->'directInclusiveSavedCopies') is distinct from 'number' then return null;end if;
 o:=(old->>'savedReleaseCopies')::numeric;n:=(new_count->>'directInclusiveSavedCopies')::numeric;
 if o<0 or n<0 or o<>trunc(o) or n<>trunc(n) or o+n>9007199254740990 then return null;end if;
 if new_count->'legacySavedCopies' is distinct from 'null'::jsonb and (new_count->'legacySavedCopies' is distinct from to_jsonb(o) or new_count->'combinedSavedCopies' is distinct from to_jsonb(o+n)) then return null;end if;
 return old||jsonb_build_object('savedReleaseCopies',o+n);
end$$;
revoke all on function sb_v11_direct_private.merge_impact760(jsonb,jsonb) from public,anon,authenticated,service_role;
create function sb_v11_direct_private.site_impact760(p_site uuid,p_revision bigint)
returns jsonb language plpgsql security definer set search_path='' as $$
declare delta jsonb;old jsonb;out jsonb;
begin
 delta:=sb_v11_direct_private.copy_impact759('site',p_site,p_revision);
 old:=public.sb_v11_own_private_site_impact(p_site,p_revision);
 if old->>'siteId' is distinct from p_site::text or old->'revision' is distinct from to_jsonb(p_revision) or old->'removalEnabled' is distinct from 'false'::jsonb then raise exception 'Private website impact unavailable' using errcode='42501';end if;
 out:=sb_v11_direct_private.merge_impact760(old,delta);
 if out is null then raise exception 'Private website impact inconsistent' using errcode='42501';end if;
 return out;
end$$;
revoke all on function sb_v11_direct_private.site_impact760(uuid,bigint) from public,anon,authenticated,service_role;
create function sb_v11_direct_private.group_impact760(p_kind text,p_group uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare delta jsonb;old jsonb;out jsonb;
begin
 if p_kind is null or p_kind not in('channel','collection') then raise exception 'Invalid private group scope' using errcode='22023';end if;
 delta:=sb_v11_direct_private.copy_impact759(p_kind,p_group,null);
 old:=public.sb_v11_own_private_group_impact(p_kind,p_group);
 if old->>'groupId' is distinct from p_group::text or old->>'kind' is distinct from p_kind then raise exception 'Private group impact unavailable' using errcode='42501';end if;
 out:=sb_v11_direct_private.merge_impact760(old,delta);
 if out is null then raise exception 'Private group impact inconsistent' using errcode='42501';end if;
 return out;
end$$;
revoke all on function sb_v11_direct_private.group_impact760(text,uuid) from public,anon,authenticated,service_role;
create function sb_v11_direct_private.playlist_impact760(p_draft uuid,p_revision bigint)
returns jsonb language plpgsql security definer set search_path='' as $$
declare delta jsonb;old jsonb;out jsonb;
begin
 delta:=sb_v11_direct_private.copy_impact759('playlist',p_draft,p_revision);
 old:=public.sb_v11_own_private_playlist_impact(p_draft,p_revision);
 if old->>'draftId' is distinct from p_draft::text or old->'revision' is distinct from to_jsonb(p_revision) then raise exception 'Private playlist impact unavailable' using errcode='42501';end if;
 out:=sb_v11_direct_private.merge_impact760(old,delta);
 if out is null then raise exception 'Private playlist impact inconsistent' using errcode='42501';end if;
 return out;
end$$;
revoke all on function sb_v11_direct_private.playlist_impact760(uuid,bigint) from public,anon,authenticated,service_role;
commit;
