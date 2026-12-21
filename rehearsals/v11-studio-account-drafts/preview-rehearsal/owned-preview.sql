-- One existing owned page. Read only, no stored HTML, media URLs, code, settings blobs or submissions.
begin;
create function sb_v11_draft_private.preview_label(v jsonb, n integer)
returns text language sql immutable security invoker set search_path=''
as $$
  select case when pg_catalog.jsonb_typeof(v)='string'
    then nullif(pg_catalog.btrim(pg_catalog.left(v#>>'{}',n)),'') end;
$$;

create function sb_v11_draft_private.preview_owned_page(target_page uuid)
returns jsonb language plpgsql stable security definer set search_path=''
as $$
declare actor uuid := sb_v11_draft_private.require_owner(false);
declare p public.sb_site_pages;
declare blocks jsonb;
declare l jsonb;
begin
  select * into p from public.sb_site_pages where id=target_page and owner_id=actor
    and slug ~ '^[a-z0-9][a-z0-9_-]{0,159}$' and slug not in ('landing','home','home-page');
  if not found then return pg_catalog.jsonb_build_object('page',null); end if;
  l:= case when pg_catalog.jsonb_typeof(p.layout_json)='array' then p.layout_json else '[]'::jsonb end;
  select coalesce(pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
    'kind',kind,
    'title',case when kind='code' then 'Custom code'
       else coalesce(sb_v11_draft_private.preview_label(v->'title',160), sb_v11_draft_private.preview_label(v->'heading',160),'') end,
    'text',case when kind in ('code','other') then ''
       else coalesce(sb_v11_draft_private.preview_label(v->'text',3000),sb_v11_draft_private.preview_label(v->'description',3000),'') end,
    'items',case when kind in ('faq','features','rating','form') then coalesce((
       select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
         'label',coalesce(sb_v11_draft_private.preview_label(e->'question',220),sb_v11_draft_private.preview_label(e->'label',220),
            sb_v11_draft_private.preview_label(e->'title',220),sb_v11_draft_private.preview_label(e,220),''),
         'copy',case when kind='form' then '' else coalesce(sb_v11_draft_private.preview_label(e->'answer',800),
            sb_v11_draft_private.preview_label(e->'text',800),sb_v11_draft_private.preview_label(e->'description',800),'') end
       ) order by item_pos) from (
         select e,item_pos from pg_catalog.jsonb_array_elements(case
           when pg_catalog.jsonb_typeof(v->'items')='array' and pg_catalog.jsonb_array_length(v->'items')>0 then v->'items'
           when pg_catalog.jsonb_typeof(v->'questions')='array' then v->'questions'
           when pg_catalog.jsonb_typeof(v->'fields')='array' then v->'fields'
           else '[]'::jsonb end) with ordinality j(e,item_pos) limit 12
       ) items),'[]'::jsonb) else '[]'::jsonb end
  ) order by pos),'[]'::jsonb) into blocks
  from (
    select v,pos,case pg_catalog.lower(coalesce(v->>'type',v->>'kind',''))
     when 'hero' then 'hero' when 'text' then 'text' when 'heading' then 'text'
     when 'faq' then 'faq' when 'features' then 'features' when 'rating' then 'rating'
     when 'cta' then 'cta' when 'form' then 'form' when 'form-preset' then 'form'
     when 'video' then 'video' when 'code' then 'code' else 'other' end as kind
    from pg_catalog.jsonb_array_elements(l) with ordinality r(v,pos)
    limit 40
  ) b;
  return pg_catalog.jsonb_build_object('page',pg_catalog.jsonb_build_object(
    'id',p.id,'title',pg_catalog.left(p.title,160),
    'description',coalesce(sb_v11_draft_private.preview_label(p.settings_json->'description',1200),''),
    'brand',coalesce(sb_v11_draft_private.preview_label(p.settings_json#>'{web_builder_shell,header,brandTitle}',160),
         sb_v11_draft_private.preview_label(p.settings_json->'site_name',160),''),
    'footer',coalesce(sb_v11_draft_private.preview_label(p.settings_json->'footer_text',500),''),
    'blocks',blocks,'limited',pg_catalog.jsonb_array_length(l)>40));
end $$;
revoke execute on function sb_v11_draft_private.preview_label(jsonb,integer),sb_v11_draft_private.preview_owned_page(uuid)
  from public, anon, authenticated, service_role;
grant execute on function sb_v11_draft_private.preview_owned_page(uuid) to authenticated;
create function public.sb_v11_preview_owned_page(target_page uuid)
returns jsonb language sql stable security invoker set search_path='' as $$
 select sb_v11_draft_private.preview_owned_page(target_page);
$$;
revoke execute on function public.sb_v11_preview_owned_page(uuid) from public, anon, authenticated, service_role;
grant execute on function public.sb_v11_preview_owned_page(uuid) to authenticated;
commit;
