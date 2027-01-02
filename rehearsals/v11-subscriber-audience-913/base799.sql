-- Additive private requested permissions only. No actual sharing, visitor comments, embeds or downloads.
begin;
create schema sb_v11_video_privacy799;
revoke all on schema sb_v11_video_privacy799 from public,anon,authenticated,service_role;
create table sb_v11_video_privacy799.intent(
 video_id uuid primary key references public.sb_movies(id) on delete cascade,
 owner_id uuid not null references public.sb_profiles(id) on delete cascade,
 video_revision timestamptz not null,
 source_digest text not null check(source_digest~'^[a-f0-9]{64}$'),
 revision bigint not null check(revision>0 and revision<9007199254740990),
 comments_requested boolean not null,share_requested boolean not null,embed_requested boolean not null,
 last_request uuid not null,last_digest text not null check(last_digest~'^[a-f0-9]{64}$'),
 unique(owner_id,last_request)
);
alter table sb_v11_video_privacy799.intent enable row level security;
revoke all on sb_v11_video_privacy799.intent from public,anon,authenticated,service_role;
create function sb_v11_video_privacy799.command(p_action text,p_video uuid,p_video_revision timestamptz,p_expected bigint,p_request uuid,p_comments boolean,p_share boolean,p_embed boolean,p_confirm boolean) returns jsonb
language plpgsql security definer set search_path='' as $fn$
declare a uuid:=auth.uid(); j jsonb:=auth.jwt(); sid uuid; t timestamptz:=clock_timestamp(); m public.sb_movies%rowtype; r sb_v11_video_privacy799.intent%rowtype; fingerprint text; digest text; has_record boolean; fresh boolean; changed boolean:=false;
begin
 if a is null or j->>'role' is distinct from 'authenticated' or j->>'is_anonymous' is distinct from 'false' or coalesce(j->>'session_id','')!~'^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$' or public.sb_is_owner() is distinct from true
 then raise exception 'Denied' using errcode='42501'; end if;
 sid:=(j->>'session_id')::uuid;
 perform 1 from auth.users u where u.id=a and u.deleted_at is null and not u.is_anonymous and u.email_confirmed_at is not null and lower(u.email)=lower(j->>'email') and (u.banned_until is null or u.banned_until<=t) for share;
 if not found then raise exception 'Denied' using errcode='42501'; end if;
 perform 1 from auth.sessions s where s.id=sid and s.user_id=a and (s.not_after is null or s.not_after>t) for share;
 if not found then raise exception 'Denied' using errcode='42501'; end if;
 perform 1 from public.sb_profiles p where p.id=a and p.account_status='active' and public.sb_is_owner() for share;
 if not found then raise exception 'Denied' using errcode='42501'; end if;
 if p_video is null or p_video_revision is null or not pg_catalog.isfinite(p_video_revision) or p_action is null or p_action not in ('read','save') then raise exception 'Invalid request' using errcode='22023';end if;
 if p_action='read' then
  if p_expected is not null or p_request is not null or p_comments is not null or p_share is not null or p_embed is not null or p_confirm is distinct from false then raise exception 'Invalid request' using errcode='22023';end if;
 else
  if p_expected is null or p_expected<0 or p_expected>=9007199254740989 or p_request is null or p_comments is null or p_share is null or p_embed is null or p_confirm is distinct from true then raise exception 'Invalid request' using errcode='22023';end if;
 end if;
 -- The exact pre-existing pilot owner-only Mux draft scope. No provider contact and no source URL returned.
 select * into m from public.sb_movies x where x.id=p_video and x.owner_id=a and x.status='draft' and x.source_type='mux'
  and '__sb_v11_owner_upload_v1'=any(x.tags) and not ('__sb_v11_private_removed_v1'=any(x.tags))
  and x.video_url=x.mux_playback_url and x.video_url~'^https://stream[.]mux[.]com/[A-Za-z0-9_-]{5,128}[.]m3u8$' for share;
 if not found then raise exception 'Unavailable' using errcode='42501';end if;
 if m.updated_at is distinct from p_video_revision then raise exception 'Video changed' using errcode='23505';end if;
 fingerprint:=pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(jsonb_build_array(m.id,m.owner_id,m.source_type,m.video_url,m.mux_playback_url)::text,'UTF8')),'hex');
 if p_action='save' then perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(a::text,799));end if;
 select * into r from sb_v11_video_privacy799.intent x where x.video_id=p_video and x.owner_id=a;
 has_record:=found;
 fresh:=has_record and r.source_digest=fingerprint and r.video_revision=m.updated_at;
 if p_action='save' then
  digest:=pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(jsonb_build_array(p_video,p_video_revision,p_expected,p_request,p_comments,p_share,p_embed,fingerprint)::text,'UTF8')),'hex');
  if has_record and r.last_request=p_request then
   if not fresh or r.last_digest<>digest then raise exception 'Request changed' using errcode='23505';end if;
  else
   if coalesce(r.revision,0)<>p_expected then raise exception 'Settings changed' using errcode='23505';end if;
   if exists(select 1 from sb_v11_video_privacy799.intent x where x.owner_id=a and x.last_request=p_request) then raise exception 'Request changed' using errcode='23505';end if;
   if has_record then
    update sb_v11_video_privacy799.intent x set video_revision=m.updated_at,source_digest=fingerprint,revision=x.revision+1,comments_requested=p_comments,share_requested=p_share,embed_requested=p_embed,last_request=p_request,last_digest=digest where x.video_id=p_video and x.owner_id=a returning * into r;
   else
    insert into sb_v11_video_privacy799.intent values(p_video,a,m.updated_at,fingerprint,1,p_comments,p_share,p_embed,p_request,digest) returning * into r;
   end if;
   has_record:=true;fresh:=true;changed:=true;
  end if;
 end if;
 return jsonb_build_object('ok',true,'id',p_video,'videoRevision',m.updated_at,'revision',coalesce(r.revision,0),'audience',case when m.v11_visibility_intent='public' then 'public' else 'private' end,'needsReview',has_record and not fresh,'comments',case when fresh then r.comments_requested else false end,'share',case when fresh then r.share_requested else false end,'embed',case when fresh then r.embed_requested else false end,'actualAudience','private','actualComments',false,'actualShare',false,'actualEmbed',false,'changed',changed);
end $fn$;
revoke all on function sb_v11_video_privacy799.command(text,uuid,timestamptz,bigint,uuid,boolean,boolean,boolean,boolean) from public,anon,authenticated,service_role;
grant usage on schema sb_v11_video_privacy799 to authenticated;
grant execute on function sb_v11_video_privacy799.command(text,uuid,timestamptz,bigint,uuid,boolean,boolean,boolean,boolean) to authenticated;
create function public.sb_v11_private_upload_permissions799(p_action text,p_video uuid,p_video_revision timestamptz,p_expected bigint,p_request uuid,p_comments boolean,p_share boolean,p_embed boolean,p_confirm boolean) returns jsonb
language sql security invoker set search_path='' as $wrap$
 select sb_v11_video_privacy799.command(p_action,p_video,p_video_revision,p_expected,p_request,p_comments,p_share,p_embed,p_confirm)
$wrap$;
revoke all on function public.sb_v11_private_upload_permissions799(text,uuid,timestamptz,bigint,uuid,boolean,boolean,boolean,boolean) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_private_upload_permissions799(text,uuid,timestamptz,bigint,uuid,boolean,boolean,boolean,boolean) to authenticated;
commit;
