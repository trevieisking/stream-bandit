-- Explicit one-at-a-time permanent removal of an already archived owner-only terminal receipt.
-- No actual receipt deleted by installation. Retain only scoped opaque retry identifiers.
begin;
create table public.sb_v11_own_site_review_discarded(
 owner_id uuid not null references public.sb_profiles(id) on delete cascade,
 receipt_id uuid not null,
 submit_request uuid not null,
 discard_request uuid not null,
 expected_revision bigint not null check(expected_revision between 1 and 9007199254740990),
 primary key(owner_id,receipt_id),
 unique(owner_id,submit_request),
 unique(owner_id,discard_request)
);
alter table public.sb_v11_own_site_review_discarded enable row level security;
revoke all on public.sb_v11_own_site_review_discarded from public,anon,authenticated,service_role;
create function sb_v11_group_guard.prevent_own_site_review_replay()
returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if TG_TABLE_SCHEMA<>'public' or TG_TABLE_NAME<>'sb_v11_own_site_review_receipts' or TG_OP<>'INSERT' then raise exception 'Invalid trigger scope';end if;
 if exists(select 1 from public.sb_v11_own_site_review_discarded where owner_id=new.owner_id and (submit_request=new.request_id or receipt_id=new.id)) then raise exception 'This submission request was permanently removed; use a new request' using errcode='23505';end if;
 return new;
end $$;
revoke all on function sb_v11_group_guard.prevent_own_site_review_replay() from public,anon,authenticated,service_role;
create trigger sb_v11_own_site_review_prevent_discard_replay before insert on public.sb_v11_own_site_review_receipts for each row execute function sb_v11_group_guard.prevent_own_site_review_replay();
create function public.sb_v11_own_site_review_discard(p_owner uuid,p_command jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare r public.sb_v11_own_site_review_receipts%rowtype;t public.sb_v11_own_site_review_discarded%rowtype;target uuid;req uuid;expected bigint;changed integer;uuid_re constant text:='^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$';
begin
 if p_owner is null or jsonb_typeof(p_command) is distinct from 'object' or octet_length(p_command::text)>2000 or (select count(*) from jsonb_object_keys(p_command))<>6 or not(p_command ?& array['action','receiptId','requestId','expectedRevision','confirm','acknowledgement']) or p_command->>'action' is distinct from 'own-site-review-discard' or coalesce(p_command->>'receiptId','')!~uuid_re or coalesce(p_command->>'requestId','')!~uuid_re or p_command->'confirm' is distinct from 'true'::jsonb or p_command->>'acknowledgement' is distinct from 'PERMANENTLY REMOVE RECEIPT' or jsonb_typeof(p_command->'expectedRevision') is distinct from 'number' or coalesce(p_command->>'expectedRevision','')!~'^[1-9][0-9]{0,15}$' then raise exception 'Invalid request' using errcode='22023';end if;
 target:=(p_command->>'receiptId')::uuid;req:=(p_command->>'requestId')::uuid;expected:=(p_command->>'expectedRevision')::bigint;
 perform 1 from public.sb_profiles where id=p_owner and account_status='active' and (role='admin' or admin_level='owner') for update;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 select * into t from public.sb_v11_own_site_review_discarded where owner_id=p_owner and receipt_id=target;
 if found then
  if t.discard_request=req and t.expected_revision=expected then return jsonb_build_object('ok',true,'removed',true,'receiptId',target,'memberIntakeEnabled',false);end if;
  raise exception 'Receipt is not available' using errcode='42501';
 end if;
 select * into r from public.sb_v11_own_site_review_receipts where owner_id=p_owner and id=target for update;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 if r.archived is not true or r.status not in ('Approved','Declined','Withdrawn') or r.revision<>expected then raise exception 'Archive this exact terminal receipt and refresh before removal' using errcode='23505';end if;
 -- Refuse if a future schema adds dependent rows or delete-side effects. No cascade or bulk removal.
 if exists(select 1 from pg_catalog.pg_constraint where contype='f' and confrelid='public.sb_v11_own_site_review_receipts'::regclass) or exists(select 1 from pg_catalog.pg_trigger where tgrelid='public.sb_v11_own_site_review_receipts'::regclass and not tgisinternal and (tgtype::int & 8)<>0) then raise exception 'Receipt dependencies require a separate review' using errcode='23505';end if;
 insert into public.sb_v11_own_site_review_discarded(owner_id,receipt_id,submit_request,discard_request,expected_revision) values(p_owner,r.id,r.request_id,req,expected);
 delete from only public.sb_v11_own_site_review_receipts where owner_id=p_owner and id=target and revision=expected and archived is true and status in ('Approved','Declined','Withdrawn');
 get diagnostics changed=row_count;
 if changed<>1 then raise exception 'Removal not confirmed' using errcode='23505';end if;
 return jsonb_build_object('ok',true,'removed',true,'receiptId',target,'memberIntakeEnabled',false);
end $$;
revoke all on function public.sb_v11_own_site_review_discard(uuid,jsonb) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_own_site_review_discard(uuid,jsonb) to service_role;
commit;
