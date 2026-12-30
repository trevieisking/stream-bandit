-- LOCAL ONLY exact private saved Studio direct queue selection and deliberate source load.
begin;
create function sb_v11_direct_private.studio_direct_play752(p_action text,p_site uuid,p_page uuid,p_block uuid,p_site_revision bigint,p_site_stamp text,p_binding_revision bigint,p_kind text,p_group uuid,p_group_scope text,p_group_revision bigint,p_index integer,p_ref jsonb,p_confirm boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare scoped jsonb;q jsonb;selected jsonb;
begin
 if p_action is null or p_action not in('queue','select','load') or p_confirm is distinct from true or p_kind is null or p_kind not in('playlist','channel','collection') or p_group is null or p_group_scope is null or p_group_scope!~'^[a-f0-9]{64}$' or p_group_revision is null or p_group_revision not between 1 and 9007199254740990 then raise exception 'Invalid queue request' using errcode='22023';end if;
 if p_action='queue' then
  if p_index is not null or p_ref is not null then raise exception 'Invalid queue request' using errcode='22023';end if;
 else
  if p_index is null or p_index not between 0 and 199 or p_ref is null or jsonb_typeof(p_ref) is distinct from 'object' then raise exception 'Invalid selected position' using errcode='22023';end if;
 end if;
 -- Same transaction: this holds current owner/account/session, site generation,
 -- exact saved block, binding CAS, and current 747/748 group fences.
 scoped:=sb_v11_direct_private.studio_direct_binding750('queue',p_site,p_page,p_block,p_site_revision,p_site_stamp,p_binding_revision,null,null,null,true);
 if scoped is null or scoped->>'ok' is distinct from 'true' or scoped->>'siteId' is distinct from p_site::text or scoped->>'pageId' is distinct from p_page::text or scoped->>'blockId' is distinct from p_block::text or scoped->>'siteStamp' is distinct from p_site_stamp or (scoped->>'siteRevision')::bigint is distinct from p_site_revision or (scoped->>'bindingRevision')::bigint is distinct from p_binding_revision then raise exception 'Studio binding unavailable' using errcode='42501';end if;
 q:=scoped->'queue';
 if q is null or q->>'ok' is distinct from 'true' or q->>'kind' is distinct from p_kind or q->>'groupId' is distinct from p_group::text or q->>'scope' is distinct from p_group_scope or (q->>'revision')::bigint is distinct from p_group_revision then raise exception 'Studio group scope unavailable' using errcode='42501';end if;
 if p_action='queue' then return scoped;end if;
 selected:=sb_v11_direct_private.mixed_queue748(p_action,p_kind,p_group,p_group_scope,p_group_revision,p_index,p_ref,true);
 if selected is null or selected->>'ok' is distinct from 'true' or selected->>'kind' is distinct from p_kind or selected->>'groupId' is distinct from p_group::text or selected->>'scope' is distinct from p_group_scope or (selected->>'revision')::bigint is distinct from p_group_revision or (selected->>'index')::int is distinct from p_index or selected->'entry' is distinct from (q->'entries'->p_index) then raise exception 'Studio queue position unavailable' using errcode='42501';end if;
 return scoped||jsonb_build_object('queue',selected);
end$$;
revoke all on function sb_v11_direct_private.studio_direct_play752(text,uuid,uuid,uuid,bigint,text,bigint,text,uuid,text,bigint,integer,jsonb,boolean) from public,anon,authenticated,service_role;
grant execute on function sb_v11_direct_private.studio_direct_play752(text,uuid,uuid,uuid,bigint,text,bigint,text,uuid,text,bigint,integer,jsonb,boolean) to authenticated;
create function public.sb_v11_private_studio_direct_play(p_action text,p_site uuid,p_page uuid,p_block uuid,p_site_revision bigint,p_site_stamp text,p_binding_revision bigint,p_kind text,p_group uuid,p_group_scope text,p_group_revision bigint,p_index integer,p_ref jsonb,p_confirm boolean)
returns jsonb language sql security invoker set search_path='' as $$select sb_v11_direct_private.studio_direct_play752(p_action,p_site,p_page,p_block,p_site_revision,p_site_stamp,p_binding_revision,p_kind,p_group,p_group_scope,p_group_revision,p_index,p_ref,p_confirm)$$;
revoke all on function public.sb_v11_private_studio_direct_play(text,uuid,uuid,uuid,bigint,text,bigint,text,uuid,text,bigint,integer,jsonb,boolean) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_private_studio_direct_play(text,uuid,uuid,uuid,bigint,text,bigint,text,uuid,text,bigint,integer,jsonb,boolean) to authenticated;
-- SB722 private read-only current saved-site active placement index; no stale source details.
commit;
