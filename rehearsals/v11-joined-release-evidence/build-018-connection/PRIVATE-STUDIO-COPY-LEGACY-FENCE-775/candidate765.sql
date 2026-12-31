-- LOCAL ONLY: match old owner-profile deletion cascade and preserve request-only lifecycle.
-- No closure action, altered old grants, old function or actual deletion.
begin;
do $$begin
 if (select pg_get_constraintdef(oid) from pg_constraint where conrelid='public.sb_profiles'::regclass and conname='sb_profiles_id_fkey') is distinct from 'FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE'
 or (select pg_get_constraintdef(oid) from pg_constraint where conrelid='public.sb_v11_release_candidates'::regclass and conname='sb_v11_release_candidates_owner_id_fkey') is distinct from 'FOREIGN KEY (owner_id) REFERENCES sb_profiles(id) ON DELETE CASCADE'
 or md5(pg_get_functiondef('public.sb_request_account_deletion(text,text,jsonb)'::regprocedure)) is distinct from 'd1ea56c34c7f6ecf9f8ccdf7bf6bb6f8'
 or md5(pg_get_functiondef('public.sb_owner_set_account_deletion_status(uuid,text,text)'::regprocedure)) is distinct from '66bb3263080d9abd1bb966931bf2f7be'
 or md5(pg_get_functiondef('public.sb_touch_account_deletion_request()'::regprocedure)) is distinct from '09eccc56c1f2dc260eb29c90c6d7edc4'
 or md5(pg_get_functiondef('public.sb_is_admin_or_owner()'::regprocedure)) is distinct from '1935c4bc2c59d2509b25ce737d78bff2'
 or md5(pg_get_functiondef('private.sb_is_admin_or_owner_internal()'::regprocedure)) is distinct from '458ebb367067f353541c5c25562bcd16'
 then raise exception 'Exact existing account closure prerequisites changed';end if;
end$$;
-- Same privacy lifecycle as legacy immutable copies: no orphaned history after
-- profile deletion, no new obstacle to a separately authorized legal erasure.
-- Request/approval and ordinary sign-out/deactivation are NOT profile deletion.
-- Direct-inclusive binding contains an owner-bound placement locator; remove it
-- on separately authorized profile erasure, just like saved copies.
alter table sb_v11_direct_private.studio_direct_bindings750 add constraint sb_v11_direct_binding_profile775 foreign key(owner_id) references public.sb_profiles(id) on delete cascade;
alter table sb_v11_direct_private.studio_direct_candidates757 add constraint sb_v11_v3_copy_profile765 foreign key(owner_id) references public.sb_profiles(id) on delete cascade;
alter table sb_v11_direct_private.studio_direct_discarded757 add constraint sb_v11_v3_tombstone_profile765 foreign key(owner_id) references public.sb_profiles(id) on delete cascade;
commit;
