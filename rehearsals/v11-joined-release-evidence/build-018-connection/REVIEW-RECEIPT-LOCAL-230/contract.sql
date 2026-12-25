-- FICTIONAL LOCAL CONTRACT ONLY. Never deploy this schema or populate live membership/reviewer grants.
-- Explicit rehearsal activations are independent from existing private draft flags.
create schema review_intake_rehearsal;
create table review_intake_rehearsal.destinations(owner_id uuid,site_id uuid,channel_id uuid,enabled boolean not null,primary key(owner_id,site_id,channel_id));
create table review_intake_rehearsal.members(owner_id uuid,site_id uuid,member_id uuid,enabled boolean not null,primary key(owner_id,site_id,member_id));
create table review_intake_rehearsal.reviewers(owner_id uuid,site_id uuid,channel_id uuid,reviewer_id uuid,enabled boolean not null,primary key(owner_id,site_id,channel_id,reviewer_id));
-- Immutable names and identities are captured at consent, not updated when a site/channel is renamed.
create table review_intake_rehearsal.receipts(
 id uuid primary key,submitter_id uuid not null,owner_id uuid not null,site_id uuid not null,channel_id uuid not null,video_id uuid not null,
 request_id uuid not null,site_name text not null,channel_name text not null,video_title text not null,rights_confirmed boolean not null check(rights_confirmed),
 created_at timestamptz not null default now(),unique(submitter_id,request_id),unique(submitter_id,owner_id,site_id,channel_id,video_id)
);
create table review_intake_rehearsal.decisions(receipt_id uuid primary key references review_intake_rehearsal.receipts(id),status text not null check(status in ('Pending','Approved','Declined','Withdrawn')),revision bigint not null default 0,decided_by uuid);
create function review_intake_rehearsal.immutable_receipt() returns trigger language plpgsql set search_path='' as $$begin raise exception 'Historical receipt immutable' using errcode='23514';end;$$;
create trigger immutable_receipt before update or delete on review_intake_rehearsal.receipts for each row execute function review_intake_rehearsal.immutable_receipt();
-- Draft opt-in, actual rehearsal activation and current exact ownership must all agree.
create function review_intake_rehearsal.destination_open(o uuid,s uuid,c uuid) returns boolean language sql stable set search_path='' as $$
 select exists(select 1 from review_intake_rehearsal.destinations d join public.sb_profiles p on p.id=d.owner_id and p.account_status='active'
 join public.sb_site_pages site on site.id=d.site_id and site.owner_id=d.owner_id and site.page_type='v11_account_draft' and site.status='draft'
 join public.sb_channels ch on ch.id=d.channel_id and ch.owner_id=d.owner_id
 join public.sb_v11_review_destination_drafts cd on cd.owner_id=d.owner_id and cd.channel_id=d.channel_id and cd.accept_private_intent
 join public.sb_v11_review_site_bindings sd on sd.owner_id=d.owner_id and sd.site_id=d.site_id and sd.channel_id=d.channel_id and sd.bind_intent
 where d.owner_id=o and d.site_id=s and d.channel_id=c and d.enabled)
$$;
create function review_intake_rehearsal.member_current(o uuid,s uuid,m uuid) returns boolean language sql stable set search_path='' as $$
 select exists(select 1 from review_intake_rehearsal.members x join public.sb_profiles p on p.id=x.member_id and p.account_status='active'
 where x.owner_id=o and x.site_id=s and x.member_id=m and x.enabled)
$$;
create function review_intake_rehearsal.video_private(m uuid,v uuid) returns boolean language sql stable set search_path='' as $$
 select exists(select 1 from public.sb_movies x where x.id=v and x.owner_id=m and x.status='draft' and x.source_type='mux' and '__sb_v11_owner_upload_v1'=any(x.tags) and not('__sb_v11_private_removed_v1'=any(x.tags)))
$$;
create function review_intake_rehearsal.submit(a uuid,o uuid,s uuid,c uuid,v uuid,req uuid,rid uuid,rights boolean,consent boolean)
 returns uuid language plpgsql security definer set search_path='' as $$
declare existing review_intake_rehearsal.receipts%rowtype; sn text; cn text; vt text;
begin
 if a is null or o is null or s is null or c is null or v is null or req is null or rid is null or rights is not true or consent is not true or not exists(select 1 from public.sb_profiles p where p.id=a and p.account_status='active') then raise exception 'Denied' using errcode='42501';end if;
 -- An exact retry returns only the submitter's own historical receipt; never creates a new grant.
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(a::text,47));
 select * into existing from review_intake_rehearsal.receipts r where r.submitter_id=a and r.request_id=req;
 if found then
  if (existing.owner_id,existing.site_id,existing.channel_id,existing.video_id) is distinct from (o,s,c,v) then raise exception 'Request destination differs' using errcode='23505';end if;return existing.id;
 end if;
 if a=o or not review_intake_rehearsal.destination_open(o,s,c) or not review_intake_rehearsal.member_current(o,s,a) or not review_intake_rehearsal.video_private(a,v) or not exists(select 1 from public.sb_profiles p where p.id=a and p.can_submit is true) then raise exception 'Denied' using errcode='42501';end if;
 select coalesce(nullif(pg_catalog.btrim(settings_json#>>'{design,title}'),''),title) into sn from public.sb_site_pages where id=s and owner_id=o;
 select name into cn from public.sb_channels where id=c and owner_id=o;
 select title into vt from public.sb_movies where id=v and owner_id=a;
 if sn is null or cn is null or vt is null or char_length(sn) not between 1 and 200 or char_length(cn) not between 1 and 200 or char_length(vt) not between 1 and 240 then raise exception 'Invalid snapshot' using errcode='22023';end if;
 insert into review_intake_rehearsal.receipts(id,submitter_id,owner_id,site_id,channel_id,video_id,request_id,site_name,channel_name,video_title,rights_confirmed) values(rid,a,o,s,c,v,req,sn,cn,vt,true);
 insert into review_intake_rehearsal.decisions(receipt_id,status) values(rid,'Pending');
 return rid;
end;$$;
-- Fresh review access only, no signing or stream URLs. Never infer review power from membership alone.
create function review_intake_rehearsal.can_review(a uuid,rid uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from review_intake_rehearsal.receipts r join review_intake_rehearsal.decisions x on x.receipt_id=r.id join public.sb_profiles p on p.id=a and p.account_status='active'
 where r.id=rid and x.status='Pending' and review_intake_rehearsal.destination_open(r.owner_id,r.site_id,r.channel_id)
 and review_intake_rehearsal.member_current(r.owner_id,r.site_id,r.submitter_id) and review_intake_rehearsal.video_private(r.submitter_id,r.video_id)
 and exists(select 1 from public.sb_profiles sp where sp.id=r.submitter_id and sp.account_status='active' and sp.can_submit is true)
 and (a=r.owner_id or (review_intake_rehearsal.member_current(r.owner_id,r.site_id,a) and exists(select 1 from review_intake_rehearsal.reviewers g where g.owner_id=r.owner_id and g.site_id=r.site_id and g.channel_id=r.channel_id and g.reviewer_id=a and g.enabled))))
$$;
-- Historical receipt metadata only, for original active parties. No source or current entitlement implied.
create function review_intake_rehearsal.history(a uuid,rid uuid) returns jsonb language sql stable security definer set search_path='' as $$
 select pg_catalog.jsonb_build_object('id',r.id,'siteId',r.site_id,'channelId',r.channel_id,'siteName',r.site_name,'channelName',r.channel_name,'videoTitle',r.video_title,'status',d.status,'revision',d.revision)
 from review_intake_rehearsal.receipts r join review_intake_rehearsal.decisions d on d.receipt_id=r.id join public.sb_profiles p on p.id=a and p.account_status='active' where r.id=rid and a in (r.submitter_id,r.owner_id)
$$;
create function review_intake_rehearsal.decide(a uuid,rid uuid,expected bigint,action text) returns boolean language plpgsql security definer set search_path='' as $$
declare r review_intake_rehearsal.receipts%rowtype; d review_intake_rehearsal.decisions%rowtype; new_status text;
begin
 if a is null or rid is null or expected is null or action is null or action not in ('approve','decline','withdraw') then return false;end if;
 select * into r from review_intake_rehearsal.receipts where id=rid;if not found then return false;end if;
 select * into d from review_intake_rehearsal.decisions where receipt_id=rid for update;
 if not found or d.revision<>expected or d.status='Withdrawn' then return false;end if;
 if action='withdraw' then
  if a<>r.submitter_id or not exists(select 1 from public.sb_profiles p where p.id=a and p.account_status='active') then return false;end if;new_status:='Withdrawn';
 else
  if d.status<>'Pending' or not review_intake_rehearsal.can_review(a,rid) then return false;end if;new_status:=case when action='approve' then 'Approved' else 'Declined' end;
 end if;
 update review_intake_rehearsal.decisions set status=new_status,revision=revision+1,decided_by=a where receipt_id=rid;
 return true;
end;$$;
-- All helpers and fixture tables are private. Only service-role stand-in operations can be called.
revoke all on schema review_intake_rehearsal from public,anon,authenticated,service_role;
grant usage on schema review_intake_rehearsal to service_role;
revoke all on all tables in schema review_intake_rehearsal from public,anon,authenticated,service_role;
revoke all on all functions in schema review_intake_rehearsal from public,anon,authenticated,service_role;
grant execute on function review_intake_rehearsal.submit(uuid,uuid,uuid,uuid,uuid,uuid,uuid,boolean,boolean),review_intake_rehearsal.can_review(uuid,uuid),review_intake_rehearsal.history(uuid,uuid),review_intake_rehearsal.decide(uuid,uuid,bigint,text) to service_role;
