SET ROLE authenticated;
SELECT set_config('fixture.user_id','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',false);
DO $$DECLARE m uuid:='11111111-1111-4111-8111-111111111111';r jsonb;s text;
BEGIN
r:=public.sb_v11_own_private_upload_progress('read',m,null,null,null,null,null);s:=r->>'sourceVersion';if r->>'revision'<>'0' or r->'position'<>'null'::jsonb then raise exception 'empty';end if;
r:=public.sb_v11_own_private_upload_progress('save',m,s,0,31,false,null);if r->>'revision'<>'1' or r#>>'{position,seconds}'<>'31' then raise exception 'save';end if;
r:=public.sb_v11_own_private_upload_progress('read',m,null,null,null,null,null);if r#>>'{position,seconds}'<>'31' then raise exception 'persist';end if;
begin perform public.sb_v11_own_private_upload_progress('save',m,s,0,45,false,null);raise exception 'stale accepted';exception when unique_violation then null;end;
begin perform public.sb_v11_own_private_upload_progress('save',m,s,1,121,false,null);raise exception 'invalid accepted';exception when invalid_parameter_value then null;end;
begin perform public.sb_v11_own_private_upload_progress('read','22222222-2222-4222-8222-222222222222',null,null,null,null,null);raise exception 'foreign accepted';exception when insufficient_privilege then null;end;
begin perform public.sb_v11_own_private_upload_progress('read','33333333-3333-4333-8333-333333333333',null,null,null,null,null);raise exception 'published accepted';exception when insufficient_privilege then null;end;
begin perform * from public.sb_v11_private_upload_progress;raise exception 'raw read accepted';exception when insufficient_privilege then null;end;
r:=public.sb_v11_own_private_upload_progress('remove',m,s,1,null,null,true);if r->>'revision'<>'2' or r->'position'<>'null'::jsonb then raise exception 'remove';end if;
begin perform public.sb_v11_own_private_upload_progress('save',m,s,1,32,false,null);raise exception 'resurrected';exception when unique_violation then null;end;
perform public.sb_v11_own_private_upload_progress('save',m,s,2,5,false,null);
perform set_config('fixture.old_source',s,false);
END $$;
RESET ROLE;
UPDATE public.sb_movies SET video_url='https://stream.mux.com/fixture-new.m3u8',mux_playback_url='https://stream.mux.com/fixture-new.m3u8' WHERE id='11111111-1111-4111-8111-111111111111';
SET ROLE authenticated;
DO $$DECLARE m uuid:='11111111-1111-4111-8111-111111111111';r jsonb;
BEGIN
r:=public.sb_v11_own_private_upload_progress('read',m,null,null,null,null,null);if r->>'sourceVersion'=current_setting('fixture.old_source') or r->'position'<>'null'::jsonb or r->>'revision'<>'3' then raise exception 'source stale';end if;
begin perform public.sb_v11_own_private_upload_progress('save',m,current_setting('fixture.old_source'),3,8,false,null);raise exception 'old source accepted';exception when unique_violation then null;end;
perform public.sb_v11_own_private_upload_progress('save',m,r->>'sourceVersion',3,7,false,null);
END $$;
RESET ROLE;
UPDATE public.sb_movies SET tags=tags||'__sb_v11_private_removed_v1'::text WHERE id='11111111-1111-4111-8111-111111111111';
SET ROLE authenticated;
DO $$BEGIN
begin perform public.sb_v11_own_private_upload_progress('read','11111111-1111-4111-8111-111111111111',null,null,null,null,null);raise exception 'removed accepted';exception when insufficient_privilege then null;end;
perform set_config('fixture.user_id','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',false);
begin perform public.sb_v11_own_private_upload_progress('read','22222222-2222-4222-8222-222222222222',null,null,null,null,null);raise exception 'nonowner accepted';exception when insufficient_privilege then null;end;
END $$;
RESET ROLE;
SELECT 'PASS native owner exact source, reload, CAS, removal tombstone, replaced/removed/source/foreign/published/raw access denied' result;
