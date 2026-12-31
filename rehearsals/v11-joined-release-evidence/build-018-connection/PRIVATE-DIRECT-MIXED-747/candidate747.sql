-- SB747 separate owner-private combined order for native, external and direct references.
-- Retains exact prior 720 order and all source and membership APIs. No playback or publication.
begin;
do $$begin
 if md5(pg_get_functiondef('sb_v11_external_private.mixed_group_order(text,text,uuid,text,bigint,jsonb,uuid,boolean)'::regprocedure)) is distinct from '8881c034bf905e1f129578a20b37187f' or md5(pg_get_functiondef('sb_v11_direct_private.group_links(text,text,uuid,text,uuid,bigint,bigint,boolean)'::regprocedure)) is distinct from '45cd236bcf42d5f6d9da94c7c04995ec' then raise exception 'Exact preceding projection changed';end if;
end$$;
create table sb_v11_direct_private.mixed_orders747(
 owner_id uuid not null,group_kind text not null check(group_kind in('playlist','channel','collection')),group_id uuid not null,
 revision bigint not null check(revision between 1 and 9007199254740990),scope_stamp text not null check(scope_stamp~'^[a-f0-9]{64}$'),active boolean not null,
 ordered jsonb not null check(jsonb_typeof(ordered)='array' and jsonb_array_length(ordered)<=200 and (active or ordered='[]'::jsonb)),
 last_request uuid not null,last_digest text not null check(last_digest~'^[a-f0-9]{64}$'),
 primary key(owner_id,group_kind,group_id),unique(owner_id,last_request)
);
alter table sb_v11_direct_private.mixed_orders747 enable row level security;
revoke all on sb_v11_direct_private.mixed_orders747 from public,anon,authenticated,service_role;
create function sb_v11_direct_private.mixed_order747(p_action text,p_kind text,p_group uuid,p_scope text,p_expected bigint,p_order jsonb,p_request uuid,p_confirm boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid();base jsonb;direct_links jsonb;direct_rows jsonb:='[]'::jsonb;refs jsonb:='[]'::jsonb;choice jsonb;scope text;stale int;missing int;rec sb_v11_direct_private.mixed_orders747%rowtype;present boolean;digest text;ordered_set jsonb;ref_set jsonb;
begin
 if p_action is null or p_action not in('read','save','clear') or p_kind is null or p_kind not in('playlist','channel','collection') or p_group is null or current_setting('transaction_isolation')<>'read committed' then raise exception 'Invalid request' using errcode='22023';end if;
 if p_action='read' then
  if p_scope is not null or p_expected is not null or p_order is not null or p_request is not null or p_confirm is distinct from false then raise exception 'Invalid read' using errcode='22023';end if;
 else
  if p_scope is null or p_scope!~'^[a-f0-9]{64}$' or p_expected is null or p_expected not between 0 and 9007199254740989 or p_request is null or p_confirm is distinct from true then raise exception 'Invalid write' using errcode='22023';end if;
  if p_action='save' and (p_order is null or jsonb_typeof(p_order)<>'array') or p_action='clear' and p_order is not null then raise exception 'Invalid order' using errcode='22023';end if;
  if p_action='save' and jsonb_array_length(p_order)>200 then raise exception 'Invalid order' using errcode='22023';end if;
 end if;
 -- Existing 720 owner/session check and lock 23→713; direct read 23→739 afterwards. Both in one transaction.
 base:=sb_v11_external_private.mixed_group_order('read',p_kind,p_group,null,null,null,null,false);
 direct_links:=sb_v11_direct_private.group_links('list',p_kind,p_group,null,null,null,null,false);
 if base->>'ok' is distinct from 'true' or direct_links->>'ok' is distinct from 'true' or direct_links->>'sourceKind' is distinct from 'direct' then raise exception 'Unavailable' using errcode='42501';end if;
 stale:=(base->>'staleCount')::int+(direct_links->>'staleCount')::int;missing:=(base->>'missingNativeCount')::int;
 for choice in select value from jsonb_array_elements(base->'orderedNative') loop
  refs:=refs||jsonb_build_array(choice-'title'-'privateUpload');
 end loop;
 for choice in select value from jsonb_array_elements(base->'external') loop
  refs:=refs||jsonb_build_array(choice-'title'-'provider');
 end loop;
 for choice in select value from jsonb_array_elements(direct_links->'items') loop
  direct_rows:=direct_rows||jsonb_build_array(jsonb_build_object('kind','direct','id',choice->'sourceId','sourceRevision',choice->'sourceRevision','assignmentRevision',choice->'assignmentRevision','title',choice->'title','provider',choice->'provider'));
  refs:=refs||jsonb_build_array(jsonb_build_object('kind','direct','id',choice->'sourceId','sourceRevision',choice->'sourceRevision','assignmentRevision',choice->'assignmentRevision'));
 end loop;
 scope:=encode(sha256(convert_to(jsonb_build_array('direct-mixed-747',base->>'scope',direct_links->>'fingerprint',direct_rows,stale,missing)::text,'UTF8')),'hex');
 select * into rec from sb_v11_direct_private.mixed_orders747 d where d.owner_id=a and d.group_kind=p_kind and d.group_id=p_group for update;present:=found;
 if p_action='read' then
  return jsonb_build_object('ok',true,'orderKind','direct-mixed','kind',p_kind,'groupId',p_group,'scope',scope,'orderedNative',base->'orderedNative','external',base->'external','direct',direct_rows,'staleCount',stale,'missingNativeCount',missing,'revision',case when present then rec.revision else 0 end,'state',case when not present or not rec.active then 'not-started' when rec.scope_stamp=scope and stale=0 and missing=0 then 'saved' else 'needs-review' end,'order',case when present and rec.active and rec.scope_stamp=scope and stale=0 and missing=0 then rec.ordered else '[]'::jsonb end);
 end if;
 if p_scope is distinct from scope then raise exception 'Group changed; reopen' using errcode='23505';end if;
 if p_action='save' then
  if stale<>0 or missing<>0 or jsonb_array_length(direct_rows)=0 or jsonb_array_length(refs)>200 or jsonb_array_length(p_order)<>jsonb_array_length(refs) then raise exception 'Review missing or stale sources' using errcode='23505';end if;
  select jsonb_agg(value order by value->>'kind',value->>'id') into ordered_set from jsonb_array_elements(p_order);
  select jsonb_agg(value order by value->>'kind',value->>'id') into ref_set from jsonb_array_elements(refs);
  if ordered_set is distinct from ref_set then raise exception 'Invalid or stale exact order' using errcode='23505';end if;
 else if not present then raise exception 'Unavailable' using errcode='42501';end if;end if;
 digest:=encode(sha256(convert_to(jsonb_build_array('direct-mixed-747',p_action,p_kind,p_group,p_scope,p_expected,p_order,p_request)::text,'UTF8')),'hex');
 if present and rec.last_request=p_request then
  if rec.last_digest<>digest then raise exception 'Request changed' using errcode='23505';end if;
  return jsonb_build_object('ok',true,'orderKind','direct-mixed','kind',p_kind,'groupId',p_group,'scope',scope,'revision',rec.revision,'state',case when rec.active then 'saved' else 'not-started' end,'order',rec.ordered,'changed',false);
 end if;
 if (present and rec.revision<>p_expected) or (not present and p_expected<>0) then raise exception 'Draft changed; reopen' using errcode='23505';end if;
 if not present then
  if (select count(*) from sb_v11_direct_private.mixed_orders747 where owner_id=a)>=300 then raise exception 'Draft limit' using errcode='22023';end if;
  insert into sb_v11_direct_private.mixed_orders747(owner_id,group_kind,group_id,revision,scope_stamp,active,ordered,last_request,last_digest) values(a,p_kind,p_group,1,scope,true,p_order,p_request,digest) returning * into rec;
 else
  update sb_v11_direct_private.mixed_orders747 d set revision=d.revision+1,scope_stamp=scope,active=p_action='save',ordered=coalesce(p_order,'[]'::jsonb),last_request=p_request,last_digest=digest where d.owner_id=a and d.group_kind=p_kind and d.group_id=p_group returning * into rec;
 end if;
 return jsonb_build_object('ok',true,'orderKind','direct-mixed','kind',p_kind,'groupId',p_group,'scope',scope,'revision',rec.revision,'state',case when rec.active then 'saved' else 'not-started' end,'order',rec.ordered,'changed',true);
end $$;
revoke all on function sb_v11_direct_private.mixed_order747(text,text,uuid,text,bigint,jsonb,uuid,boolean) from public,anon,authenticated,service_role;
grant execute on function sb_v11_direct_private.mixed_order747(text,text,uuid,text,bigint,jsonb,uuid,boolean) to authenticated;
create function public.sb_v11_private_direct_mixed_order(p_action text,p_kind text,p_group uuid,p_scope text,p_expected bigint,p_order jsonb,p_request uuid,p_confirm boolean) returns jsonb language sql security invoker set search_path='' as $$select sb_v11_direct_private.mixed_order747(p_action,p_kind,p_group,p_scope,p_expected,p_order,p_request,p_confirm)$$;
revoke all on function public.sb_v11_private_direct_mixed_order(text,text,uuid,text,bigint,jsonb,uuid,boolean) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_private_direct_mixed_order(text,text,uuid,text,bigint,jsonb,uuid,boolean) to authenticated;
commit;
