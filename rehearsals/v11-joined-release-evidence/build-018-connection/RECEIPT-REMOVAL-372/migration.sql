-- Additive owner-only terminal receipt removal, no data deletion during installation.
-- Keep minimal retry markers to prevent a deleted submission reappearing.
begin;
do $guard$
begin
 if (select md5(prosrc) from pg_proc where oid='public.sb_v11_own_site_review(uuid,jsonb)'::regprocedure)<>'81c0aaeb2cee0ccd6ab110c968692d4d'
 or (select md5(prosrc) from pg_proc where oid='public.sb_v11_own_site_review_archive(uuid,jsonb)'::regprocedure)<>'f2831b82e6b9516be440d60a000cfda8'
 or (select md5(prosrc) from pg_proc where oid='public.sb_v11_own_site_review_decision(uuid,jsonb)'::regprocedure)<>'8cbf2e0f75a3cad21fbd27056ee69edb'
 or exists(select 1 from pg_trigger where tgrelid='public.sb_v11_own_site_review_receipts'::regclass and not tgisinternal)
 or exists(select 1 from pg_constraint where confrelid='public.sb_v11_own_site_review_receipts'::regclass)
 then raise exception 'Receipt baseline changed';end if;
end $guard$;
create table public.sb_v11_own_site_review_removed(
 owner_id uuid not null references public.sb_profiles(id) on delete cascade,
 receipt_id uuid not null,
 submit_request uuid not null,
 delete_request uuid not null,
 expected_revision bigint not null check(expected_revision between 1 and 9007199254740990),
 primary key(owner_id,receipt_id),
 unique(owner_id,submit_request),
 unique(owner_id,delete_request)
);
alter table public.sb_v11_own_site_review_removed enable row level security;
revoke all on public.sb_v11_own_site_review_removed from public,anon,authenticated,service_role;
create function sb_v11_group_guard.prevent_removed_site_review_replay() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
 -- Both ordinary submit and deletion serialize on this exact owner profile.
 perform 1 from public.sb_profiles where id=new.owner_id for update;
 if exists(select 1 from public.sb_v11_own_site_review_removed where owner_id=new.owner_id and (submit_request=new.request_id or receipt_id=new.id))
 then raise exception 'Removed receipt request' using errcode='23505';end if;
 return new;
end $$;
revoke all on function sb_v11_group_guard.prevent_removed_site_review_replay() from public,anon,authenticated,service_role;
create trigger sb_v11_own_site_review_no_removed_replay before insert on public.sb_v11_own_site_review_receipts for each row execute function sb_v11_group_guard.prevent_removed_site_review_replay();
create function public.sb_v11_own_site_review_remove(p_owner uuid,p_command jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare r public.sb_v11_own_site_review_receipts%rowtype; t public.sb_v11_own_site_review_removed%rowtype; expected bigint; req uuid; rid uuid; uuid_re constant text:='^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$';
begin
 if p_owner is null or jsonb_typeof(p_command) is distinct from 'object' or octet_length(p_command::text)>2000 or (select count(*) from jsonb_object_keys(p_command))<>5 or not(p_command ?& array['action','receiptId','requestId','expectedRevision','confirm']) or p_command->>'action' is distinct from 'own-site-review-remove' or coalesce(p_command->>'receiptId','')!~uuid_re or coalesce(p_command->>'requestId','')!~uuid_re or p_command->'confirm' is distinct from 'true'::jsonb or jsonb_typeof(p_command->'expectedRevision') is distinct from 'number' or coalesce(p_command->>'expectedRevision','')!~'^[1-9][0-9]{0,15}$' then raise exception 'Invalid request' using errcode='22023';end if;
 expected:=(p_command->>'expectedRevision')::bigint;req:=(p_command->>'requestId')::uuid;rid:=(p_command->>'receiptId')::uuid;
 if expected>9007199254740990 then raise exception 'Invalid revision' using errcode='22023';end if;
 perform 1 from public.sb_profiles where id=p_owner and account_status='active' and (role='admin' or admin_level='owner') for update;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 select * into t from public.sb_v11_own_site_review_removed where owner_id=p_owner and (receipt_id=rid or delete_request=req) order by receipt_id limit 1;
 if found then
  if t.receipt_id=rid and t.delete_request=req and t.expected_revision=expected then return jsonb_build_object('ok',true,'removedReceiptId',rid,'memberIntakeEnabled',false);end if;
  raise exception 'Stale request' using errcode='23505';
 end if;
 select * into r from public.sb_v11_own_site_review_receipts where id=rid and owner_id=p_owner for update;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 if not r.archived or r.status not in ('Approved','Declined','Withdrawn') or r.revision<>expected then raise exception 'Archive first or stale receipt' using errcode='23505';end if;
 insert into public.sb_v11_own_site_review_removed(owner_id,receipt_id,submit_request,delete_request,expected_revision) values(p_owner,rid,r.request_id,req,expected);
 delete from public.sb_v11_own_site_review_receipts where owner_id=p_owner and id=rid and revision=expected and archived;
 if not found then raise exception 'Stale receipt' using errcode='23505';end if;
 return jsonb_build_object('ok',true,'removedReceiptId',rid,'memberIntakeEnabled',false);
end $$;
revoke all on function public.sb_v11_own_site_review_remove(uuid,jsonb) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_own_site_review_remove(uuid,jsonb) to service_role;
commit;
