-- LOCAL ONLY: bounded private review and explicit V3 copy commands.
-- Existing V1/V2, storage guards, publication and playback remain untouched.
begin;
create function public.sb_v11_private_studio_copy_review767(p_site uuid,p_site_revision bigint)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=sb_v11_direct_private.actor_copy_impact759();prepared jsonb;draft jsonb;labels jsonb;listed jsonb;existing jsonb;n int;num int;
begin
 prepared:=sb_v11_direct_private.prepare_studio_direct_capture756(p_site,p_site_revision,null);
 if prepared->'manifest'->'version' is distinct from '3'::jsonb or prepared->'publishEnabled' is distinct from 'false'::jsonb or coalesce(prepared->>'reviewStamp','')!~'^[a-f0-9]{64}$' or coalesce(prepared->>'manifestKey','')!~'^[a-f0-9]{64}$' then raise exception 'Private review unavailable' using errcode='42501';end if;
 select settings_json into draft from public.sb_site_pages where id=p_site and owner_id=a and page_type='v11_account_draft' and status='draft' and v11_revision=p_site_revision for share;
 if not found then raise exception 'Private review unavailable' using errcode='42501';end if;
 labels:=sb_v11_direct_private.frozen_copy_labels758(draft,prepared->'manifest',prepared->>'manifestKey',p_site,p_site_revision,prepared->>'reviewStamp');
 if jsonb_typeof(labels) is distinct from 'array' then raise exception 'Private review unavailable' using errcode='42501';end if;
 select coalesce(sum(jsonb_array_length(x->'entries')),0)::int into num from jsonb_array_elements(labels) x;
 if num<1 or num>1000 then raise exception 'Private review limit' using errcode='22023';end if;
 listed:=sb_v11_direct_private.list_studio_copies757(p_site,p_site_revision);n:=jsonb_array_length(listed->'candidates');
 select jsonb_build_object('id',id,'revision',revision,'version',3,'createdAt',created_at) into existing from sb_v11_direct_private.studio_direct_candidates757 where owner_id=a and site_id=p_site and revision=p_site_revision and manifest_key=prepared->>'manifestKey' and review_stamp=prepared->>'reviewStamp' for share;
 if existing is not null and not exists(select from jsonb_array_elements(listed->'candidates') x where x=existing) then raise exception 'Private review list changed' using errcode='42501';end if;
 return jsonb_build_object('ok',true,'siteId',p_site,'siteRevision',p_site_revision,'version',3,'reviewStamp',prepared->'reviewStamp','placements',labels,'entryCount',num,'savedCopyCount',n,'remainingSlots',5-n,'existingCopy',existing,'saveEnabled',n<5 and existing is null,'publishEnabled',false,'playbackEnabled',false);
end$$;
create function public.sb_v11_private_studio_copy_capture767(p_site uuid,p_site_revision bigint,p_review_stamp text,p_candidate uuid,p_confirm boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=sb_v11_direct_private.actor_copy_impact759();x jsonb;listed jsonb;item jsonb;
begin
 if p_confirm is distinct from true then raise exception 'Explicit private capture confirmation required' using errcode='22023';end if;
 x:=sb_v11_direct_private.capture_studio_direct_candidate757(p_site,p_site_revision,p_review_stamp,p_candidate,true);
 if x->>'id' is distinct from p_candidate::text or x->'revision' is distinct from to_jsonb(p_site_revision) or x->'version' is distinct from '3'::jsonb or x->'ok' is distinct from 'true'::jsonb or jsonb_typeof(x->'changed') is distinct from 'boolean' or x->'publishEnabled' is distinct from 'false'::jsonb then raise exception 'Private capture failed exact readback' using errcode='42501';end if;
 listed:=sb_v11_direct_private.list_studio_copies757(p_site,p_site_revision);
 select value into item from jsonb_array_elements(listed->'candidates') where value->'id'=to_jsonb(p_candidate) and value->'revision'=to_jsonb(p_site_revision) and value->'version'='3'::jsonb;
 if not found then raise exception 'Private capture missing' using errcode='42501';end if;
 return jsonb_build_object('ok',true,'siteId',p_site,'siteRevision',p_site_revision,'candidate',item,'changed',x->'changed','savedCopyCount',jsonb_array_length(listed->'candidates'),'publishEnabled',false,'playbackEnabled',false);
end$$;
create function public.sb_v11_private_studio_copy_discard767(p_site uuid,p_site_revision bigint,p_candidate uuid,p_copy_revision bigint,p_request uuid,p_confirm boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=sb_v11_direct_private.actor_copy_impact759();x jsonb;listed jsonb;
begin
 if p_confirm is distinct from true then raise exception 'Explicit private discard confirmation required' using errcode='22023';end if;
 x:=sb_v11_direct_private.discard_studio_direct_candidate757(p_site,p_site_revision,p_candidate,p_copy_revision,p_request,true);
 if x->'ok' is distinct from 'true'::jsonb or x->'discarded' is distinct from 'true'::jsonb or x->>'id' is distinct from p_candidate::text or x->'revision' is distinct from to_jsonb(p_copy_revision) or x->'version' is distinct from '3'::jsonb or jsonb_typeof(x->'changed') is distinct from 'boolean' then raise exception 'Private discard failed exact readback' using errcode='42501';end if;
 listed:=sb_v11_direct_private.list_studio_copies757(p_site,p_site_revision);
 if exists(select from jsonb_array_elements(listed->'candidates') where value->>'id'=p_candidate::text) then raise exception 'Private copy remains' using errcode='42501';end if;
 return jsonb_build_object('ok',true,'siteId',p_site,'siteRevision',p_site_revision,'candidateId',p_candidate,'copyRevision',p_copy_revision,'discarded',true,'changed',x->'changed','savedCopyCount',jsonb_array_length(listed->'candidates'),'publishEnabled',false,'playbackEnabled',false);
end$$;
revoke all on function public.sb_v11_private_studio_copy_review767(uuid,bigint),public.sb_v11_private_studio_copy_capture767(uuid,bigint,text,uuid,boolean),public.sb_v11_private_studio_copy_discard767(uuid,bigint,uuid,bigint,uuid,boolean) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_private_studio_copy_review767(uuid,bigint),public.sb_v11_private_studio_copy_capture767(uuid,bigint,text,uuid,boolean),public.sb_v11_private_studio_copy_discard767(uuid,bigint,uuid,bigint,uuid,boolean) to authenticated;
commit;
