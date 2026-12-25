-- LOCAL ONLY. Metadata only; no player grant and no source URLs.
create function public.sb_v11_private_playlist_studio_metadata(p_draft uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare a uuid:=auth.uid(); d record; s jsonb; choices jsonb:='[]'::jsonb;
begin
 if a is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.sb_is_owner() is not true or not exists(select 1 from public.sb_profiles p where p.id=a and p.account_status='active') then raise exception 'Denied' using errcode='42501'; end if;
 if p_draft is not null then
  s:=sb_v11_group_guard.mixed_playlist_snapshot(a,p_draft);
  if s is null then return jsonb_build_object('ok',true,'available',false); end if;
  return jsonb_build_object('ok',true,'available',true,'id',p_draft,'snapshot',s);
 end if;
 for d in select id from public.sb_v11_private_playlist_drafts where owner_id=a order by created_at,id limit 51 loop
  s:=sb_v11_group_guard.mixed_playlist_snapshot(a,d.id);
  if s is not null then choices:=choices||jsonb_build_array(jsonb_build_object('id',d.id,'name',s->>'name','titleCount',jsonb_array_length(s->'titles'))); end if;
 end loop;
 if jsonb_array_length(choices)>50 then raise exception 'Draft limit' using errcode='22023'; end if;
 return jsonb_build_object('ok',true,'choices',choices);
end $$;
revoke all on function public.sb_v11_private_playlist_studio_metadata(uuid) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_private_playlist_studio_metadata(uuid) to authenticated;

-- The server has already verified the actor; the exact current saved site/page/block
-- is checked again here in one SQL snapshot. Unavailable is not empty playback.
create function public.sb_v11_read_saved_mixed_playlist(p_owner uuid,p_site uuid,p_revision bigint,p_page uuid,p_block uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare doc jsonb; pg jsonb; blk jsonb; draft uuid; s jsonb; n integer;
begin
 if p_owner is null or p_site is null or p_page is null or p_block is null or p_revision is null or p_revision<1 then return null; end if;
 select settings_json into doc from public.sb_site_pages where id=p_site and owner_id=p_owner and page_type='v11_account_draft' and slug='v11-account-draft-'||p_owner::text and status='draft' and v11_revision=p_revision;
 if not found then return null; end if;
 select count(*) into n from jsonb_array_elements(doc->'pages') x where x->>'id'=p_page::text;
 if n<>1 then return null; end if;
 select x into pg from jsonb_array_elements(doc->'pages') x where x->>'id'=p_page::text;
 if pg->>'mode' is distinct from 'video' or jsonb_typeof(pg->'blocks') is distinct from 'array' then return null; end if;
 select count(*) into n from jsonb_array_elements(pg->'blocks') x where x->>'id'=p_block::text;
 if n<>1 then return null; end if;
 select x into blk from jsonb_array_elements(pg->'blocks') x where x->>'id'=p_block::text;
 if blk->>'type' is distinct from 'draft-playlist' or coalesce(blk->>'sourceId','')!~'^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' then return null; end if;
 draft:=(blk->>'sourceId')::uuid;
 if not exists(select 1 from public.sb_v11_private_playlist_placements where scope='draft' and reference_id=p_site and owner_id=p_owner and draft_id=draft) then return null; end if;
 s:=sb_v11_group_guard.mixed_playlist_snapshot(p_owner,draft);
 if s is null then return null; end if;
 return jsonb_build_object('id',draft,'snapshot',s);
end $$;
revoke all on function public.sb_v11_read_saved_mixed_playlist(uuid,uuid,bigint,uuid,uuid) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_read_saved_mixed_playlist(uuid,uuid,bigint,uuid,uuid) to service_role;
