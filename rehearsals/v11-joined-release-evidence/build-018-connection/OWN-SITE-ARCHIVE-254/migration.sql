-- Reversible terminal receipt archive. No removal, no changes to decisions or media.
begin;
alter table public.sb_v11_own_site_review_receipts add column archived boolean not null default false;
alter table public.sb_v11_own_site_review_receipts add column archive_request uuid;
alter table public.sb_v11_own_site_review_receipts add column archived_at timestamptz;
alter table public.sb_v11_own_site_review_receipts add constraint sb_v11_own_site_review_archive_shape check(
 (archived=false and archived_at is null)
 or (archived=true and status in ('Approved','Declined','Withdrawn') and archived_at is not null and archive_request is not null)
);
create or replace function sb_v11_group_guard.own_site_review_view(r public.sb_v11_own_site_review_receipts)
returns jsonb language sql stable security invoker set search_path='' as $$
 select jsonb_build_object('id',r.id,'siteTitle',r.site_title,'channelTitle',r.channel_title,'videoTitle',r.video_title,'status',r.status,'revision',r.revision,'reviewNote',r.review_note,'decidedAt',r.decided_at,'archived',r.archived)
$$;
revoke all on function sb_v11_group_guard.own_site_review_view(public.sb_v11_own_site_review_receipts) from public,anon,authenticated,service_role;
create function public.sb_v11_own_site_review_archive(p_owner uuid,p_command jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare r public.sb_v11_own_site_review_receipts%rowtype;action text;wanted boolean;expected bigint;req uuid;uuid_re constant text:='^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$';
begin
 if p_owner is null or jsonb_typeof(p_command) is distinct from 'object' or octet_length(p_command::text)>2000 or (select count(*) from jsonb_object_keys(p_command))<>5 or not(p_command ?& array['action','receiptId','requestId','expectedRevision','confirm']) or coalesce(p_command->>'receiptId','')!~uuid_re or coalesce(p_command->>'requestId','')!~uuid_re or p_command->'confirm' is distinct from 'true'::jsonb or jsonb_typeof(p_command->'expectedRevision') is distinct from 'number' or coalesce(p_command->>'expectedRevision','')!~'^[1-9][0-9]{0,15}$' then raise exception 'Invalid request' using errcode='22023';end if;
 action:=p_command->>'action';
 if action is null or action not in ('own-site-review-archive','own-site-review-restore') then raise exception 'Invalid action' using errcode='22023';end if;
 wanted:=action='own-site-review-archive';expected:=(p_command->>'expectedRevision')::bigint;req:=(p_command->>'requestId')::uuid;
 perform 1 from public.sb_profiles where id=p_owner and account_status='active' and (role='admin' or admin_level='owner') for update;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 select * into r from public.sb_v11_own_site_review_receipts where id=(p_command->>'receiptId')::uuid and owner_id=p_owner for update;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 if r.status not in ('Approved','Declined','Withdrawn') then raise exception 'Finish or withdraw receipt first' using errcode='23505';end if;
 if r.archived=wanted and r.archive_request=req and r.revision=expected+1 then return jsonb_build_object('ok',true,'receipt',sb_v11_group_guard.own_site_review_view(r),'memberIntakeEnabled',false);end if;
 if r.revision<>expected or r.archived=wanted or r.archive_request=req then raise exception 'Stale request' using errcode='23505';end if;
 update public.sb_v11_own_site_review_receipts set archived=wanted,archived_at=case when wanted then now() else null end,archive_request=req,revision=revision+1 where id=r.id and owner_id=p_owner returning * into r;
 return jsonb_build_object('ok',true,'receipt',sb_v11_group_guard.own_site_review_view(r),'memberIntakeEnabled',false);
end $$;
revoke all on function public.sb_v11_own_site_review_archive(uuid,jsonb) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_own_site_review_archive(uuid,jsonb) to service_role;
commit;
