-- Disposable V11 contract only. This is not a live migration.
begin;
create table sb_v11_publish_rehearsal.link_target (
  kind text not null check(kind in ('channel','playlist','collection')),
  target_key text not null,
  owner_id uuid not null references sb_v11_publish_rehearsal.publishers,
  available boolean not null default true,
  primary key(kind,target_key)
);
create table sb_v11_publish_rehearsal.catalogue_link (
  catalogue_id bigint not null references sb_v11_publish_rehearsal.catalogue,
  kind text not null,
  target_key text not null,
  linked_by uuid not null references sb_v11_publish_rehearsal.publishers,
  linked_at timestamptz not null default clock_timestamp(),
  primary key(catalogue_id,kind,target_key),
  foreign key(kind,target_key) references sb_v11_publish_rehearsal.link_target
);
create unique index catalogue_one_channel on sb_v11_publish_rehearsal.catalogue_link(catalogue_id) where kind='channel';

-- One call handles one destination. The browser cannot nominate the catalogue ID
-- or destination identifier. Resolve both from the original saved publication.
create function sb_v11_publish_rehearsal.apply_catalogue_link(a uuid,d uuid,k text)
returns text language plpgsql security invoker set search_path=pg_catalog as $$
declare movie bigint; selected_key text;
begin
  if k is null or k not in ('channel','playlist','collection') then
    raise exception 'Unknown destination kind' using errcode='22023';
  end if;
  perform 1 from sb_v11_publish_rehearsal.publishers where id=a and active for share;
  if not found then raise exception 'Linking is unavailable' using errcode='42501'; end if;
  select p.catalogue_id, details.fields->>k into movie,selected_key
    from sb_v11_publish_rehearsal.publication_receipt p
    join sb_v11_publish_rehearsal.draft f on f.id=p.draft_id and f.editor=a
    join sb_v11_publish_rehearsal.catalogue_details details on details.catalogue_id=p.catalogue_id and details.draft_id=p.draft_id
    where p.draft_id=d and p.verified_actor=a and p.source_origin in ('mux-upload','existing-source');
  if not found then raise exception 'The published editor item is unavailable' using errcode='42501'; end if;
  if nullif(selected_key,'') is null then return 'not_selected'; end if;
  perform 1 from sb_v11_publish_rehearsal.link_target
   where kind=k and target_key=selected_key and owner_id=a and available for share;
  if not found then return 'unavailable'; end if;
  insert into sb_v11_publish_rehearsal.catalogue_link(catalogue_id,kind,target_key,linked_by) values(movie,k,selected_key,a)
    on conflict(catalogue_id,kind,target_key) do nothing;
  return 'linked';
end;
$$;
revoke all on sb_v11_publish_rehearsal.link_target,sb_v11_publish_rehearsal.catalogue_link from public;
revoke execute on function sb_v11_publish_rehearsal.apply_catalogue_link(uuid,uuid,text) from public;
commit;
