-- Local rehearsal only. Load publisher.sql first, in the same disposable database.
begin;
create table sb_v11_publish_rehearsal.reviewer (
  id uuid primary key references sb_v11_publish_rehearsal.publishers
);
create table sb_v11_publish_rehearsal.review_item (
  id uuid primary key,
  draft_id uuid not null unique references sb_v11_publish_rehearsal.draft,
  reviewer_id uuid not null references sb_v11_publish_rehearsal.reviewer,
  review_state text not null default 'pending' check (review_state in ('pending','approved','published')),
  catalogue_id bigint references sb_v11_publish_rehearsal.catalogue,
  check ((review_state='published')=(catalogue_id is not null))
);
create function sb_v11_publish_rehearsal.publish_library(a uuid, r uuid, d uuid, rev integer)
returns jsonb language plpgsql security invoker set search_path=pg_catalog as $$
begin
  perform 1 from sb_v11_publish_rehearsal.publishers where id=a and active for share;
  if not found then raise exception 'Publishing is unavailable to this actor' using errcode='42501'; end if;
  perform 1 from sb_v11_publish_rehearsal.draft
  where id=d and editor=a and origin in ('mux-upload','existing-source') for update;
  if not found then raise exception 'Unavailable Media Library draft' using errcode='42501'; end if;
  return sb_v11_publish_rehearsal.publish(a,r,d,rev);
end;
$$;
create function sb_v11_publish_rehearsal.review_decide(a uuid,r uuid,item uuid,rev integer,decision text)
returns jsonb language plpgsql security invoker set search_path=pg_catalog as $$
declare
  t sb_v11_publish_rehearsal.review_item%rowtype;
  d sb_v11_publish_rehearsal.draft%rowtype;
  result jsonb;
begin
  -- The caller is a trusted server, not the signed-in browser.
  perform 1 from sb_v11_publish_rehearsal.publishers p
    join sb_v11_publish_rehearsal.reviewer v on v.id=p.id
    where p.id=a and p.active for share of p,v;
  if not found then raise exception 'Review is unavailable to this actor' using errcode='42501'; end if;
  select * into t from sb_v11_publish_rehearsal.review_item
    where id=item and reviewer_id=a for update;
  if not found then raise exception 'Review item is unavailable' using errcode='42501'; end if;
  select * into d from sb_v11_publish_rehearsal.draft where id=t.draft_id and editor=a and origin='review-queue'
    and ingestion_ref=t.id::text for update;
  if not found then raise exception 'Review draft does not match submission' using errcode='42501'; end if;
  if rev is distinct from d.revision then raise exception 'Review the updated draft first' using errcode='22023'; end if;

  if decision='approve-only' then
    if t.review_state='pending' then update sb_v11_publish_rehearsal.review_item set review_state='approved' where id=item; end if;
    if t.review_state='published' then return jsonb_build_object('status','already_published','movie_id',t.catalogue_id); end if;
    return jsonb_build_object('status','approved_only');
  elsif decision is distinct from 'approve-publish' then
    raise exception 'Unknown review decision' using errcode='22023';
  end if;

  result:=sb_v11_publish_rehearsal.publish(a,r,d.id,rev);
  if result->>'status' in ('published','existing') then
    update sb_v11_publish_rehearsal.review_item
      set review_state='published',catalogue_id=(result->>'movie_id')::bigint
      where id=item;
  end if;
  return result;
end;
$$;
revoke all on sb_v11_publish_rehearsal.reviewer,sb_v11_publish_rehearsal.review_item from public;
revoke execute on function sb_v11_publish_rehearsal.publish_library(uuid,uuid,uuid,integer) from public;
revoke execute on function sb_v11_publish_rehearsal.review_decide(uuid,uuid,uuid,integer,text) from public;
commit;
