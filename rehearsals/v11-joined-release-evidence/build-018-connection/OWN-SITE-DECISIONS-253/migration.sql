-- Extend the exact owner-only website receipt with a private decision, not a release.
begin;
alter table public.sb_v11_own_site_review_receipts add column review_note text not null default '' check(char_length(review_note)<=300);
alter table public.sb_v11_own_site_review_receipts add column decided_at timestamptz;
alter table public.sb_v11_own_site_review_receipts add constraint sb_v11_own_site_review_decision_shape check(
 (status in ('Pending','Withdrawn') and decided_at is null and review_note='')
 or (status in ('Approved','Declined') and decided_at is not null and last_request is not null and revision>=2)
);
-- New validated shape replaces only the old narrower check; no row changes.
alter table public.sb_v11_own_site_review_receipts drop constraint sb_v11_own_site_review_receipts_status_check;
create or replace function sb_v11_group_guard.own_site_review_view(r public.sb_v11_own_site_review_receipts)
returns jsonb language sql stable security invoker set search_path='' as $$
 select jsonb_build_object('id',r.id,'siteTitle',r.site_title,'channelTitle',r.channel_title,'videoTitle',r.video_title,'status',r.status,'revision',r.revision,'reviewNote',r.review_note,'decidedAt',r.decided_at)
$$;
revoke all on function sb_v11_group_guard.own_site_review_view(public.sb_v11_own_site_review_receipts) from public,anon,authenticated,service_role;
-- The public RPC locks the current owner profile first; this helper locks exact source and destination.
create function sb_v11_group_guard.own_site_review_ready(r public.sb_v11_own_site_review_receipts)
returns text language plpgsql security invoker set search_path='' as $$
declare m record;c text;s text;cr bigint;sr bigint;
begin
 if r.status<>'Pending' then return 'not-pending';end if;
 select title,source_type,video_url,mux_playback_url,duration_seconds into m from public.sb_movies where id=r.video_id and owner_id=r.owner_id and status='draft' and source_type='mux' and tags @> array['__sb_v11_owner_upload_v1']::text[] and not tags @> array['__sb_v11_private_removed_v1']::text[] and video_url=mux_playback_url and video_url~'^https://stream[.]mux[.]com/[A-Za-z0-9_-]{5,128}[.]m3u8$' for share;
 if not found then return 'source-unavailable';end if;
 if sb_v11_group_guard.release_source_version(m.source_type,m.video_url,m.mux_playback_url,m.duration_seconds) is distinct from r.source_version or m.title is distinct from r.video_title then return 'source-changed';end if;
 select name into c from public.sb_channels where id=r.channel_id and owner_id=r.owner_id for share;
 if not found or c is distinct from r.channel_title then return 'destination-changed';end if;
 select coalesce(nullif(btrim(settings_json#>>'{design,title}'),''),nullif(btrim(title),''),'Private website') into s from public.sb_site_pages where id=r.site_id and owner_id=r.owner_id and page_type='v11_account_draft' and status='draft' and jsonb_typeof(settings_json)='object' for share;
 if not found or s is distinct from r.site_title then return 'destination-changed';end if;
 select revision into cr from public.sb_v11_review_destination_drafts where owner_id=r.owner_id and channel_id=r.channel_id and accept_private_intent is true for share;
 if not found or cr<>r.channel_revision then return 'destination-changed';end if;
 select revision into sr from public.sb_v11_review_site_bindings where owner_id=r.owner_id and channel_id=r.channel_id and site_id=r.site_id and bind_intent is true for share;
 if not found or sr<>r.site_revision then return 'destination-changed';end if;
 return 'ready';
end $$;
revoke all on function sb_v11_group_guard.own_site_review_ready(public.sb_v11_own_site_review_receipts) from public,anon,authenticated,service_role;
create function public.sb_v11_own_site_review_decision(p_owner uuid,p_command jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare r public.sb_v11_own_site_review_receipts%rowtype;mode text;req uuid;expected bigint;wanted text;ready text;note text;uuid_re constant text:='^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$';
begin
 if p_owner is null or jsonb_typeof(p_command) is distinct from 'object' or octet_length(p_command::text)>3000 or coalesce(p_command->>'receiptId','')!~uuid_re then raise exception 'Invalid request' using errcode='22023';end if;
 mode:=p_command->>'action';
 if mode='own-site-review-decision-check' then
  if (select count(*) from jsonb_object_keys(p_command))<>2 then raise exception 'Invalid request' using errcode='22023';end if;
 elsif mode in ('own-site-review-approve','own-site-review-decline') then
  if (select count(*) from jsonb_object_keys(p_command))<>6 or not(p_command ?& array['action','receiptId','requestId','expectedRevision','confirm','note']) or coalesce(p_command->>'requestId','')!~uuid_re or p_command->'confirm' is distinct from 'true'::jsonb or jsonb_typeof(p_command->'expectedRevision') is distinct from 'number' or coalesce(p_command->>'expectedRevision','')!~'^[1-9][0-9]{0,15}$' or jsonb_typeof(p_command->'note') is distinct from 'string' or char_length(p_command->>'note')>300 then raise exception 'Invalid request' using errcode='22023';end if;
 else raise exception 'Invalid decision' using errcode='22023';end if;
 perform 1 from public.sb_profiles where id=p_owner and account_status='active' and (role='admin' or admin_level='owner') for update;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 select * into r from public.sb_v11_own_site_review_receipts where id=(p_command->>'receiptId')::uuid and owner_id=p_owner for update;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 if mode='own-site-review-decision-check' then
  ready:=sb_v11_group_guard.own_site_review_ready(r);
  return jsonb_build_object('ok',true,'receipt',sb_v11_group_guard.own_site_review_view(r),'readiness',ready,'memberIntakeEnabled',false,'publicAccessEnabled',false);
 end if;
 req:=(p_command->>'requestId')::uuid;expected:=(p_command->>'expectedRevision')::bigint;note:=p_command->>'note';wanted:=case when mode='own-site-review-approve' then 'Approved' else 'Declined' end;
 -- Exact replay of an already-saved decision returns the historical decision, never grants access.
 if r.status=wanted and r.last_request=req and r.revision=expected+1 and r.review_note=note then return jsonb_build_object('ok',true,'receipt',sb_v11_group_guard.own_site_review_view(r),'memberIntakeEnabled',false,'publicAccessEnabled',false);end if;
 if r.status<>'Pending' or r.revision<>expected then raise exception 'Stale decision' using errcode='23505';end if;
 if wanted='Approved' and sb_v11_group_guard.own_site_review_ready(r)<>'ready' then raise exception 'Recheck destination or source' using errcode='23505';end if;
 -- A negative decision is allowed for an unavailable source; only private metadata changes.
 update public.sb_v11_own_site_review_receipts set status=wanted,review_note=note,decided_at=now(),revision=revision+1,last_request=req where id=r.id and owner_id=p_owner returning * into r;
 return jsonb_build_object('ok',true,'receipt',sb_v11_group_guard.own_site_review_view(r),'memberIntakeEnabled',false,'publicAccessEnabled',false);
end $$;
revoke all on function public.sb_v11_own_site_review_decision(uuid,jsonb) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_own_site_review_decision(uuid,jsonb) to service_role;
commit;
