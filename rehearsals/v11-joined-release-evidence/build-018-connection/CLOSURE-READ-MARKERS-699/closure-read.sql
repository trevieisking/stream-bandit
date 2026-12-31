-- Read-only attached receipt metadata inventory; never closes accounts.
begin;
do $$begin
 if md5(pg_get_functiondef('public.sb_is_owner()'::regprocedure)) is distinct from '1c339730d3133f20f2444129b840a370'
 or md5(pg_get_functiondef('public.sb_v11_own_closure_impact_v5()'::regprocedure)) is distinct from '7ef098833dcbe4834edd48a510f1cd16'
 or md5(pg_get_functiondef('public.sb_v11_own_form_image_inventory()'::regprocedure)) is distinct from 'bf228410fb4cdb65f11d441d83239f99'
 or exists(select 1 from unnest(array['public.sb_v11_form_receipt_read_marker','public.sb_v11_contact_receipt_read_marker']) t(name) where not coalesce((select relrowsecurity from pg_class where oid=to_regclass(t.name)),false) or has_table_privilege('anon',to_regclass(t.name),'select') or has_table_privilege('authenticated',to_regclass(t.name),'select') or has_table_privilege('service_role',to_regclass(t.name),'select'))
 or not exists(select 1 from pg_constraint where conrelid='public.sb_v11_form_receipt_read_marker'::regclass and confrelid='public.sb_form_submissions'::regclass and contype='f' and confdeltype='c')
 or not exists(select 1 from pg_constraint where conrelid='public.sb_v11_contact_receipt_read_marker'::regclass and confrelid='public.sb_v11_site_contact_receipts'::regclass and contype='f' and confdeltype='c')
 then raise exception 'Exact attached receipt inventory prerequisites changed';end if;
end$$;
create function public.sb_v11_own_closure_impact_v7()
returns jsonb language plpgsql security definer set search_path='' as $fn$
declare a uuid:=auth.uid();prior jsonb;images jsonb;forms bigint;contacts bigint;
begin
 if a is null or auth.jwt()->>'is_anonymous' is distinct from 'false' or public.sb_is_owner() is distinct from true then return null;end if;
 perform 1 from public.sb_profiles p where p.id=a and p.account_status='active' and (p.role='admin' or p.admin_level='owner') for share;if not found then return null;end if;
 prior:=public.sb_v11_own_closure_impact_v5();images:=public.sb_v11_own_form_image_inventory();
 if prior is null or images is null or prior ?| array['privateFormImages','privateFormImageBytes','formReadMarkers','contactReadMarkers'] then return null;end if;
 select count(*) into forms from public.sb_v11_form_receipt_read_marker m join public.sb_form_submissions r on r.id=m.receipt_id where r.v11_recipient_id=a and r.submitter_id=a and r.v11_request_id is not null;
 select count(*) into contacts from public.sb_v11_contact_receipt_read_marker m join public.sb_v11_site_contact_receipts r on r.id=m.receipt_id where r.owner_id=a;
 if forms>coalesce((prior->>'privateFormReceipts')::bigint,-1) or contacts>coalesce((prior->>'privateContactReceipts')::bigint,-1) then return null;end if;
 if public.sb_is_owner() is distinct from true then return null;end if;
 return prior||jsonb_build_object('privateFormImages',images->'imageCount','privateFormImageBytes',images->'usedBytes','formReadMarkers',forms,'contactReadMarkers',contacts);
end $fn$;
revoke all on function public.sb_v11_own_closure_impact_v7() from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_own_closure_impact_v7() to authenticated;
commit;
