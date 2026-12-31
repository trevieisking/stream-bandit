-- SB722: a current V11 private site cannot be retired/deleted while a supplemental mixed placement remains active.
-- Existing empty-draft retirement contract stays byte-identical. No new foreign key, deletion, or role change.
begin;
do $$begin
 if md5(pg_get_functiondef('public.sb_v11_pristine_retirement_review(uuid,bigint)'::regprocedure)) is distinct from 'e5d93e14a6deacbbb297c79ceb076573' or
 md5(pg_get_functiondef('public.sb_v11_retire_pristine_private_site(uuid,bigint,bigint,uuid,text,boolean)'::regprocedure)) is distinct from '1e9827de1dbdfe7a13e109c4f7263aa0' or
 md5(pg_get_functiondef('sb_v11_group_guard.pristine_dependencies_clear(uuid)'::regprocedure)) is distinct from 'ab16154326e75241fbd11fc107aadd96' or
 md5(pg_get_functiondef('sb_v11_group_guard.pristine_retired_root_fence()'::regprocedure)) is distinct from 'e79d9e35d6df9877da83a84807f5e775' or
 md5(pg_get_functiondef('sb_v11_group_guard.pristine_retirement_catalogue_ok()'::regprocedure)) is distinct from 'b8db3d5eb425601ce4b39a5bc44ba322' then raise exception 'Exact empty website cancellation contract changed';end if;
end$$;
create function sb_v11_external_private.hold_active_studio_mixed_retirement() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if old.page_type is distinct from 'v11_account_draft' or old.status is distinct from 'draft' or old.slug is distinct from ('v11-account-draft-'||old.owner_id::text) then
  if tg_op='DELETE' then return old;end if;return new;
 end if;
 if tg_op='UPDATE' then
  if new.page_type is distinct from 'v11_account_retired' and coalesce(new.slug,'') not like 'v11-account-draft-retired-%' then return new;end if;
 end if;
 if current_setting('transaction_isolation') is distinct from 'read committed' then raise exception 'Current private placement state required' using errcode='42501';end if;
 -- Binding mutations lock the same profile then the exact root for share; retirement locks the profile/root for update.
 -- This root fence needs no new advisory lock or data mutation, and sees current active references under READ COMMITTED.
 if exists(select 1 from sb_v11_external_private.studio_mixed_bindings b where b.owner_id=old.owner_id and b.site_id=old.id and b.active) then
  raise exception 'Detach active mixed playback placements before cancellation' using errcode='42501';
 end if;
 if tg_op='DELETE' then return old;end if;return new;
end$$;
revoke all on function sb_v11_external_private.hold_active_studio_mixed_retirement() from public,anon,authenticated,service_role;
create trigger sb_v11_hold_active_studio_mixed_retirement before update of page_type,status,slug or delete on public.sb_site_pages for each row execute function sb_v11_external_private.hold_active_studio_mixed_retirement();
commit;
