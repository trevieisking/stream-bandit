begin;
do $$begin if md5(pg_get_functiondef('public.sb_v11_own_closure_impact()'::regprocedure)) is distinct from 'b8548616693195d6b89db0dcbb00ec3b'
 or md5(pg_get_functiondef('public.sb_v11_own_closure_impact_v2()'::regprocedure)) is distinct from 'ee23d5539c533bc31a352c046f0d3b7b'
 or md5(pg_get_functiondef('public.sb_v11_own_closure_impact_v3()'::regprocedure)) is distinct from 'fdd93bbad47ce622bc5140ab12ab5719'
 or md5(pg_get_functiondef('public.sb_v11_own_closure_impact_v4()'::regprocedure)) is distinct from 'e81683bbfae586dc84fd849281cc4218'
 or md5(pg_get_functiondef('public.sb_v11_own_closure_impact_v5()'::regprocedure)) is distinct from '7ef098833dcbe4834edd48a510f1cd16'
 or md5(pg_get_functiondef('public.sb_v11_own_closure_impact_v7()'::regprocedure)) is distinct from '36dabd58995aa1c348ac01de922c8cd3'
 or md5(pg_get_functiondef('public.sb_v11_own_form_image_inventory()'::regprocedure)) is distinct from 'bf228410fb4cdb65f11d441d83239f99'
 or md5(pg_get_functiondef('public.sb_v11_own_private_upload_impact(uuid)'::regprocedure)) is distinct from '34aa83e2632a7c7795ea175d34afbe83'
 or md5(pg_get_functiondef('public.sb_v11_own_channel_image_usage()'::regprocedure)) is distinct from '33a0689af76b9132ef2645f305eef6f0' then raise exception 'Exact legacy closure/upload impact contracts changed';end if;end$$;
-- LOCAL ONLY, exact old contracts plus V3 delta; no closure, deletion, grant or old API change.
create function sb_v11_direct_private.closure_impact761()
returns jsonb language plpgsql security definer set search_path='' as $$
declare delta jsonb;old jsonb;out jsonb;
begin
 delta:=sb_v11_direct_private.copy_impact759('account',null,null);
 old:=public.sb_v11_own_closure_impact_v7();
 out:=sb_v11_direct_private.merge_impact760(old,delta);
 if out is null then raise exception 'Private account inventory unavailable' using errcode='42501';end if;
 return out;
end$$;
revoke all on function sb_v11_direct_private.closure_impact761() from public,anon,authenticated,service_role;
create function sb_v11_direct_private.upload_impact761(p_movie uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare delta jsonb;old jsonb;out jsonb;
begin
 delta:=sb_v11_direct_private.copy_impact759('video',p_movie,null);
 old:=public.sb_v11_own_private_upload_impact(p_movie);
 if old->>'movieId' is distinct from p_movie::text then raise exception 'Private upload impact unavailable' using errcode='42501';end if;
 out:=sb_v11_direct_private.merge_impact760(old,delta);
 if out is null then raise exception 'Private upload impact inconsistent' using errcode='42501';end if;
 return out;
end$$;
revoke all on function sb_v11_direct_private.upload_impact761(uuid) from public,anon,authenticated,service_role;
commit;
