\set ON_ERROR_STOP on
do $assert$ begin
 if not has_function_privilege('authenticated','public.sb_v11_own_video_intent_inventory_943()','EXECUTE') or
 has_function_privilege('anon','public.sb_v11_own_video_intent_inventory_943()','EXECUTE') or
 has_function_privilege('service_role','public.sb_v11_own_video_intent_inventory_943()','EXECUTE') or
 has_function_privilege('anon','sb_v11_video_privacy799.closure_inventory943()','EXECUTE') or
 has_function_privilege('service_role','sb_v11_video_privacy799.closure_inventory943()','EXECUTE') then raise exception 'new grants not exact'; end if;
 if exists(select 1 from pg_proc p where p.oid='public.sb_v11_own_video_intent_inventory_943()'::regprocedure and p.prosecdef) then raise exception 'public wrapper must be invoker';end if;
end $assert$;
set role authenticated;
select set_config('request.jwt.claims','{"is_anonymous":false,"email":"fixture.owner@example.invalid"}',false);
select set_config('request.jwt.claim.sub','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',false);
do $$ begin if public.sb_v11_own_video_intent_inventory_943() is distinct from '{"videoRightDeclarationRecords":2,"videoPrivacyIntentRecords":1,"subscriberAudienceIntentRecords":2}'::jsonb then raise exception 'A own retained counts wrong';end if; if public.sb_v11_own_closure_impact_v7() is distinct from '{"prior":"fictional"}'::jsonb then raise exception 'prior closure changed';end if;end $$;
select set_config('request.jwt.claim.sub','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',false);
do $$ begin if public.sb_v11_own_video_intent_inventory_943() is distinct from '{"videoRightDeclarationRecords":1,"videoPrivacyIntentRecords":1,"subscriberAudienceIntentRecords":0}'::jsonb then raise exception 'B isolation or zero failed';end if;end $$;
select set_config('request.jwt.claim.sub','cccccccc-cccc-4ccc-8ccc-cccccccccccc',false);
do $$begin if public.sb_v11_own_video_intent_inventory_943() is not null then raise exception 'inactive disclosed';end if;end$$;
select set_config('request.jwt.claim.sub','dddddddd-dddd-4ddd-8ddd-dddddddddddd',false);
do $$begin if public.sb_v11_own_video_intent_inventory_943() is not null then raise exception 'ordinary disclosed';end if;end$$;
select set_config('request.jwt.claim.sub','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',false);
select set_config('request.jwt.claims','{"is_anonymous":true,"email":"fixture.owner@example.invalid"}',false);
do $$begin if public.sb_v11_own_video_intent_inventory_943() is not null then raise exception 'anonymous disclosed';end if;end$$;
select set_config('request.jwt.claims','{"is_anonymous":false,"email":"wrong@example.invalid"}',false);
do $$begin if public.sb_v11_own_video_intent_inventory_943() is not null then raise exception 'wrong email disclosed';end if;end$$;
select set_config('request.jwt.claims','{"is_anonymous":false,"email":"fixture.owner@example.invalid"}',false);
select set_config('request.jwt.claim.sub','',false);
do $$begin if public.sb_v11_own_video_intent_inventory_943() is not null then raise exception 'missing uid disclosed';end if;end$$;
reset role;
do $$begin if (select count(*) from public.sb_v11_video_rights_declarations)<>3 or (select count(*) from sb_v11_video_privacy799.intent)<>2 or (select count(*) from sb_v11_subscriber_audience913.intent)<>3 then raise exception 'fixture counts mutated';end if;end$$;
-- Actual raw permissions remain blocked for every role.
do $$declare x text;t regclass;begin foreach x in array array['anon','authenticated','service_role'] loop foreach t in array array['public.sb_v11_video_rights_declarations'::regclass,'sb_v11_video_privacy799.intent'::regclass,'sb_v11_subscriber_audience913.intent'::regclass] loop if has_table_privilege(x,t,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE') then raise exception 'raw grants widened';end if;end loop;end loop;end$$;
select 'SB943 synthetic auth, withdrawal, retained stale record, cross-owner, anonymous, inactive, raw grants, no mutation: PASS';
