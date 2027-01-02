-- CANDIDATE ONLY. Do not apply to hosted project without native fictional tests
-- and specific migration authorization. No V7, account, visibility or existing
-- role/table changes. Count retained records, not active viewing access.
begin;
do $preflight$
declare t text; rel regclass; actor_role text;
begin
 if md5(pg_get_functiondef('public.sb_is_owner()'::regprocedure)) is distinct from '1c339730d3133f20f2444129b840a370'
 or md5(pg_get_functiondef('private.sb_is_owner_internal()'::regprocedure)) is distinct from 'a7b6308ce39992a61952c39488bee17b'
 or md5(pg_get_functiondef('public.sb_v11_own_closure_impact_v7()'::regprocedure)) is distinct from '36dabd58995aa1c348ac01de922c8cd3'
 or to_regprocedure('public.sb_v11_own_video_intent_inventory_943()') is not null
 or to_regprocedure('sb_v11_video_privacy799.closure_inventory943()') is not null
 or not has_schema_privilege('authenticated','sb_v11_video_privacy799','USAGE')
 or has_schema_privilege('anon','sb_v11_video_privacy799','USAGE')
 or has_schema_privilege('service_role','sb_v11_video_privacy799','USAGE')
 then raise exception 'Exact closure inventory prerequisites changed'; end if;
 foreach t in array array['public.sb_v11_video_rights_declarations','sb_v11_video_privacy799.intent','sb_v11_subscriber_audience913.intent'] loop
  rel:=to_regclass(t); if rel is null or not coalesce((select relrowsecurity from pg_class where oid=rel),false) then raise exception 'Missing private inventory relation';end if;
  foreach actor_role in array array['anon','authenticated','service_role'] loop
   if has_table_privilege(actor_role,rel,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE') then raise exception 'Raw private table grants altered';end if;
  end loop;
  if not exists(select 1 from pg_attribute where attrelid=rel and attname='owner_id' and atttypid='uuid'::regtype and attnotnull and not attisdropped)
  or not exists(select 1 from pg_constraint k join pg_attribute a on a.attrelid=k.conrelid and a.attnum=k.conkey[1] where k.conrelid=rel and k.confrelid='public.sb_profiles'::regclass and k.contype='f' and k.confdeltype='c' and cardinality(k.conkey)=1 and a.attname='owner_id')
  or not exists(select 1 from pg_constraint k join pg_attribute a on a.attrelid=k.conrelid and a.attnum=k.conkey[1] where k.conrelid=rel and k.confrelid='public.sb_movies'::regclass and k.contype='f' and k.confdeltype='c' and cardinality(k.conkey)=1 and a.attname=case when t='public.sb_v11_video_rights_declarations' then 'movie_id' else 'video_id' end)
  or not exists(select 1 from pg_constraint k join pg_attribute a on a.attrelid=k.conrelid and a.attnum=k.conkey[1] where k.conrelid=rel and k.contype='p' and cardinality(k.conkey)=1 and a.attname=case when t='public.sb_v11_video_rights_declarations' then 'movie_id' else 'video_id' end)
  then raise exception 'Attached record ownership or FK contract changed'; end if;
 end loop;
end
$preflight$;
create function sb_v11_video_privacy799.closure_inventory943()
returns jsonb language plpgsql security definer set search_path='' as $fn$
declare a uuid:=auth.uid(); d jsonb;
begin
 if a is null or auth.jwt()->>'is_anonymous' is distinct from 'false' or public.sb_is_owner() is distinct from true then return null;end if;
 perform 1 from public.sb_profiles p where p.id=a and p.account_status='active' and (p.role='admin' or p.admin_level='owner') for share;
 if not found then return null;end if;
 -- One statement/snapshot, owner_id only: counts retained attached records even
 -- when an intent was superseded or withdrawn. No IDs or states are returned.
 select jsonb_build_object(
   'videoRightDeclarationRecords',(select count(*) from public.sb_v11_video_rights_declarations where owner_id=a),
   'videoPrivacyIntentRecords',(select count(*) from sb_v11_video_privacy799.intent where owner_id=a),
   'subscriberAudienceIntentRecords',(select count(*) from sb_v11_subscriber_audience913.intent where owner_id=a)
 ) into d;
 if public.sb_is_owner() is distinct from true or not exists(select 1 from public.sb_profiles p where p.id=a and p.account_status='active' and (p.role='admin' or p.admin_level='owner')) then return null;end if;
 return d;
end $fn$;
revoke all on function sb_v11_video_privacy799.closure_inventory943() from public,anon,authenticated,service_role;
grant execute on function sb_v11_video_privacy799.closure_inventory943() to authenticated;
create function public.sb_v11_own_video_intent_inventory_943()
returns jsonb language sql set search_path='' as $fn$
 select sb_v11_video_privacy799.closure_inventory943()
$fn$;
revoke all on function public.sb_v11_own_video_intent_inventory_943() from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_own_video_intent_inventory_943() to authenticated;
commit;
