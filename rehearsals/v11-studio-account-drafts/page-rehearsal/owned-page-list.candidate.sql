-- Candidate: narrow V11 read-only list. No writes to existing data or grants.
begin;
create function sb_v11_draft_private.list_owned_pages_readonly()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare actor uuid := sb_v11_draft_private.require_owner(false);
declare pages jsonb;
begin
  select coalesce(pg_catalog.jsonb_agg(
     pg_catalog.jsonb_build_object('id', q.id, 'title', q.title, 'status', q.status)
     order by pg_catalog.lower(q.title) collate "C", q.id), '[]'::jsonb)
  into pages
  from (
    select t.id, t.title, t.status
    from (
      select p.id,
        coalesce(nullif(pg_catalog.btrim(pg_catalog.regexp_replace(
          pg_catalog.left(p.title, 160), '[[:cntrl:]]+', ' ', 'g')), ''), 'Untitled page') as title,
        case pg_catalog.lower(pg_catalog.btrim(p.status))
          when 'draft' then 'draft'
          when 'published' then 'published'
          when 'hidden' then 'hidden'
          else 'unknown'
        end as status
      from public.sb_site_pages p
      where p.owner_id = actor
        -- A legacy slug that needs correction must not become a picker destination.
        and p.slug ~ '^[a-z0-9][a-z0-9_-]{0,159}$'
        and p.slug not in ('landing','home','home-page')
    ) t
    order by pg_catalog.lower(t.title) collate "C", t.id
    limit 120
  ) q;
  return pg_catalog.jsonb_build_object('pages', pages);
end $$;
revoke execute on function sb_v11_draft_private.list_owned_pages_readonly()
  from public, anon, authenticated, service_role;
grant execute on function sb_v11_draft_private.list_owned_pages_readonly() to authenticated;
create function public.sb_v11_list_owned_pages()
returns jsonb language sql stable security invoker set search_path = ''
as $$ select sb_v11_draft_private.list_owned_pages_readonly(); $$;
revoke execute on function public.sb_v11_list_owned_pages() from public, anon, authenticated, service_role;
grant execute on function public.sb_v11_list_owned_pages() to authenticated;
commit;
