from pathlib import Path
s=Path('prior722-full.sql').read_text()
a=s.index('create table sb_v11_external_private.studio_mixed_bindings(');b=s.index('-- Private supplemental bindings',a)
binding=s[a:b]
binding=binding.replace('sb_v11_external_private.studio_mixed_bindings','sb_v11_direct_private.studio_direct_bindings750').replace('sb_v11_external_private.studio_mixed_binding','sb_v11_direct_private.studio_direct_binding750').replace('public.sb_v11_private_studio_mixed_binding','public.sb_v11_private_studio_direct_binding').replace('sb_v11_external_private.mixed_group_order','sb_v11_direct_private.mixed_order747').replace('sb_v11_external_private.mixed_group_queue','sb_v11_direct_private.mixed_queue748')
binding=binding.replace("valid_current:=candidate is not null and candidate->>'state'='saved' and (candidate->>'staleCount')::int=0 and (candidate->>'missingNativeCount')::int=0;", "valid_current:=candidate is not null and candidate->>'orderKind'='direct-mixed' and candidate->>'state'='saved' and (candidate->>'staleCount')::int=0 and (candidate->>'missingNativeCount')::int=0 and jsonb_typeof(candidate->'order')='array' and jsonb_array_length(candidate->'order') between 1 and 200 and exists(select 1 from jsonb_array_elements(candidate->'order') r where r->>'kind'='direct');")
assert 'and exists(select 1' in binding
binding=binding.replace("'candidate',case when valid_current then jsonb_build_object('kind',kind,'groupId',gid,'scope',candidate->>'scope','revision',(candidate->>'revision')::bigint,'count',jsonb_array_length(candidate->'order'))", "'candidate',case when valid_current then jsonb_build_object('kind',kind,'groupId',gid,'scope',candidate->>'scope','revision',(candidate->>'revision')::bigint,'count',jsonb_array_length(candidate->'order'),'directCount',(select count(*) from jsonb_array_elements(candidate->'order') r where r->>'kind'='direct'))")
# Distinguish proof namespace and existing native binding; no existing records are updated.
binding=binding.replace("'studio-site',p_site", "'studio-direct-site750',p_site").replace("and x.active)>", "and x.active)>")
# Direct-specific domain tag might be rejected by current fingerprint implementation; use the previously validated exact 'studio-site' row stamp.
binding=binding.replace("'studio-direct-site750',p_site", "'studio-site',p_site")
guard=s[s.index('create function sb_v11_external_private.hold_studio_mixed_capture()'):s.index('-- Local-only exact Studio-bound typed selection')]
guard=guard.replace('sb_v11_external_private.hold_studio_mixed_capture','sb_v11_direct_private.hold_studio_direct_capture750').replace('sb_v11_external_private.studio_mixed_bindings','sb_v11_direct_private.studio_direct_bindings750').replace('sb_v11_00_studio_mixed_capture_hold','sb_v11_00_direct_studio_capture_hold750').replace('Private mixed placement release capture unavailable','Private direct-inclusive placement release capture unavailable')
ret=s[s.index('create function sb_v11_external_private.hold_active_studio_mixed_retirement()'):s.rindex('commit;')]
ret=ret.replace('sb_v11_external_private.hold_active_studio_mixed_retirement','sb_v11_direct_private.hold_active_studio_direct_retirement750').replace('sb_v11_external_private.studio_mixed_bindings','sb_v11_direct_private.studio_direct_bindings750').replace('sb_v11_hold_active_studio_mixed_retirement','sb_v11_hold_active_studio_direct_retirement750').replace('Detach active mixed playback placements before cancellation','Detach active direct-inclusive playback placements before cancellation')
head="""-- SB750 local-only: separate typed direct-inclusive Studio binding.
-- No activation on the actual host until capture, visitor and exact browser contracts verified.
begin;
do $$begin
 if md5(pg_get_functiondef('sb_v11_external_private.studio_mixed_summary(uuid,bigint)'::regprocedure)) is distinct from '3cac520af10ef46d92be11a2af4a6383' or md5(pg_get_functiondef('sb_v11_direct_private.mixed_order747(text,text,uuid,text,bigint,jsonb,uuid,boolean)'::regprocedure)) is distinct from '769c3ef09233c17ba6ac47715a3a6b77' or md5(pg_get_functiondef('sb_v11_direct_private.mixed_queue748(text,text,uuid,text,bigint,integer,jsonb,boolean)'::regprocedure)) is distinct from '1f6f18f2d7efdd021255a0490f906457' then raise exception 'Exact group/Studio projection changed';end if;
end$$;
"""
Path('candidate750.sql').write_text(head+binding+guard+ret+'commit;\n')
