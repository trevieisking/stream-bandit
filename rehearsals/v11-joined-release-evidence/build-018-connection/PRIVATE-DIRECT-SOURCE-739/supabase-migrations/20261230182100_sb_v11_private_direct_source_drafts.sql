-- SB739: private direct HTTPS source metadata only; browser opens on explicit selection. No provider access or server fetch.
-- This migration adds no provider network, publish, account, or role activation.
begin;
create schema sb_v11_direct_private;
revoke all on schema sb_v11_direct_private from public,anon,authenticated,service_role;
grant usage on schema sb_v11_direct_private to authenticated;
create function sb_v11_direct_private.source_kind(v text) returns text
language plpgsql immutable set search_path='' as $$
declare h text;p text;lab text;tld text;
begin
 if v is null or length(v)>500 or v !~ '^https://[a-z0-9.-]+/[A-Za-z0-9._~/-]+$' then return null;end if;
 h:=split_part(substr(v,9),'/',1);p:=substr(v,9+length(h));
 if length(h)>253 or h!~'\.[a-z]{2,63}$' or p~'(^|/)[.]{1,2}(/|$)' or p~'//' then return null;end if;
 tld:=regexp_replace(h,'^.*\.','');
 if tld in ('local','localhost','internal','test','invalid','example','onion','home','lan','arpa') then return null;end if;
 foreach lab in array string_to_array(h,'.') loop
  if lab!~'^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$' then return null;end if;
 end loop;
 return case when lower(p)~'\.mp4$' then 'mp4' when lower(p)~'\.webm$' then 'webm' when lower(p)~'\.m3u8$' then 'hls' else null end;
end $$;
revoke all on function sb_v11_direct_private.source_kind(text) from public,anon,authenticated,service_role;

create table sb_v11_direct_private.drafts (
 id uuid primary key, owner_id uuid not null,
 revision bigint not null check(revision between 1 and 9007199254740990),
 active boolean not null,
 provider text, provider_id text, title text, description text,
 rights_confirmed_at timestamptz,
 created_at timestamptz not null, updated_at timestamptz not null,
 create_request uuid not null, last_request uuid not null,
 last_digest text not null check(last_digest~'^[a-f0-9]{64}$'),
 unique(owner_id,create_request),unique(owner_id,last_request),
 check((active and provider is not null and provider_id is not null and title is not null and description is not null and rights_confirmed_at is not null
     and (sb_v11_direct_private.source_kind(provider_id) is not distinct from provider and provider in ('mp4','webm','hls'))
     and char_length(title) between 1 and 120 and char_length(description)<=2000)
  or (not active and provider is null and provider_id is null and title is null and description is null and rights_confirmed_at is null))
);
create unique index drafts_one_active_source on sb_v11_direct_private.drafts(owner_id,provider,provider_id) where active;
alter table sb_v11_direct_private.drafts enable row level security;
revoke all on sb_v11_direct_private.drafts from public,anon,authenticated,service_role;
-- No raw-role access policies. Only exact actor-bound helper operations can touch this private table.
create function sb_v11_direct_private.command(p_action text,p_id uuid,p_expected bigint,p_request uuid,p_provider text,p_provider_id text,p_title text,p_description text,p_rights boolean,p_confirm boolean)
returns jsonb language plpgsql security definer set search_path='' as $fn$
declare a uuid:=auth.uid();j jsonb:=auth.jwt();sid uuid; r sb_v11_direct_private.drafts%rowtype; t timestamptz:=clock_timestamp();digest text; changed boolean:=true;
begin
 if a is null or j->>'role' is distinct from 'authenticated' or j->>'is_anonymous' is distinct from 'false' or
    coalesce(j->>'session_id','')!~'^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$' or public.sb_is_owner() is distinct from true
 then raise exception 'Denied' using errcode='42501';end if;
 sid:=(j->>'session_id')::uuid;
 -- Lock exact current session and active owner identity before touching drafts.
 perform 1 from auth.users u where u.id=a and u.deleted_at is null and not u.is_anonymous and u.email_confirmed_at is not null and lower(u.email)=lower(j->>'email') and (u.banned_until is null or u.banned_until<=t) for share;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 perform 1 from auth.sessions s where s.id=sid and s.user_id=a and (s.not_after is null or s.not_after>t) for share;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 perform 1 from public.sb_profiles p where p.id=a and p.account_status='active' and public.sb_is_owner() for share;
 if not found then raise exception 'Denied' using errcode='42501';end if;
 if p_action is null or p_action not in('list','read','create','edit','remove') then raise exception 'Invalid request' using errcode='22023';end if;
 if p_action in('list','read') then
  if (p_action='list' and p_id is not null) or (p_action='read' and p_id is null) or p_expected is not null or p_request is not null or p_provider is not null or p_provider_id is not null or p_title is not null or p_description is not null or p_rights is distinct from false or p_confirm is distinct from false then raise exception 'Invalid request' using errcode='22023';end if;
  if p_action='list' then
   return jsonb_build_object('ok',true,'drafts',coalesce((select jsonb_agg(jsonb_build_object('id',x.id,'revision',x.revision,'provider',x.provider,'title',x.title,'description',x.description,'updatedAt',x.updated_at) order by x.updated_at desc,x.id) from sb_v11_direct_private.drafts x where x.owner_id=a and x.active),'[]'::jsonb));
  end if;
  select * into r from sb_v11_direct_private.drafts x where x.id=p_id and x.owner_id=a and x.active;
  if not found then raise exception 'Unavailable' using errcode='42501';end if;
  return jsonb_build_object('ok',true,'draft',jsonb_build_object('id',r.id,'revision',r.revision,'provider',r.provider,'providerId',r.provider_id,'title',r.title,'description',r.description,'updatedAt',r.updated_at));
 end if;
 if p_id is null or p_request is null or p_expected is null or p_expected<0 or p_expected>=9007199254740990 or p_confirm is distinct from true or (p_action='create' and p_expected<>0) or (p_action<>'create' and p_expected<1) then raise exception 'Invalid request' using errcode='22023';end if;
 if p_action in('create','edit') then
  if p_rights is distinct from true or p_provider is null or p_provider_id is null or (p_provider not in ('mp4','webm','hls') or sb_v11_direct_private.source_kind(p_provider_id) is distinct from p_provider) or p_title is null or p_title<>btrim(p_title) or char_length(p_title) not between 1 and 120 or p_title~'[[:cntrl:]]' or p_description is null or char_length(p_description)>2000 or regexp_replace(p_description,E'[\\n\\t]','','g')~'[[:cntrl:]]' then raise exception 'Invalid source or wording' using errcode='22023';end if;
 else
  if p_provider is not null or p_provider_id is not null or p_title is not null or p_description is not null or p_rights is distinct from false then raise exception 'Invalid request' using errcode='22023';end if;
 end if;
 -- One owner's mutations serialize, ensuring bounds/duplicate checks and stable exact retries.
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(a::text,739));
 digest:=pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(jsonb_build_array(p_action,p_id,p_expected,p_request,p_provider,p_provider_id,p_title,p_description,p_rights,p_confirm)::text,'UTF8')),'hex');
 select * into r from sb_v11_direct_private.drafts x where x.id=p_id and x.owner_id=a for update;
 if found and r.last_request=p_request then
  if r.last_digest<>digest then raise exception 'Request changed' using errcode='23505';end if;
  changed:=false;
 elsif p_action='create' then
  if found then raise exception 'Draft changed' using errcode='23505';end if;
  if exists(select 1 from sb_v11_direct_private.drafts x where x.owner_id=a and (x.create_request=p_request or x.last_request=p_request)) then raise exception 'Request changed' using errcode='23505';end if;
  -- The owner lock makes this a precise own-source duplicate check, not a merge.
  select * into r from sb_v11_direct_private.drafts x where x.owner_id=a and x.active and x.provider=p_provider and x.provider_id=p_provider_id;
  if found then return jsonb_build_object('ok',true,'duplicate',true,'changed',false,'existing',jsonb_build_object('id',r.id,'revision',r.revision,'provider',r.provider,'title',r.title));end if;
  if (select count(*) from sb_v11_direct_private.drafts x where x.owner_id=a and x.active)>=20 or (select count(*) from sb_v11_direct_private.drafts x where x.owner_id=a)>=60 then raise exception 'Draft limit' using errcode='22023';end if;
  begin
   insert into sb_v11_direct_private.drafts values(p_id,a,1,true,p_provider,p_provider_id,p_title,p_description,t,t,t,p_request,p_request,digest) returning * into r;
  exception when unique_violation then raise exception 'Draft or source already exists' using errcode='23505';end;
 elsif not found or not r.active then raise exception 'Unavailable' using errcode='42501';
 elsif r.revision<>p_expected then raise exception 'Draft changed' using errcode='23505';
 elsif p_action='edit' then
  begin
   update sb_v11_direct_private.drafts x set revision=x.revision+1,provider=p_provider,provider_id=p_provider_id,title=p_title,description=p_description,rights_confirmed_at=t,updated_at=t,last_request=p_request,last_digest=digest where x.id=p_id and x.owner_id=a returning * into r;
  exception when unique_violation then raise exception 'Draft or source already exists' using errcode='23505';end;
 else
  -- Removal retains only opaque idempotency/instance metadata, not title, source or description.
  update sb_v11_direct_private.drafts x set revision=x.revision+1,active=false,provider=null,provider_id=null,title=null,description=null,rights_confirmed_at=null,updated_at=t,last_request=p_request,last_digest=digest where x.id=p_id and x.owner_id=a returning * into r;
 end if;
 if p_action='remove' then return jsonb_build_object('ok',true,'id',r.id,'revision',r.revision,'removed',true,'changed',changed);end if;
 return jsonb_build_object('ok',true,'draft',jsonb_build_object('id',r.id,'revision',r.revision,'provider',r.provider,'providerId',r.provider_id,'title',r.title,'description',r.description,'updatedAt',r.updated_at),'changed',changed);
end $fn$;
revoke all on function sb_v11_direct_private.command(text,uuid,bigint,uuid,text,text,text,text,boolean,boolean) from public,anon,authenticated,service_role;
grant execute on function sb_v11_direct_private.command(text,uuid,bigint,uuid,text,text,text,text,boolean,boolean) to authenticated;
-- Exposed function is invoker-only; the exact security-definer helper remains in a separate schema.
create function public.sb_v11_private_direct_source_draft(p_action text,p_id uuid,p_expected bigint,p_request uuid,p_provider text,p_provider_id text,p_title text,p_description text,p_rights boolean,p_confirm boolean)
returns jsonb language sql security invoker set search_path='' as $wrap$
 select sb_v11_direct_private.command(p_action,p_id,p_expected,p_request,p_provider,p_provider_id,p_title,p_description,p_rights,p_confirm)
$wrap$;
revoke all on function public.sb_v11_private_direct_source_draft(text,uuid,bigint,uuid,text,text,text,text,boolean,boolean) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_private_direct_source_draft(text,uuid,bigint,uuid,text,text,text,text,boolean,boolean) to authenticated;
commit;
