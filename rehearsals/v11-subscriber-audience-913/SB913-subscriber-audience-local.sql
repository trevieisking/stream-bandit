-- Local private creator audience intent candidate only. No actual publication, entitlement, payment, or access change.
-- Do not extend legacy sb_movies.v11_visibility_intent ('private','public') or change its callers.
begin;
create schema sb_v11_subscriber_audience913;
revoke all on schema sb_v11_subscriber_audience913 from public,anon,authenticated,service_role;
create table sb_v11_subscriber_audience913.intent(
 video_id uuid primary key references public.sb_movies(id) on delete cascade,
 owner_id uuid not null references public.sb_profiles(id) on delete cascade,
 video_revision timestamptz not null,
 source_digest text not null check(source_digest~'^[a-f0-9]{64}$'),
 revision bigint not null check(revision>0 and revision<9007199254740990),
 subscriber_only_requested boolean not null,
 last_request uuid not null,last_digest text not null check(last_digest~'^[a-f0-9]{64}$'),
 unique(owner_id,last_request)
);
alter table sb_v11_subscriber_audience913.intent enable row level security;
revoke all on sb_v11_subscriber_audience913.intent from public,anon,authenticated,service_role;
create function sb_v11_subscriber_audience913.command(p_action text,p_video uuid,p_video_revision timestamptz,p_expected bigint,p_request uuid,p_requested boolean,p_confirm boolean)
returns jsonb language plpgsql security definer set search_path='' as $fn$
declare a uuid:=auth.uid(); base jsonb;m public.sb_movies%rowtype;r sb_v11_subscriber_audience913.intent%rowtype;fingerprint text;digest text;has_record boolean;fresh boolean;eligible boolean;changed boolean:=false;
begin
 if p_action is null or p_action not in ('read','save') or p_video is null or p_video_revision is null or not pg_catalog.isfinite(p_video_revision) then raise exception 'Invalid request' using errcode='22023';end if;
 if p_action='read' then
  if p_expected is not null or p_request is not null or p_requested is not null or p_confirm is distinct from false then raise exception 'Invalid request' using errcode='22023';end if;
 else
  if p_expected is null or p_expected<0 or p_expected>=9007199254740989 or p_request is null or p_requested is null or p_confirm is distinct from true then raise exception 'Invalid request' using errcode='22023';end if;
 end if;
 -- Reuse the exact existing owner-only, current-session, private Mux draft gate. Read acquires row locks.
 base:=sb_v11_video_privacy799.command('read',p_video,p_video_revision,null,null,null,null,null,false);
 if a is null or base->>'ok' is distinct from 'true' or base->>'actualAudience' is distinct from 'private' or (base->>'id')::uuid is distinct from p_video then raise exception 'Denied' using errcode='42501';end if;
 select * into m from public.sb_movies where id=p_video and owner_id=a and updated_at=p_video_revision for share;
 if not found then raise exception 'Video changed' using errcode='23505';end if;
 eligible:=base->>'audience'='private';
 fingerprint:=pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(jsonb_build_array(m.id,m.owner_id,m.source_type,m.video_url,m.mux_playback_url,m.v11_visibility_intent)::text,'UTF8')),'hex');
 if p_action='save' then perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(a::text,913));end if;
 select * into r from sb_v11_subscriber_audience913.intent x where x.video_id=p_video and x.owner_id=a;
 has_record:=found;fresh:=has_record and r.source_digest=fingerprint and r.video_revision=m.updated_at;
 if p_action='save' then
  if p_requested and not eligible then raise exception 'Choose Private before planning subscriber access' using errcode='22023';end if;
  digest:=pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(jsonb_build_array(p_video,p_video_revision,p_expected,p_request,p_requested,fingerprint)::text,'UTF8')),'hex');
  if has_record and r.last_request=p_request then
   if not fresh or r.last_digest<>digest then raise exception 'Request changed' using errcode='23505';end if;
  else
   if coalesce(r.revision,0)<>p_expected then raise exception 'Settings changed' using errcode='23505';end if;
   if exists(select 1 from sb_v11_subscriber_audience913.intent x where x.owner_id=a and x.last_request=p_request) then raise exception 'Request changed' using errcode='23505';end if;
   if has_record then
    update sb_v11_subscriber_audience913.intent x set video_revision=m.updated_at,source_digest=fingerprint,revision=x.revision+1,subscriber_only_requested=p_requested,last_request=p_request,last_digest=digest where x.video_id=p_video and x.owner_id=a returning * into r;
   else
    insert into sb_v11_subscriber_audience913.intent values(p_video,a,m.updated_at,fingerprint,1,p_requested,p_request,digest) returning * into r;
   end if;
   has_record:=true;fresh:=true;changed:=true;
  end if;
 end if;
 return jsonb_build_object('ok',true,'id',p_video,'videoRevision',m.updated_at,'revision',coalesce(r.revision,0),'existingAudience',base->>'audience','eligible',eligible,'needsReview',has_record and not fresh,'subscriberOnlyRequested',case when fresh and eligible then r.subscriber_only_requested else false end,'actualAudience','private','subscriberAccessEnabled',false,'changed',changed);
end $fn$;
revoke all on function sb_v11_subscriber_audience913.command(text,uuid,timestamptz,bigint,uuid,boolean,boolean) from public,anon,authenticated,service_role;
grant usage on schema sb_v11_subscriber_audience913 to authenticated;
grant execute on function sb_v11_subscriber_audience913.command(text,uuid,timestamptz,bigint,uuid,boolean,boolean) to authenticated;
create function public.sb_v11_private_subscriber_audience913(p_action text,p_video uuid,p_video_revision timestamptz,p_expected bigint,p_request uuid,p_requested boolean,p_confirm boolean) returns jsonb
language sql security invoker set search_path='' as $wrap$
 select sb_v11_subscriber_audience913.command(p_action,p_video,p_video_revision,p_expected,p_request,p_requested,p_confirm)
$wrap$;
revoke all on function public.sb_v11_private_subscriber_audience913(text,uuid,timestamptz,bigint,uuid,boolean,boolean) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_private_subscriber_audience913(text,uuid,timestamptz,bigint,uuid,boolean,boolean) to authenticated;
commit;
