-- SB748 strict read-only projection of the separately saved direct-inclusive mixed queue.
-- No source is fetched, signed, played, or mutated. The old UUID-only Play All stays intact.
begin;
do $$begin
 if md5(pg_get_functiondef('sb_v11_direct_private.mixed_order747(text,text,uuid,text,bigint,jsonb,uuid,boolean)'::regprocedure)) is distinct from '769c3ef09233c17ba6ac47715a3a6b77' or md5(pg_get_functiondef('sb_v11_external_private.group_links(text,text,uuid,text,uuid,bigint,bigint,boolean)'::regprocedure)) is distinct from '6c2cb279fb9b7176ad94b0eb64027f66' or md5(pg_get_functiondef('sb_v11_direct_private.group_links(text,text,uuid,text,uuid,bigint,bigint,boolean)'::regprocedure)) is distinct from '45cd236bcf42d5f6d9da94c7c04995ec' or md5(pg_get_functiondef('sb_v11_direct_private.command(text,uuid,bigint,uuid,text,text,text,text,boolean,boolean)'::regprocedure)) is distinct from '0b64a6fe4a180451b579fd95fff50473' then raise exception 'Exact mixed group projection changed';end if;
end$$;
create function sb_v11_direct_private.mixed_queue748(p_action text,p_kind text,p_group uuid,p_scope text,p_revision bigint,p_index integer,p_ref jsonb,p_confirm boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare d jsonb;refs jsonb;entries jsonb:='[]'::jsonb;entry jsonb;item jsonb;ref jsonb;selected jsonb;source jsonb;links jsonb;pos int:=0;
begin
 if p_action is null or p_action not in('queue','select','load') or p_kind is null or p_kind not in('playlist','channel','collection') or p_group is null or p_scope is null or p_scope!~'^[a-f0-9]{64}$' or p_revision is null or p_revision not between 1 and 9007199254740990 or p_confirm is distinct from true or current_setting('transaction_isolation')<>'read committed' then raise exception 'Invalid queue request' using errcode='22023';end if;
 if p_action='queue' then
  if p_index is not null or p_ref is not null then raise exception 'Invalid queue request' using errcode='22023';end if;
 else
  if p_index is null or p_index not between 0 and 199 or p_ref is null or jsonb_typeof(p_ref)<>'object' then raise exception 'Invalid position' using errcode='22023';end if;
 end if;
 -- Reuse exact 720 owner actor/transaction locks and all current typed membership/source generations.
 d:=sb_v11_direct_private.mixed_order747('read',p_kind,p_group,null,null,null,null,false);
 if d is null or (d->>'ok')::boolean is distinct from true or d->>'orderKind' is distinct from 'direct-mixed' or d->>'scope' is distinct from p_scope or (d->>'revision')::bigint is distinct from p_revision or d->>'state' is distinct from 'saved' or (d->>'staleCount')::int<>0 or (d->>'missingNativeCount')::int<>0 then raise exception 'Queue unavailable; reopen the group' using errcode='42501';end if;
 refs:=d->'order';if jsonb_typeof(refs) is distinct from 'array' or jsonb_array_length(refs) not between 1 and 200 then raise exception 'Queue unavailable' using errcode='42501';end if;
 if p_action<>'queue' and (p_index>=jsonb_array_length(refs) or refs->p_index is distinct from p_ref) then raise exception 'Queue position changed' using errcode='42501';end if;
 -- The full list is metadata only; preserve exact typed order, never fill or skip a missing item.
 for ref in select value from jsonb_array_elements(refs) loop
  if ref->>'kind'='video' then
   select v into entry from jsonb_array_elements(d->'orderedNative') v where v-'title'-'privateUpload'=ref;
  elsif ref->>'kind'='external' then
   select v into entry from jsonb_array_elements(d->'external') v where v-'title'-'provider'=ref;
  elsif ref->>'kind'='direct' then
   select v into entry from jsonb_array_elements(d->'direct') v where v-'title'-'provider'=ref;
  else raise exception 'Queue unavailable' using errcode='42501';end if;
  if not found or entry is null then raise exception 'Queue unavailable' using errcode='42501';end if;
  if p_index=pos then selected:=entry;end if;
  entries:=entries||jsonb_build_array(entry);pos:=pos+1;
 end loop;
 if p_action='queue' then return jsonb_build_object('ok',true,'orderKind','direct-mixed','kind',p_kind,'groupId',p_group,'scope',p_scope,'revision',p_revision,'entries',entries);end if;
 if selected is null then raise exception 'Queue position unavailable' using errcode='42501';end if;
 if p_action='select' then return jsonb_build_object('ok',true,'orderKind','direct-mixed','kind',p_kind,'groupId',p_group,'scope',p_scope,'revision',p_revision,'index',p_index,'entry',selected);end if;
 -- External provider identifier only on this separate deliberate load of the exact selected item.
 if selected->>'kind'='direct' then
  links:=sb_v11_direct_private.group_links('list',p_kind,p_group,null,null,null,null,false);
  if links->>'ok' is distinct from 'true' or links->>'sourceKind' is distinct from 'direct' or (links->>'staleCount')::int<>0 then raise exception 'Queue unavailable' using errcode='42501';end if;
  source:=sb_v11_direct_private.group_links('open',p_kind,p_group,links->>'fingerprint',(selected->>'id')::uuid,(selected->>'sourceRevision')::bigint,(selected->>'assignmentRevision')::bigint,true);
  if source->>'ok' is distinct from 'true' or source->>'sourceKind' is distinct from 'direct' or source->>'sourceId' is distinct from selected->>'id' or source->'sourceRevision' is distinct from selected->'sourceRevision' or source->'assignmentRevision' is distinct from selected->'assignmentRevision' or source->'provider' is distinct from selected->'provider' or source->'title' is distinct from selected->'title' then raise exception 'Queue source unavailable' using errcode='42501';end if;
  -- Direct draft read repeats live actor/session and exact source check. All preceding group locks remain held.
  source:=sb_v11_direct_private.command('read',(selected->>'id')::uuid,null,null,null,null,null,null,false,false);
  if source->>'ok' is distinct from 'true' or source->'draft'->>'id' is distinct from selected->>'id' or source->'draft'->'revision' is distinct from selected->'sourceRevision' or source->'draft'->'provider' is distinct from selected->'provider' or source->'draft'->'title' is distinct from selected->'title' or sb_v11_direct_private.source_kind(source->'draft'->>'providerId') is distinct from selected->>'provider' then raise exception 'Queue source unavailable' using errcode='42501';end if;
  return jsonb_build_object('ok',true,'orderKind','direct-mixed','kind',p_kind,'groupId',p_group,'scope',p_scope,'revision',p_revision,'index',p_index,'entry',selected,'providerId',source->'draft'->'providerId');
 end if;
 if selected->>'kind' is distinct from 'external' then raise exception 'Invalid provider selection' using errcode='22023';end if;
 links:=sb_v11_external_private.group_links('list',p_kind,p_group,null,null,null,null,false);
 if links is null or (links->>'ok')::boolean is distinct from true or (links->>'staleCount')::int<>0 then raise exception 'Queue unavailable' using errcode='42501';end if;
 source:=sb_v11_external_private.group_links('open',p_kind,p_group,links->>'fingerprint',(selected->>'id')::uuid,(selected->>'sourceRevision')::bigint,(selected->>'assignmentRevision')::bigint,true);
 if source is null or (source->>'ok')::boolean is distinct from true or source->>'sourceId' is distinct from selected->>'id' or source->'sourceRevision' is distinct from selected->'sourceRevision' or source->'assignmentRevision' is distinct from selected->'assignmentRevision' or source->'provider' is distinct from selected->'provider' or source->'title' is distinct from selected->'title' then raise exception 'Queue source unavailable' using errcode='42501';end if;
 return jsonb_build_object('ok',true,'orderKind','direct-mixed','kind',p_kind,'groupId',p_group,'scope',p_scope,'revision',p_revision,'index',p_index,'entry',selected,'providerId',source->'providerId');
end $$;
revoke all on function sb_v11_direct_private.mixed_queue748(text,text,uuid,text,bigint,integer,jsonb,boolean) from public,anon,authenticated,service_role;
grant execute on function sb_v11_direct_private.mixed_queue748(text,text,uuid,text,bigint,integer,jsonb,boolean) to authenticated;
create function public.sb_v11_private_direct_mixed_queue(p_action text,p_kind text,p_group uuid,p_scope text,p_revision bigint,p_index integer,p_ref jsonb,p_confirm boolean) returns jsonb language sql security invoker set search_path='' as $$select sb_v11_direct_private.mixed_queue748(p_action,p_kind,p_group,p_scope,p_revision,p_index,p_ref,p_confirm)$$;
revoke all on function public.sb_v11_private_direct_mixed_queue(text,text,uuid,text,bigint,integer,jsonb,boolean) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_private_direct_mixed_queue(text,text,uuid,text,bigint,integer,jsonb,boolean) to authenticated;
commit;
