CREATE OR REPLACE FUNCTION sb_v11_group_guard.own_site_review_view(r sb_v11_own_site_review_receipts)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
 select jsonb_build_object('id',r.id,'siteTitle',r.site_title,'channelTitle',r.channel_title,'videoTitle',r.video_title,'status',r.status,'revision',r.revision,'reviewNote',r.review_note,'decidedAt',r.decided_at,'archived',r.archived)
$function$
;

CREATE OR REPLACE FUNCTION public.sb_v11_own_site_review(p_owner uuid, p_command jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare r public.sb_v11_own_site_review_receipts%rowtype; m record; c text; s text; cr bigint; sr bigint; src text; mode text; req uuid; g uuid; st uuid; v uuid; expected bigint; n bigint; result jsonb; uuid_re constant text:='^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$';
begin
 if p_owner is null or jsonb_typeof(p_command) is distinct from 'object' or octet_length(p_command::text)>5000 then raise exception 'Invalid request' using errcode='22023';end if;
 mode:=p_command->>'action';
 perform 1 from public.sb_profiles where id=p_owner and account_status='active' and (role='admin' or admin_level='owner') for update;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 if mode='own-site-review-list' then
  if (select count(*) from jsonb_object_keys(p_command))<>1 then raise exception 'Invalid request' using errcode='22023';end if;
  select count(*),coalesce(jsonb_agg(sb_v11_group_guard.own_site_review_view(x) order by x.created_at desc,x.id),'[]'::jsonb) into n,result from public.sb_v11_own_site_review_receipts x where x.owner_id=p_owner;
  if n>50 then raise exception 'Review limit' using errcode='22023';end if;
  return jsonb_build_object('ok',true,'receipts',result,'memberIntakeEnabled',false);
 end if;
 if coalesce(p_command->>'requestId','')!~uuid_re then raise exception 'Invalid request' using errcode='22023';end if;
 req:=(p_command->>'requestId')::uuid;
 if mode='own-site-review-withdraw' then
  if (select count(*) from jsonb_object_keys(p_command))<>5 or not (p_command ?& array['action','requestId','receiptId','expectedRevision','confirm'])
    or coalesce(p_command->>'receiptId','')!~uuid_re or jsonb_typeof(p_command->'expectedRevision') is distinct from 'number' or coalesce(p_command->>'expectedRevision','')!~'^[1-9][0-9]{0,15}$' or p_command->'confirm' is distinct from 'true'::jsonb then raise exception 'Invalid request' using errcode='22023';end if;
  expected:=(p_command->>'expectedRevision')::bigint;
  select * into r from public.sb_v11_own_site_review_receipts x where x.owner_id=p_owner and x.id=(p_command->>'receiptId')::uuid for update;
  if not found then raise exception 'Denied' using errcode='42501';end if;
  if r.status='Withdrawn' and r.last_request=req and r.revision=expected+1 then return jsonb_build_object('ok',true,'receipt',sb_v11_group_guard.own_site_review_view(r),'memberIntakeEnabled',false);end if;
  if r.status<>'Pending' or r.revision<>expected then raise exception 'Stale receipt' using errcode='23505';end if;
  update public.sb_v11_own_site_review_receipts set status='Withdrawn',revision=revision+1,last_request=req where id=r.id and owner_id=p_owner returning * into r;
  return jsonb_build_object('ok',true,'receipt',sb_v11_group_guard.own_site_review_view(r),'memberIntakeEnabled',false);
 end if;
 if mode is distinct from 'own-site-review-submit' or (select count(*) from jsonb_object_keys(p_command))<>11 or not(p_command ?& array['action','requestId','channelId','siteId','videoId','channelRevision','siteRevision','channelTitle','siteTitle','videoTitle','confirm'])
  or coalesce(p_command->>'channelId','')!~uuid_re or coalesce(p_command->>'siteId','')!~uuid_re or coalesce(p_command->>'videoId','')!~uuid_re
  or jsonb_typeof(p_command->'channelRevision') is distinct from 'number' or jsonb_typeof(p_command->'siteRevision') is distinct from 'number'
  or coalesce(p_command->>'channelRevision','')!~'^[1-9][0-9]{0,15}$' or coalesce(p_command->>'siteRevision','')!~'^[1-9][0-9]{0,15}$' or p_command->'confirm' is distinct from 'true'::jsonb
  or jsonb_typeof(p_command->'siteTitle') is distinct from 'string' or jsonb_typeof(p_command->'channelTitle') is distinct from 'string' or jsonb_typeof(p_command->'videoTitle') is distinct from 'string' then raise exception 'Invalid request' using errcode='22023';end if;
 st:=(p_command->>'siteId')::uuid;g:=(p_command->>'channelId')::uuid;v:=(p_command->>'videoId')::uuid;
 -- Exact retries return the existing historical receipt, never resend or retarget.
 select * into r from public.sb_v11_own_site_review_receipts x where x.owner_id=p_owner and x.request_id=req;
 if found then
  if r.site_id<>st or r.channel_id<>g or r.video_id<>v or r.site_title is distinct from p_command->>'siteTitle' or r.channel_title is distinct from p_command->>'channelTitle' or r.video_title is distinct from p_command->>'videoTitle' or r.site_revision<>(p_command->>'siteRevision')::bigint or r.channel_revision<>(p_command->>'channelRevision')::bigint then raise exception 'Request conflict' using errcode='23505';end if;
  return jsonb_build_object('ok',true,'receipt',sb_v11_group_guard.own_site_review_view(r),'memberIntakeEnabled',false);
 end if;
 -- Use the same owner/profile, movie then channel lock order as the existing private queue.
 select title,source_type,video_url,mux_playback_url,duration_seconds into m from public.sb_movies where id=v and owner_id=p_owner and status='draft' and source_type='mux' and tags @> array['__sb_v11_owner_upload_v1']::text[] and not tags @> array['__sb_v11_private_removed_v1']::text[] and video_url=mux_playback_url and video_url~'^https://stream[.]mux[.]com/[A-Za-z0-9_-]{5,128}[.]m3u8$' for update;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 select name into c from public.sb_channels where id=g and owner_id=p_owner for update;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 select coalesce(nullif(btrim(settings_json#>>'{design,title}'),''),nullif(btrim(title),''),'Private website') into s from public.sb_site_pages where id=st and owner_id=p_owner and page_type='v11_account_draft' and status='draft' and jsonb_typeof(settings_json)='object' for update;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 select revision into cr from public.sb_v11_review_destination_drafts where owner_id=p_owner and channel_id=g and accept_private_intent is true for share;
 if not found then raise exception 'Channel not prepared' using errcode='42501';end if;
 select revision into sr from public.sb_v11_review_site_bindings where owner_id=p_owner and channel_id=g and site_id=st and bind_intent is true for share;
 if not found then raise exception 'Website not prepared' using errcode='42501';end if;
 if cr<>(p_command->>'channelRevision')::bigint or sr<>(p_command->>'siteRevision')::bigint or c is distinct from p_command->>'channelTitle' or s is distinct from p_command->>'siteTitle' or m.title is distinct from p_command->>'videoTitle' then raise exception 'Destination changed' using errcode='23505';end if;
 if char_length(c) not between 1 and 200 or char_length(s) not between 1 and 200 or char_length(m.title) not between 1 and 240 or c~'[[:cntrl:]]' or s~'[[:cntrl:]]' or m.title~'[[:cntrl:]]' then raise exception 'Invalid names' using errcode='22023';end if;
 src:=sb_v11_group_guard.release_source_version(m.source_type,m.video_url,m.mux_playback_url,m.duration_seconds);
 if src is null then raise exception 'Source unavailable' using errcode='42501';end if;
 if (select count(*) from public.sb_v11_own_site_review_receipts where owner_id=p_owner)>=50 then raise exception 'Review limit' using errcode='23505';end if;
 insert into public.sb_v11_own_site_review_receipts(owner_id,site_id,channel_id,video_id,site_title,channel_title,video_title,source_version,channel_revision,site_revision,request_id) values(p_owner,st,g,v,s,c,m.title,src,cr,sr,req) returning * into r;
 return jsonb_build_object('ok',true,'receipt',sb_v11_group_guard.own_site_review_view(r),'memberIntakeEnabled',false);
end $function$
;

CREATE OR REPLACE FUNCTION public.sb_v11_own_site_review_archive(p_owner uuid, p_command jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
end $function$
;

CREATE OR REPLACE FUNCTION public.sb_v11_own_site_review_decision(p_owner uuid, p_command jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
end $function$
;

